import { getCountryByMapName, getCountryMeta } from './countries';
import {
  classifySearchSource,
  clearLocalVisits,
  fetchAnalyticsData,
  fetchRealtimeAnalyticsData,
  type AnalyticsPayload,
  type SearchAcquisitionStats,
  type TimeRange,
} from './engine';

interface EChartsInstance {
  setOption: (option: Record<string, unknown>, notMerge?: boolean) => void;
  resize: () => void;
}

interface EChartsGlobal {
  init: (el: HTMLElement) => EChartsInstance;
  registerMap: (name: string, geoJson: unknown) => void;
  graphic: {
    LinearGradient: new (
      x: number,
      y: number,
      x2: number,
      y2: number,
      colorStops: Array<{ offset: number; color: string }>
    ) => unknown;
  };
}

function getECharts(): EChartsGlobal {
  const ec = (window as unknown as { echarts?: EChartsGlobal }).echarts;
  if (!ec) {
    throw new Error('ECharts library failed to load from /vendor/echarts.min.js');
  }
  return ec;
}

interface DashboardConfig {
  brandName: string;
  statsEndpoint: string;
  gaMeasurementId: string;
}

const SESSION_AUTH_KEY = 've_admin_session_token';
const DEMO_TOGGLE_KEY = 've_admin_include_demo';
const REALTIME_REFRESH_MS = 60_000;
const REALTIME_PULSE_SERIES_ID = 'realtime-pulse';

const RANGE_LABELS: Record<TimeRange, { title: string; subtitle: string }> = {
  today: { title: '今天（近 24 小时）', subtitle: '按小时统计浏览量与独立访客' },
  '7d': { title: '近一周（7 天）', subtitle: '按天统计近 7 日访问趋势' },
  '30d': { title: '近一月（30 天）', subtitle: '按天统计近 30 日访问趋势' },
  '180d': { title: '近半年（180 天）', subtitle: '按周汇总近 26 周长期增长趋势' },
};

let worldMapRegistered = false;

async function ensureWorldMapRegistered(): Promise<void> {
  if (worldMapRegistered) return;
  const [{ feature }, { default: worldAtlas }] = await Promise.all([
    import('topojson-client'),
    import('world-atlas/countries-110m.json'),
  ]);
  if (worldMapRegistered) return;
  const geoJson = feature(worldAtlas, worldAtlas.objects.countries);

  // Remove Antarctica for a cleaner Google Analytics style framing
  geoJson.features = geoJson.features.filter(
    (f) => f.properties?.name !== 'Antarctica'
  );

  getECharts().registerMap('world', geoJson);
  worldMapRegistered = true;
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat('zh-CN').format(Math.round(n || 0));
}

function formatDelta(current: number, previous: number): { text: string; cls: string } {
  if (!previous && !current) {
    return { text: '持平', cls: 'text-slate-500 bg-slate-100' };
  }
  if (!previous) {
    return { text: '新增', cls: 'text-emerald-700 bg-emerald-50' };
  }
  const pct = ((current - previous) / previous) * 100;
  const sign = pct >= 0 ? '+' : '';
  return {
    text: `${sign}${pct.toFixed(1)}%`,
    cls: pct >= 0 ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50',
  };
}

function formatRelativeTime(ts: number): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return `${diffSec} 秒前`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} 分钟前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} 小时前`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} 天前`;
}

export function initAnalyticsDashboard(config: DashboardConfig): void {
  const loginGate = document.getElementById('admin-login-gate');
  const dashboardShell = document.getElementById('admin-dashboard-shell');
  const loginForm = document.getElementById('admin-login-form') as HTMLFormElement | null;
  const passwordInput = document.getElementById('admin-password-input') as HTMLInputElement | null;
  const loginError = document.getElementById('admin-login-error');
  const loginSubmitBtn = document.getElementById('admin-login-submit-btn') as HTMLButtonElement | null;
  const loginSubmitLabel = document.getElementById('admin-login-submit-label');
  const loginSpinner = document.getElementById('admin-login-spinner');
  const previewQuickBtn = document.getElementById('admin-quick-preview-btn') as HTMLButtonElement | null;
  const logoutBtn = document.getElementById('admin-logout-btn');
  const refreshIcon = document.getElementById('refresh-icon');
  const lastUpdatedEl = document.getElementById('last-updated-label');

  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:';

  if (previewQuickBtn && !isLocalHost) {
    previewQuickBtn.textContent = '免密进入演示模式（若未配数据库）';
  }

  let currentRange: TimeRange = '30d';
  let currentChartType: 'line' | 'bar' = 'line';
  let currentPassword = sessionStorage.getItem(SESSION_AUTH_KEY) || '';
  let includeDemo = localStorage.getItem(DEMO_TOGGLE_KEY) !== '0';
  let forcePreview = false;
  let currentZoom = 1.18;
  let focusedCountryCode: string | null = null;
  let latestPayload: AnalyticsPayload | null = null;
  let refreshTimer: number | null = null;
  let lastRealtimeUpdate = 0;
  let realtimeFailures = 0;
  let pollingPausedMessage = '';
  let fullReportError = '';
  let isLoggingIn = false;
  let requestSeq = 0;
  let requestInFlight = false;

  let mapChart: EChartsInstance | null = null;
  let rtBarChart: EChartsInstance | null = null;
  let trendChart: EChartsInstance | null = null;
  let deviceChart: EChartsInstance | null = null;
  let seoGeoTrendChart: EChartsInstance | null = null;

  function showLogin(errorMsg = ''): void {
    loginGate?.classList.remove('hidden');
    dashboardShell?.classList.add('hidden');
    if (loginError) {
      loginError.textContent = errorMsg;
      loginError.classList.toggle('hidden', !errorMsg);
    }
  }

  function showDashboard(): void {
    loginGate?.classList.add('hidden');
    dashboardShell?.classList.remove('hidden');
  }

  function setLoginLoading(loading: boolean): void {
    isLoggingIn = loading;
    if (loginSubmitBtn) loginSubmitBtn.disabled = loading;
    if (passwordInput) passwordInput.disabled = loading;
    if (previewQuickBtn) previewQuickBtn.disabled = loading;
    loginSpinner?.classList.toggle('hidden', !loading);
    if (loginSubmitLabel) {
      loginSubmitLabel.textContent = loading ? '正在验证并拉取统计数据...' : '登录统计台';
    }
  }

  function initOrResizeChart(id: string, chart: EChartsInstance | null): EChartsInstance | null {
    if (chart) {
      chart.resize();
      return chart;
    }
    const element = document.getElementById(id);
    return element ? getECharts().init(element) : null;
  }

  function renderChartSafely(id: string, render: () => void): void {
    try {
      render();
    } catch (err) {
      console.warn(`统计图表渲染失败（${id}）`, err);
    }
  }

  async function renderChartsInFrames(data: AnalyticsPayload): Promise<void> {
    // Give the browser a paint for the dashboard contents before chart work.
    await nextFrame();
    await nextFrame();
    if (latestPayload?.summary !== data.summary) return;

    const snapshot = latestPayload;
    renderChartSafely('realtime-bar-chart', () => {
      rtBarChart = initOrResizeChart('realtime-bar-chart', rtBarChart);
      renderRealtimeBar(snapshot);
    });
    try {
      await ensureWorldMapRegistered();
      if (latestPayload?.summary !== data.summary) return;
      mapChart = initOrResizeChart('world-map-chart', mapChart);
      renderMap(latestPayload);
    } catch (err) {
      console.warn('世界地图渲染失败', err);
    }

    await nextFrame();
    if (latestPayload?.summary !== data.summary) return;
    renderChartSafely('trend-chart', () => {
      trendChart = initOrResizeChart('trend-chart', trendChart);
      renderTrendChart(data);
    });
    renderChartSafely('seo-geo-trend-chart', () => {
      seoGeoTrendChart = initOrResizeChart('seo-geo-trend-chart', seoGeoTrendChart);
      renderSeoGeoChart(data);
    });
    renderChartSafely('device-chart', () => {
      deviceChart = initOrResizeChart('device-chart', deviceChart);
      renderDeviceChart(data);
    });
  }

  function resizeAllCharts(): void {
    mapChart?.resize();
    rtBarChart?.resize();
    trendChart?.resize();
    deviceChart?.resize();
    seoGeoTrendChart?.resize();
  }

  function getRealtimePulseData(data: AnalyticsPayload) {
    return data.realtime.activeLocations.map((loc) => {
      const meta = getCountryMeta(loc.country);
      return {
        name: loc.city,
        value: [loc.lng, loc.lat, loc.count],
        countryCode: loc.country,
        countryZh: meta.zh,
        flag: meta.flag,
        lastPath: loc.lastPath,
        secondsAgo: loc.secondsAgo,
        symbolSize: Math.max(11, Math.min(20, 10 + loc.count * 2)),
      };
    });
  }

  function renderMap(data: AnalyticsPayload): void {
    if (!mapChart) return;

    const countryLookup = new Map<string, { views: number; visitors: number; share: number }>();
    const mapRegionData: Array<{ name: string; value: number; code: string; visitors: number; share: number }> = [];
    let maxCountryViews = 1;

    for (const c of data.countries) {
      const meta = getCountryMeta(c.code);
      if (!meta.mapName) continue;
      maxCountryViews = Math.max(maxCountryViews, c.views);
      const existing = countryLookup.get(meta.mapName);
      if (existing) {
        existing.views += c.views;
        existing.visitors += c.visitors;
        existing.share = Number((existing.share + c.share).toFixed(1));
      } else {
        countryLookup.set(meta.mapName, { views: c.views, visitors: c.visitors, share: c.share });
      }
    }

    for (const [mapName, info] of countryLookup.entries()) {
      const meta = getCountryByMapName(mapName);
      mapRegionData.push({
        name: mapName,
        value: info.views,
        code: meta?.code || 'XX',
        visitors: info.visitors,
        share: info.share,
      });
    }

    const maxCityViews = Math.max(1, ...data.cities.map((c) => c.views));
    const cityScatterData = data.cities.map((city) => {
      const meta = getCountryMeta(city.country);
      const ratio = Math.sqrt(city.views / maxCityViews);
      return {
        name: city.city,
        value: [city.lng, city.lat, city.views],
        countryCode: city.country,
        countryZh: meta.zh,
        flag: meta.flag,
        visitors: city.visitors,
        symbolSize: Math.max(9, Math.min(28, 9 + ratio * 19)),
      };
    });

    const centerCoords = focusedCountryCode ? getCountryMeta(focusedCountryCode).coords : [15, 18];

    mapChart.setOption(
      {
        backgroundColor: '#F3F6FA',
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(255,255,255,0.97)',
          borderColor: '#DCE4EE',
          borderWidth: 1,
          padding: [10, 14],
          textStyle: { color: '#1E293B', fontSize: 12 },
          extraCssText: 'box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12); border-radius: 10px;',
          formatter: (params: unknown) => {
            const p = params as {
              seriesType?: string;
              seriesName?: string;
              name?: string;
              data?: Record<string, unknown>;
            };
            if (p.seriesName === '实时活跃访客' && p.data) {
              const val = p.data.value as [number, number, number];
              return `
                <div style="min-width:170px">
                  <div style="font-weight:700;color:#0F172A;margin-bottom:4px;">
                    ${p.data.flag || '🌐'} ${escapeHtml(String(p.data.countryZh || ''))} · ${escapeHtml(String(p.name || ''))}
                  </div>
                  <div style="display:flex;justify-content:space-between;gap:12px;margin-top:4px;">
                    <span style="color:#64748B;">30分钟活跃</span>
                    <strong style="color:#1A73E8;">${val[2]} 位访客</strong>
                  </div>
                  <div style="font-size:11px;color:#64748B;margin-top:4px;">
                    正在查看：<code style="color:#0F172A;">${escapeHtml(String(p.data.lastPath || '/'))}</code>
                  </div>
                </div>
              `;
            }
            if (p.seriesType === 'scatter' && p.data) {
              const val = p.data.value as [number, number, number];
              return `
                <div style="min-width:165px">
                  <div style="font-weight:700;color:#0F172A;margin-bottom:4px;">
                    ${p.data.flag || '🌐'} ${escapeHtml(String(p.data.countryZh || ''))} · ${escapeHtml(String(p.name || ''))}
                  </div>
                  <div style="display:flex;justify-content:space-between;gap:14px;">
                    <span style="color:#64748B;">周期浏览量</span>
                    <strong style="color:#1A73E8;">${formatNumber(val[2])}</strong>
                  </div>
                  <div style="display:flex;justify-content:space-between;gap:14px;margin-top:2px;">
                    <span style="color:#64748B;">独立访客</span>
                    <strong>${formatNumber(Number(p.data.visitors || 0))}</strong>
                  </div>
                </div>
              `;
            }
            // Country region hover
            const meta = getCountryByMapName(String(p.name || ''));
            const d = p.data as { value?: number; visitors?: number; share?: number } | undefined;
            const views = Number(d?.value || 0);
            const title = meta ? `${meta.flag} ${meta.zh} (${meta.en})` : escapeHtml(String(p.name || ''));
            if (!views) {
              return `<div style="font-weight:600;color:#334155;">${title}</div><div style="color:#94A3B8;margin-top:2px;">当前周期暂无访问记录</div>`;
            }
            return `
              <div style="min-width:170px">
                <div style="font-weight:700;color:#0F172A;margin-bottom:5px;">${title}</div>
                <div style="display:flex;justify-content:space-between;gap:14px;">
                  <span style="color:#64748B;">浏览量 (PV)</span>
                  <strong style="color:#1A73E8;">${formatNumber(views)}</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:14px;margin-top:2px;">
                  <span style="color:#64748B;">独立访客 (UV)</span>
                  <strong>${formatNumber(Number(d?.visitors || 0))}</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:14px;margin-top:2px;">
                  <span style="color:#64748B;">全站占比</span>
                  <strong style="color:#16A34A;">${d?.share ?? 0}%</strong>
                </div>
              </div>
            `;
          },
        },
        visualMap: {
          show: false,
          min: 0,
          max: maxCountryViews,
          seriesIndex: [0],
          inRange: {
            color: ['#E5ECF4', '#CFE2FF', '#8CB8FF', '#4285F4', '#1A73E8'],
          },
        },
        geo: {
          map: 'world',
          roam: true,
          zoom: currentZoom,
          center: centerCoords,
          scaleLimit: { min: 1.0, max: 8 },
          itemStyle: {
            areaColor: '#E4E9F0',
            borderColor: '#FFFFFF',
            borderWidth: 0.9,
          },
          emphasis: {
            label: { show: false },
            itemStyle: {
              areaColor: '#BBD6FE',
              borderColor: '#1A73E8',
              borderWidth: 1.2,
            },
          },
        },
        series: [
          {
            name: '国家/地区浏览量',
            type: 'map',
            geoIndex: 0,
            data: mapRegionData,
          },
          {
            name: '城市访问分布',
            type: 'scatter',
            coordinateSystem: 'geo',
            zlevel: 2,
            itemStyle: {
              color: 'rgba(26, 115, 232, 0.72)',
              borderColor: '#FFFFFF',
              borderWidth: 1.6,
              shadowBlur: 8,
              shadowColor: 'rgba(26, 115, 232, 0.35)',
            },
            emphasis: {
              scale: 1.3,
              itemStyle: {
                color: '#1A73E8',
                borderWidth: 2,
              },
            },
            data: cityScatterData,
          },
          {
            id: REALTIME_PULSE_SERIES_ID,
            name: '实时活跃访客',
            type: 'effectScatter',
            coordinateSystem: 'geo',
            zlevel: 3,
            showEffectOn: 'render',
            rippleEffect: {
              brushType: 'stroke',
              scale: 3.4,
              period: 4,
            },
            itemStyle: {
              color: '#1A73E8',
              borderColor: '#FFFFFF',
              borderWidth: 2,
              shadowBlur: 12,
              shadowColor: 'rgba(26, 115, 232, 0.5)',
            },
            data: getRealtimePulseData(data),
          },
        ],
      },
      true
    );
  }

  function renderRealtimeBar(data: AnalyticsPayload): void {
    if (!rtBarChart) return;
    const labels = data.realtime.perMinute.map((p) => p.shortLabel);
    const fullLabels = data.realtime.perMinute.map((p) => p.label);
    const values = data.realtime.perMinute.map((p) => p.count);
    const maxVal = Math.max(2, ...values);

    rtBarChart.setOption({
      grid: { top: 8, right: 24, bottom: 20, left: 18 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#0F172A',
        borderWidth: 0,
        textStyle: { color: '#FFFFFF', fontSize: 11 },
        formatter: (params: unknown) => {
          const arr = params as Array<{ dataIndex: number; value: number }>;
          const item = arr[0];
          if (!item) return '';
          return `${fullLabels[item.dataIndex]}：<strong>${item.value}</strong> 次活跃访问`;
        },
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: '#E2E8F0' } },
        axisTick: { show: false },
        axisLabel: {
          color: '#64748B',
          fontSize: 10,
          interval: 0,
        },
      },
      yAxis: {
        type: 'value',
        position: 'right',
        minInterval: 1,
        max: maxVal,
        splitNumber: 2,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#F1F5F9' } },
        axisLabel: { color: '#94A3B8', fontSize: 10 },
      },
      series: [
        {
          type: 'bar',
          data: values,
          barWidth: '64%',
          itemStyle: {
            color: '#1A73E8',
            borderRadius: [2, 2, 0, 0],
          },
        },
      ],
    });
  }

  function renderTrendChart(data: AnalyticsPayload): void {
    if (!trendChart) return;
    const ec = getECharts();
    const labels = data.trend.map((t) => t.label);
    const views = data.trend.map((t) => t.views);
    const visitors = data.trend.map((t) => t.visitors);
    const isLine = currentChartType === 'line';

    trendChart.setOption(
      {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255,255,255,0.97)',
          borderColor: '#DCE4EE',
          borderWidth: 1,
          textStyle: { color: '#1E293B', fontSize: 12 },
          extraCssText: 'box-shadow: 0 8px 24px rgba(15, 23, 42, 0.1); border-radius: 10px;',
        },
        legend: {
          top: 0,
          right: 4,
          icon: 'circle',
          itemWidth: 9,
          itemHeight: 9,
          textStyle: { color: '#475569', fontSize: 12 },
        },
        grid: { top: 36, right: 16, bottom: 26, left: 46 },
        xAxis: {
          type: 'category',
          boundaryGap: !isLine,
          data: labels,
          axisLine: { lineStyle: { color: '#E2E8F0' } },
          axisTick: { show: false },
          axisLabel: { color: '#64748B', fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
          axisLabel: { color: '#64748B', fontSize: 11 },
        },
        series: [
          {
            name: '浏览量 (PV)',
            type: isLine ? 'line' : 'bar',
            smooth: 0.35,
            showSymbol: data.trend.length <= 14,
            symbolSize: 6,
            data: views,
            itemStyle: {
              color: '#1A73E8',
              borderRadius: isLine ? 0 : [4, 4, 0, 0],
            },
            lineStyle: { width: 2.5, color: '#1A73E8' },
            areaStyle: isLine
              ? {
                  color: new ec.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: 'rgba(26, 115, 232, 0.22)' },
                    { offset: 1, color: 'rgba(26, 115, 232, 0.01)' },
                  ]),
                }
              : undefined,
          },
          {
            name: '独立访客 (UV)',
            type: isLine ? 'line' : 'bar',
            smooth: 0.35,
            showSymbol: data.trend.length <= 14,
            symbolSize: 6,
            data: visitors,
            itemStyle: {
              color: '#0EA5E9',
              borderRadius: isLine ? 0 : [4, 4, 0, 0],
            },
            lineStyle: { width: 2.5, color: '#0EA5E9' },
            areaStyle: isLine
              ? {
                  color: new ec.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: 'rgba(14, 165, 233, 0.18)' },
                    { offset: 1, color: 'rgba(14, 165, 233, 0.01)' },
                  ]),
                }
              : undefined,
          },
        ],
      },
      true
    );
  }

  function renderDeviceChart(data: AnalyticsPayload): void {
    if (!deviceChart) return;
    const total = data.devices.desktop + data.devices.mobile + data.devices.tablet;
    const items = [
      { value: data.devices.desktop, name: '桌面端 (PC)', itemStyle: { color: '#0369A1' } },
      { value: data.devices.mobile, name: '手机端', itemStyle: { color: '#38BDF8' } },
      { value: data.devices.tablet, name: '平板设备', itemStyle: { color: '#F59E0B' } },
    ];

    deviceChart.setOption({
      tooltip: {
        trigger: 'item',
        formatter: '{b}: <strong>{c}</strong> ({d}%)',
      },
      legend: {
        bottom: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        textStyle: { color: '#475569', fontSize: 12 },
      },
      series: [
        {
          type: 'pie',
          radius: ['54%', '76%'],
          center: ['50%', '43%'],
          avoidLabelOverlap: true,
          label: {
            show: true,
            position: 'center',
            formatter: () => `{num|${formatNumber(total)}}\n{lbl|总浏览}`,
            rich: {
              num: { fontSize: 20, fontWeight: 800, color: '#0F172A', lineHeight: 26 },
              lbl: { fontSize: 11, color: '#64748B', lineHeight: 16 },
            },
          },
          data: items,
        },
      ],
    });
  }

  function getSearchStats(data: AnalyticsPayload): SearchAcquisitionStats {
    if (data.searchAcquisition) return data.searchAcquisition;
    // Fallback synthesis if backend response predates searchAcquisition
    const total = data.summary.totalViews || 0;
    const seoEngines: SearchAcquisitionStats['seo']['engines'] = [];
    const geoEngines: SearchAcquisitionStats['geo']['engines'] = [];
    let seoViews = 0;
    let seoVisitors = 0;
    let geoViews = 0;
    let geoVisitors = 0;
    for (const s of data.sources) {
      const { channel, engine } = classifySearchSource(s.source);
      if (channel === 'seo') {
        seoViews += s.views;
        seoVisitors += s.visitors;
        seoEngines.push({ engine, channel: 'seo', views: s.views, visitors: s.visitors, shareOfTotal: s.share, shareOfChannel: 0 });
      } else if (channel === 'geo') {
        geoViews += s.views;
        geoVisitors += s.visitors;
        geoEngines.push({ engine, channel: 'geo', views: s.views, visitors: s.visitors, shareOfTotal: s.share, shareOfChannel: 0 });
      }
    }
    seoEngines.forEach((e) => {
      e.shareOfChannel = seoViews > 0 ? Number(((e.views / seoViews) * 100).toFixed(1)) : 0;
    });
    geoEngines.forEach((e) => {
      e.shareOfChannel = geoViews > 0 ? Number(((e.views / geoViews) * 100).toFixed(1)) : 0;
    });
    const combined = seoViews + geoViews;
    return {
      seo: {
        views: seoViews,
        visitors: seoVisitors,
        prevViews: 0,
        share: total > 0 ? Number(((seoViews / total) * 100).toFixed(1)) : 0,
        engines: seoEngines,
      },
      geo: {
        views: geoViews,
        visitors: geoVisitors,
        prevViews: 0,
        share: total > 0 ? Number(((geoViews / total) * 100).toFixed(1)) : 0,
        engines: geoEngines,
      },
      combinedSearchViews: combined,
      combinedSearchShare: total > 0 ? Number(((combined / total) * 100).toFixed(1)) : 0,
      trend: data.trend.map((t) => ({ dateKey: t.dateKey, label: t.label, seoViews: 0, geoViews: 0 })),
      topLandingPages: [],
    };
  }

  function renderSeoGeoChart(data: AnalyticsPayload): void {
    if (!seoGeoTrendChart) return;
    const ec = getECharts();
    const stats = getSearchStats(data);
    const labels = stats.trend.map((t) => t.label);
    const seoSeries = stats.trend.map((t) => t.seoViews);
    const geoSeries = stats.trend.map((t) => t.geoViews);

    seoGeoTrendChart.setOption(
      {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255,255,255,0.97)',
          borderColor: '#DCE4EE',
          borderWidth: 1,
          textStyle: { color: '#1E293B', fontSize: 12 },
          extraCssText: 'box-shadow: 0 8px 24px rgba(15, 23, 42, 0.1); border-radius: 10px;',
        },
        legend: {
          top: 0,
          right: 4,
          icon: 'circle',
          itemWidth: 9,
          itemHeight: 9,
          textStyle: { color: '#475569', fontSize: 12 },
        },
        grid: { top: 36, right: 16, bottom: 26, left: 44 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: labels,
          axisLine: { lineStyle: { color: '#E2E8F0' } },
          axisTick: { show: false },
          axisLabel: { color: '#64748B', fontSize: 11 },
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
          axisLabel: { color: '#64748B', fontSize: 11 },
        },
        series: [
          {
            name: 'SEO 自然搜索 (PV)',
            type: 'line',
            smooth: 0.35,
            showSymbol: stats.trend.length <= 14,
            symbolSize: 6,
            data: seoSeries,
            itemStyle: { color: '#10B981' },
            lineStyle: { width: 2.5, color: '#10B981' },
            areaStyle: {
              color: new ec.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(16, 185, 129, 0.22)' },
                { offset: 1, color: 'rgba(16, 185, 129, 0.01)' },
              ]),
            },
          },
          {
            name: 'GEO AI 搜索 (PV)',
            type: 'line',
            smooth: 0.35,
            showSymbol: stats.trend.length <= 14,
            symbolSize: 6,
            data: geoSeries,
            itemStyle: { color: '#8B5CF6' },
            lineStyle: { width: 2.5, color: '#8B5CF6' },
            areaStyle: {
              color: new ec.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(139, 92, 246, 0.22)' },
                { offset: 1, color: 'rgba(139, 92, 246, 0.01)' },
              ]),
            },
          },
        ],
      },
      true
    );
  }

  function renderSeoGeoCardsAndLists(data: AnalyticsPayload): void {
    const stats = getSearchStats(data);
    const setText = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('kpi-seo-views', formatNumber(stats.seo.views));
    setText('kpi-seo-visitors', formatNumber(stats.seo.visitors));
    setText('kpi-seo-share', `${stats.seo.share}%`);

    setText('kpi-geo-views', formatNumber(stats.geo.views));
    setText('kpi-geo-visitors', formatNumber(stats.geo.visitors));
    setText('kpi-geo-share', `${stats.geo.share}%`);

    setText('kpi-search-combined-views', formatNumber(stats.combinedSearchViews));
    setText('kpi-search-combined-share', `占全站 ${stats.combinedSearchShare}%`);

    const seoDelta = formatDelta(stats.seo.views, stats.seo.prevViews);
    const seoDeltaEl = document.getElementById('kpi-seo-delta');
    if (seoDeltaEl) {
      seoDeltaEl.textContent = `较上周期 ${seoDelta.text}`;
      seoDeltaEl.className = `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${seoDelta.cls}`;
    }

    const geoDelta = formatDelta(stats.geo.views, stats.geo.prevViews);
    const geoDeltaEl = document.getElementById('kpi-geo-delta');
    if (geoDeltaEl) {
      geoDeltaEl.textContent = `较上周期 ${geoDelta.text}`;
      geoDeltaEl.className = `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${geoDelta.cls}`;
    }

    // Split bar within combined search
    const seoShareInSearch =
      stats.combinedSearchViews > 0 ? Number(((stats.seo.views / stats.combinedSearchViews) * 100).toFixed(1)) : 0;
    const geoShareInSearch =
      stats.combinedSearchViews > 0 ? Number(((stats.geo.views / stats.combinedSearchViews) * 100).toFixed(1)) : 0;

    const seoBar = document.getElementById('search-split-seo-bar') as HTMLElement | null;
    const geoBar = document.getElementById('search-split-geo-bar') as HTMLElement | null;
    if (seoBar) seoBar.style.width = `${seoShareInSearch}%`;
    if (geoBar) geoBar.style.width = `${geoShareInSearch}%`;
    setText('search-split-seo-pct', `${seoShareInSearch}%`);
    setText('search-split-geo-pct', `${geoShareInSearch}%`);

    // SEO engines breakdown
    const seoListEl = document.getElementById('seo-engines-list');
    if (seoListEl) {
      if (!stats.seo.engines.length) {
        seoListEl.innerHTML =
          '<div class="py-5 text-center text-xs text-slate-400">当前周期暂无 SEO 搜索引擎来访（Google / Bing 等收录后将自动显示）</div>';
      } else {
        const maxV = Math.max(1, stats.seo.engines[0].views);
        seoListEl.innerHTML = stats.seo.engines
          .map((e) => {
            const w = Math.max(6, Math.round((e.views / maxV) * 100));
            return `
              <div class="py-2">
                <div class="flex items-center justify-between text-xs sm:text-sm mb-1">
                  <span class="font-semibold text-slate-800">${escapeHtml(e.engine)}</span>
                  <span class="text-xs text-slate-500">
                    <strong class="text-slate-900">${formatNumber(e.views)}</strong> PV · ${e.visitors} UV (${e.shareOfChannel}%)
                  </span>
                </div>
                <div class="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-emerald-500 rounded-full" style="width:${w}%"></div>
                </div>
              </div>
            `;
          })
          .join('');
      }
    }

    // GEO AI engines breakdown
    const geoListEl = document.getElementById('geo-engines-list');
    if (geoListEl) {
      if (!stats.geo.engines.length) {
        geoListEl.innerHTML =
          '<div class="py-5 text-center text-xs text-slate-400">当前周期暂无 GEO AI 搜索来访（ChatGPT / Perplexity / Claude 等引流后将自动显示）</div>';
      } else {
        const maxV = Math.max(1, stats.geo.engines[0].views);
        geoListEl.innerHTML = stats.geo.engines
          .map((e) => {
            const w = Math.max(6, Math.round((e.views / maxV) * 100));
            return `
              <div class="py-2">
                <div class="flex items-center justify-between text-xs sm:text-sm mb-1">
                  <span class="font-semibold text-slate-800">${escapeHtml(e.engine)}</span>
                  <span class="text-xs text-slate-500">
                    <strong class="text-slate-900">${formatNumber(e.views)}</strong> PV · ${e.visitors} UV (${e.shareOfChannel}%)
                  </span>
                </div>
                <div class="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-violet-500 rounded-full" style="width:${w}%"></div>
                </div>
              </div>
            `;
          })
          .join('');
      }
    }

    // Top landing pages from SEO & GEO
    const lpEl = document.getElementById('search-landing-pages-table');
    if (lpEl) {
      if (!stats.topLandingPages.length) {
        lpEl.innerHTML =
          '<tr><td colspan="4" class="py-6 text-center text-xs text-slate-400">当前周期暂无来自 SEO / GEO 搜索的着陆记录</td></tr>';
      } else {
        lpEl.innerHTML = stats.topLandingPages
          .map(
            (p) => `
            <tr class="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
              <td class="py-2.5 pr-3">
                <a href="${escapeHtml(p.path)}" target="_blank" class="font-semibold text-slate-800 hover:text-blue-600 block truncate max-w-xs sm:max-w-lg">
                  ${escapeHtml(p.path)}
                </a>
                <div class="text-xs text-slate-400 truncate max-w-xs sm:max-w-lg">${escapeHtml(p.title)}</div>
              </td>
              <td class="py-2.5 px-2 text-right font-semibold text-emerald-700">${formatNumber(p.seoViews)}</td>
              <td class="py-2.5 px-2 text-right font-semibold text-violet-700">${formatNumber(p.geoViews)}</td>
              <td class="py-2.5 pl-2 text-right font-bold text-slate-900">${formatNumber(p.totalSearchViews)}</td>
            </tr>
          `
          )
          .join('');
      }
    }
  }

  function setText(id: string, value: string): void {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function renderRealtimeNumbers(data: AnalyticsPayload): void {
    setText('rt-active-30m', formatNumber(data.realtime.active30m));
    setText('rt-active-5m', formatNumber(data.realtime.active5m));
  }

  function renderTablesAndKpis(data: AnalyticsPayload): void {
    // Mode badge & local toolbar
    const modeBadge = document.getElementById('data-mode-badge');
    const previewBanner = document.getElementById('preview-mode-banner');
    const localCountEl = document.getElementById('local-captured-count');

    if (modeBadge) {
      if (data.mode === 'live') {
        modeBadge.innerHTML =
          '<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span><span>Cloudflare D1 线上实时库</span>';
        modeBadge.className =
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
      } else {
        modeBadge.innerHTML =
          '<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span><span>本地预览 + 实时采集模式</span>';
        modeBadge.className =
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200';
      }
    }

    if (previewBanner) {
      previewBanner.classList.toggle('hidden', data.mode === 'live');
    }
    if (localCountEl) {
      localCountEl.textContent = String(data.localCapturedCount ?? 0);
    }

    // Period title
    const trendTitle = document.getElementById('trend-period-title');
    const trendSub = document.getElementById('trend-period-subtitle');
    if (trendTitle) trendTitle.textContent = `${RANGE_LABELS[data.range].title} 浏览量趋势`;
    if (trendSub) trendSub.textContent = RANGE_LABELS[data.range].subtitle;

    // KPI Cards
    setText('kpi-views', formatNumber(data.summary.totalViews));
    setText('kpi-visitors', formatNumber(data.summary.uniqueVisitors));
    setText('kpi-countries', String(data.summary.countriesCount));
    setText('kpi-inquiries', formatNumber(data.summary.inquiryClicks));
    setText('kpi-avg-pages', `${data.summary.avgPagesPerVisitor} 页/访客`);

    const viewsDelta = formatDelta(data.summary.totalViews, data.summary.prevViews);
    const visitorsDelta = formatDelta(data.summary.uniqueVisitors, data.summary.prevVisitors);

    const kpiViewsDelta = document.getElementById('kpi-views-delta');
    if (kpiViewsDelta) {
      kpiViewsDelta.textContent = `较上周期 ${viewsDelta.text}`;
      kpiViewsDelta.className = `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${viewsDelta.cls}`;
    }

    const kpiVisitorsDelta = document.getElementById('kpi-visitors-delta');
    if (kpiVisitorsDelta) {
      kpiVisitorsDelta.textContent = `较上周期 ${visitorsDelta.text}`;
      kpiVisitorsDelta.className = `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${visitorsDelta.cls}`;
    }

    // Focus pill on map
    const focusBadge = document.getElementById('map-focus-badge');
    if (focusBadge) {
      if (focusedCountryCode) {
        const meta = getCountryMeta(focusedCountryCode);
        focusBadge.classList.remove('hidden');
        focusBadge.innerHTML = `<span>已聚焦：${meta.flag} ${escapeHtml(meta.zh)}</span><button id="clear-map-focus-btn" class="ml-2 text-blue-600 hover:underline font-semibold">返回全球</button>`;
        document.getElementById('clear-map-focus-btn')?.addEventListener('click', () => {
          focusedCountryCode = null;
          currentZoom = 1.18;
          if (latestPayload) {
            renderMap(latestPayload);
            renderTablesAndKpis(latestPayload);
          }
        });
      } else {
        focusBadge.classList.add('hidden');
      }
    }

    // Countries ranking list
    const countriesListEl = document.getElementById('countries-ranking-list');
    if (countriesListEl) {
      if (!data.countries.length) {
        countriesListEl.innerHTML =
          '<div class="py-10 text-center text-sm text-slate-400">当前周期暂无国家/地区数据</div>';
      } else {
        const maxViews = Math.max(1, data.countries[0].views);
        countriesListEl.innerHTML = data.countries
          .slice(0, 12)
          .map((c, idx) => {
            const meta = getCountryMeta(c.code);
            const barWidth = Math.max(4, Math.round((c.views / maxViews) * 100));
            const isSelected = focusedCountryCode === c.code;
            return `
              <button
                type="button"
                data-country-code="${escapeHtml(c.code)}"
                class="country-focus-row w-full text-left px-3 py-2.5 rounded-lg transition-colors border ${
                  isSelected
                    ? 'bg-blue-50/90 border-blue-200'
                    : 'bg-white hover:bg-slate-50 border-transparent'
                }"
              >
                <div class="flex items-center justify-between gap-2 text-sm">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-5 text-xs font-semibold text-slate-400">#${idx + 1}</span>
                    <span class="text-base leading-none">${meta.flag}</span>
                    <span class="font-semibold text-slate-800 truncate">${escapeHtml(meta.zh)}</span>
                    <span class="text-xs text-slate-400 hidden sm:inline truncate">${escapeHtml(meta.en)}</span>
                  </div>
                  <div class="flex items-center gap-2.5 shrink-0">
                    <span class="font-bold text-slate-900">${formatNumber(c.views)}</span>
                    <span class="text-xs text-slate-500 w-11 text-right">${c.share}%</span>
                  </div>
                </div>
                <div class="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full rounded-full ${isSelected ? 'bg-blue-600' : 'bg-blue-500/80'}" style="width:${barWidth}%"></div>
                </div>
              </button>
            `;
          })
          .join('');

        countriesListEl.querySelectorAll<HTMLButtonElement>('.country-focus-row').forEach((btn) => {
          btn.addEventListener('click', () => {
            const code = btn.dataset.countryCode || '';
            if (!code) return;
            if (focusedCountryCode === code) {
              focusedCountryCode = null;
              currentZoom = 1.18;
            } else {
              focusedCountryCode = code;
              currentZoom = 3.2;
            }
            if (latestPayload) {
              renderMap(latestPayload);
              renderTablesAndKpis(latestPayload);
            }
          });
        });
      }
    }

    // Top pages table
    const topPagesEl = document.getElementById('top-pages-table');
    if (topPagesEl) {
      if (!data.topPages.length) {
        topPagesEl.innerHTML =
          '<tr><td colspan="4" class="py-8 text-center text-sm text-slate-400">暂无页面访问记录</td></tr>';
      } else {
        const maxPv = Math.max(1, data.topPages[0].views);
        topPagesEl.innerHTML = data.topPages
          .map((p) => {
            const width = Math.max(4, Math.round((p.views / maxPv) * 100));
            return `
              <tr class="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
                <td class="py-3 pr-3">
                  <a href="${escapeHtml(p.path)}" target="_blank" class="font-semibold text-slate-800 hover:text-blue-600 block truncate max-w-xs sm:max-w-md">
                    ${escapeHtml(p.path)}
                  </a>
                  <div class="text-xs text-slate-400 truncate max-w-xs sm:max-w-md">${escapeHtml(p.title)}</div>
                </td>
                <td class="py-3 px-2 text-right font-bold text-slate-900">${formatNumber(p.views)}</td>
                <td class="py-3 px-2 text-right text-slate-600">${formatNumber(p.visitors)}</td>
                <td class="py-3 pl-2 w-28">
                  <div class="flex items-center justify-end gap-2">
                    <div class="w-14 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                      <div class="h-full bg-emerald-500 rounded-full" style="width:${width}%"></div>
                    </div>
                    <span class="text-xs font-medium text-slate-600 w-10 text-right">${p.share}%</span>
                  </div>
                </td>
              </tr>
            `;
          })
          .join('');
      }
    }

    // Sources list
    const sourcesEl = document.getElementById('traffic-sources-list');
    if (sourcesEl) {
      if (!data.sources.length) {
        sourcesEl.innerHTML =
          '<div class="py-8 text-center text-sm text-slate-400">暂无来源渠道数据</div>';
      } else {
        const maxSrc = Math.max(1, data.sources[0].views);
        sourcesEl.innerHTML = data.sources
          .map((s) => {
            const width = Math.max(5, Math.round((s.views / maxSrc) * 100));
            const { channel } = classifySearchSource(s.source);
            const badge =
              channel === 'seo'
                ? '<span class="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">SEO</span>'
                : channel === 'geo'
                ? '<span class="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-violet-50 text-violet-700 border border-violet-200">GEO</span>'
                : '';
            const barColor =
              channel === 'seo' ? 'bg-emerald-500' : channel === 'geo' ? 'bg-violet-500' : 'bg-blue-500';
            return `
              <div class="py-2">
                <div class="flex items-center justify-between text-sm mb-1">
                  <span class="font-medium text-slate-700 truncate inline-flex items-center">${escapeHtml(s.source)}${badge}</span>
                  <span class="text-xs text-slate-500">
                    <strong class="text-slate-900 font-semibold">${formatNumber(s.views)}</strong> (${s.share}%)
                  </span>
                </div>
                <div class="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full ${barColor} rounded-full" style="width:${width}%"></div>
                </div>
              </div>
            `;
          })
          .join('');
      }
    }
  }

  function renderRecentEvents(data: AnalyticsPayload): void {
    const recentEl = document.getElementById('recent-events-list');
    if (recentEl) {
      if (!data.recentEvents.length) {
        recentEl.innerHTML =
          '<tr><td colspan="5" class="py-8 text-center text-sm text-slate-400">暂无实时访问流水，打开官网任意页面后可在下次更新时查看。</td></tr>';
      } else {
        recentEl.innerHTML = data.recentEvents
          .slice(0, 12)
          .map((ev) => {
            const meta = getCountryMeta(ev.country);
            const eventTag =
              ev.eventType === 'whatsapp_click'
                ? '<span class="px-1.5 py-0.5 text-[11px] font-semibold rounded bg-emerald-50 text-emerald-700">WhatsApp 询盘</span>'
                : ev.eventType === 'email_click'
                ? '<span class="px-1.5 py-0.5 text-[11px] font-semibold rounded bg-blue-50 text-blue-700">邮件点击</span>'
                : ev.eventType === 'inquiry_submit_success' || ev.eventType === 'inquiry_submit'
                ? '<span class="px-1.5 py-0.5 text-[11px] font-semibold rounded bg-emerald-50 text-emerald-700">表单提交成功</span>'
                : ev.eventType === 'inquiry_submit_attempt'
                ? '<span class="px-1.5 py-0.5 text-[11px] font-semibold rounded bg-amber-50 text-amber-700">尝试提交表单</span>'
                : ev.eventType === 'calculator_used'
                ? '<span class="px-1.5 py-0.5 text-[11px] font-medium rounded bg-slate-100 text-slate-600">使用计算器</span>'
                : ev.eventType === 'datasheet_download'
                ? '<span class="px-1.5 py-0.5 text-[11px] font-medium rounded bg-sky-50 text-sky-700">规格书下载</span>'
                : '<span class="px-1.5 py-0.5 text-[11px] font-medium rounded bg-slate-100 text-slate-600">页面浏览</span>';
            const deviceText =
              ev.device === 'mobile' ? '手机' : ev.device === 'tablet' ? '平板' : '桌面';
            const { channel } = classifySearchSource(ev.source);
            const channelBadge =
              channel === 'seo'
                ? '<span class="mr-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">SEO</span>'
                : channel === 'geo'
                ? '<span class="mr-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-violet-50 text-violet-700 border border-violet-200">GEO</span>'
                : '';
            return `
              <tr class="border-b border-slate-100 text-xs sm:text-sm">
                <td class="py-2.5 pr-2 whitespace-nowrap text-slate-500">${formatRelativeTime(ev.ts)}</td>
                <td class="py-2.5 px-2 whitespace-nowrap font-medium text-slate-800">
                  ${meta.flag} ${escapeHtml(meta.zh)} <span class="text-slate-400">· ${escapeHtml(ev.city)}</span>
                </td>
                <td class="py-2.5 px-2 max-w-[200px] truncate text-slate-700 font-mono text-xs">${escapeHtml(ev.path)}</td>
                <td class="py-2.5 px-2 whitespace-nowrap text-slate-600 hidden md:table-cell">${channelBadge}${escapeHtml(ev.source)} · ${deviceText}</td>
                <td class="py-2.5 pl-2 text-right whitespace-nowrap">${eventTag}</td>
              </tr>
            `;
          })
          .join('');
      }
    }
  }

  function setUpdateStatus(message: string, isError = false): void {
    if (lastUpdatedEl) {
      lastUpdatedEl.textContent = fullReportError && message !== fullReportError
        ? `${fullReportError} ${message}`
        : message;
      lastUpdatedEl.classList.toggle('text-rose-600', isError || !!fullReportError);
    }
  }

  function showUpdatedAt(generatedAt: string, realtimeOnly = false): void {
    lastRealtimeUpdate = Date.now();
    const unresolvedError = pollingPausedMessage || fullReportError;
    if (unresolvedError) {
      setUpdateStatus(unresolvedError, true);
      return;
    }
    const time = new Date(generatedAt).toLocaleTimeString('zh-CN', { hour12: false });
    setUpdateStatus(`${realtimeOnly ? '实时更新于' : '更新于'} ${time}`);
  }

  function stopAutoRefresh(): void {
    if (refreshTimer !== null) window.clearInterval(refreshTimer);
    refreshTimer = null;
  }

  function pauseAutoRefresh(message: string): void {
    pollingPausedMessage = message;
    stopAutoRefresh();
    setUpdateStatus(message, true);
  }

  function logout(message = ''): void {
    sessionStorage.removeItem(SESSION_AUTH_KEY);
    currentPassword = '';
    forcePreview = false;
    latestPayload = null;
    requestSeq++;
    requestInFlight = false;
    lastRealtimeUpdate = 0;
    realtimeFailures = 0;
    pollingPausedMessage = '';
    fullReportError = '';
    refreshIcon?.classList.remove('animate-spin');
    stopAutoRefresh();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    setLoginLoading(false);
    showLogin(message);
  }

  async function refreshRealtimeOnly(): Promise<void> {
    if (document.hidden || !currentPassword || !latestPayload || requestInFlight || pollingPausedMessage) return;
    const seq = ++requestSeq;
    requestInFlight = true;
    const res = await fetchRealtimeAnalyticsData({
      statsEndpoint: config.statsEndpoint,
      password: currentPassword,
      includeDemo,
      forcePreview: latestPayload.mode === 'preview',
    });
    if (seq !== requestSeq || !latestPayload) return;
    requestInFlight = false;

    if (!res.ok) {
      if (res.code === 'UNAUTHORIZED') {
        logout(res.message);
      } else if (res.code === 'QUOTA_EXCEEDED') {
        pauseAutoRefresh(res.message);
      } else if (++realtimeFailures >= 2) {
        pauseAutoRefresh(`${res.message} 已暂停自动刷新，请点击「刷新」重试。`);
      } else {
        setUpdateStatus(res.message, true);
      }
      return;
    }

    const { realtime, recentEvents, generatedAt, localCapturedCount } = res.data;
    const data = {
      ...latestPayload, realtime, recentEvents, generatedAt,
      localCapturedCount: localCapturedCount ?? latestPayload.localCapturedCount,
    };
    latestPayload = data;
    if (localCapturedCount !== undefined) setText('local-captured-count', String(localCapturedCount));
    realtimeFailures = 0;
    renderRealtimeNumbers(data);
    renderRecentEvents(data);
    renderChartSafely('realtime-bar-chart', () => renderRealtimeBar(data));
    renderChartSafely('world-map-chart', () => {
      mapChart?.setOption({ series: [{ id: REALTIME_PULSE_SERIES_ID, data: getRealtimePulseData(data) }] });
    });
    showUpdatedAt(generatedAt, true);
  }

  function startAutoRefresh(): void {
    stopAutoRefresh();
    if (document.hidden || !currentPassword || !latestPayload || pollingPausedMessage) return;
    refreshTimer = window.setInterval(() => void refreshRealtimeOnly(), REALTIME_REFRESH_MS);
  }

  function onVisibilityChange(): void {
    if (document.hidden) {
      stopAutoRefresh();
      return;
    }
    if (Date.now() - lastRealtimeUpdate >= REALTIME_REFRESH_MS) void refreshRealtimeOnly();
    startAutoRefresh();
  }

  async function loadAndRender(resumePolling = false, range = currentRange): Promise<boolean> {
    if (!currentPassword) return false;
    const seq = ++requestSeq;
    requestInFlight = true;
    refreshIcon?.classList.add('animate-spin');

    const res = await fetchAnalyticsData({
      statsEndpoint: config.statsEndpoint,
      range,
      password: currentPassword,
      includeDemo,
      forcePreview,
    });

    if (seq !== requestSeq) return false;
    requestInFlight = false;
    refreshIcon?.classList.remove('animate-spin');

    if (!res.ok) {
      if (res.code === 'UNAUTHORIZED') {
        logout(res.message);
      } else {
        fullReportError = res.message;
        if (res.code === 'QUOTA_EXCEEDED') pauseAutoRefresh(res.message);
        if (isLoggingIn) showLogin(res.message);
        else if (res.code !== 'QUOTA_EXCEEDED') setUpdateStatus(fullReportError, true);
      }
      return false;
    }

    fullReportError = '';
    latestPayload = res.data;
    currentRange = res.data.range;
    renderRangeButtons();
    showDashboard();
    renderTablesAndKpis(res.data);
    renderSeoGeoCardsAndLists(res.data);
    renderRealtimeNumbers(res.data);
    renderRecentEvents(res.data);
    if (resumePolling) {
      realtimeFailures = 0;
      pollingPausedMessage = '';
      document.addEventListener('visibilitychange', onVisibilityChange);
    }
    showUpdatedAt(res.data.generatedAt);
    startAutoRefresh();
    void renderChartsInFrames(res.data);
    return true;
  }

  function exportCsv(): void {
    if (!latestPayload) return;
    const d = latestPayload;
    const lines: string[] = [];
    lines.push(`"${config.brandName} 浏览量统计报表 (${RANGE_LABELS[d.range].title})"`);
    lines.push(`"导出时间","${new Date().toLocaleString('zh-CN')}"`);
    lines.push(`"总浏览量 (PV)","${d.summary.totalViews}","独立访客 (UV)","${d.summary.uniqueVisitors}","覆盖国家/地区","${d.summary.countriesCount}"`);
    lines.push('');
    lines.push('"--- 时间趋势 ---"');
    lines.push('"日期/时段","浏览量 (PV)","独立访客 (UV)"');
    for (const p of d.trend) {
      lines.push(`"${p.dateKey} (${p.label})",${p.views},${p.visitors}`);
    }
    lines.push('');
    lines.push('"--- 国家/地区分布 ---"');
    lines.push('"国家代码","国家名称","浏览量 (PV)","独立访客 (UV)","占比(%)"');
    for (const c of d.countries) {
      const meta = getCountryMeta(c.code);
      lines.push(`"${c.code}","${meta.zh}",${c.views},${c.visitors},${c.share}`);
    }
    lines.push('');
    lines.push('"--- 热门页面 ---"');
    lines.push('"页面路径","浏览量 (PV)","独立访客 (UV)","占比(%)"');
    for (const p of d.topPages) {
      lines.push(`"${p.path}",${p.views},${p.visitors},${p.share}`);
    }
    const sg = getSearchStats(d);
    lines.push('');
    lines.push('"--- SEO 与 GEO 搜索流量统计 ---"');
    lines.push(`"SEO 自然搜索 PV",${sg.seo.views},"SEO UV",${sg.seo.visitors},"占全站(%)",${sg.seo.share}`);
    lines.push(`"GEO AI 搜索 PV",${sg.geo.views},"GEO UV",${sg.geo.visitors},"占全站(%)",${sg.geo.share}`);
    lines.push('"渠道分类","搜索引擎 / AI 平台","浏览量 (PV)","独立访客 (UV)","占全站(%)"');
    for (const e of [...sg.seo.engines, ...sg.geo.engines]) {
      lines.push(`"${e.channel.toUpperCase()}","${e.engine}",${e.views},${e.visitors},${e.shareOfTotal}`);
    }

    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${d.range}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function renderRangeButtons(): void {
    document.querySelectorAll<HTMLButtonElement>('[data-range-btn]').forEach((btn) => {
      btn.className = btn.dataset.rangeBtn === currentRange
        ? 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-blue-600 text-white shadow-sm transition-all cursor-pointer'
        : 'px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer';
    });
  }

  function bindControls(): void {
    // Range selector buttons
    document.querySelectorAll<HTMLButtonElement>('[data-range-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const range = btn.dataset.rangeBtn as TimeRange;
        if (!range || range === currentRange) return;
        void loadAndRender(false, range);
      });
    });

    // Trend chart style toggle (line / bar)
    document.querySelectorAll<HTMLButtonElement>('[data-chart-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.chartType as 'line' | 'bar';
        if (!type || type === currentChartType) return;
        currentChartType = type;
        document.querySelectorAll<HTMLButtonElement>('[data-chart-type]').forEach((b) => {
          const active = b.dataset.chartType === currentChartType;
          b.className = active
            ? 'px-2.5 py-1 rounded-md text-xs font-semibold bg-white text-slate-900 shadow-xs cursor-pointer'
            : 'px-2.5 py-1 rounded-md text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer';
        });
        if (latestPayload) renderTrendChart(latestPayload);
      });
    });

    // Map zoom buttons
    document.getElementById('map-zoom-in')?.addEventListener('click', () => {
      currentZoom = Math.min(8, Number((currentZoom * 1.45).toFixed(2)));
      if (latestPayload) renderMap(latestPayload);
    });
    document.getElementById('map-zoom-out')?.addEventListener('click', () => {
      currentZoom = Math.max(1, Number((currentZoom / 1.45).toFixed(2)));
      if (latestPayload) renderMap(latestPayload);
    });
    document.getElementById('map-zoom-reset')?.addEventListener('click', () => {
      currentZoom = 1.18;
      focusedCountryCode = null;
      if (latestPayload) {
        renderMap(latestPayload);
        renderTablesAndKpis(latestPayload);
      }
    });

    // Realtime overlay collapse toggle
    const rtToggleBtn = document.getElementById('toggle-rt-overlay-btn');
    const rtCardBody = document.getElementById('rt-overlay-body');
    rtToggleBtn?.addEventListener('click', () => {
      const collapsed = rtCardBody?.classList.toggle('hidden');
      if (rtToggleBtn) rtToggleBtn.textContent = collapsed ? '展开' : '收起';
      if (!collapsed) requestAnimationFrame(() => rtBarChart?.resize());
    });

    // Refresh & Export buttons
    document.getElementById('manual-refresh-btn')?.addEventListener('click', () => {
      void loadAndRender(true);
    });
    document.getElementById('export-csv-btn')?.addEventListener('click', exportCsv);

    // Demo data toggle
    const demoSwitch = document.getElementById('include-demo-toggle') as HTMLInputElement | null;
    if (demoSwitch) {
      demoSwitch.checked = includeDemo;
      demoSwitch.addEventListener('change', () => {
        includeDemo = demoSwitch.checked;
        localStorage.setItem(DEMO_TOGGLE_KEY, includeDemo ? '1' : '0');
        loadAndRender();
      });
    }

    // Simulate one live overseas visit for instant verification
    document.getElementById('simulate-visit-btn')?.addEventListener('click', () => {
      const samples = [
        { country: 'DE', city: 'Frankfurt', lat: 50.11, lng: 8.68, path: '/products/cies-128k-241k/', source: 'Google Search' },
        { country: 'US', city: 'Los Angeles', lat: 34.05, lng: -118.24, path: '/products/lite-14k3-air-16k/', source: 'ChatGPT' },
        { country: 'AU', city: 'Melbourne', lat: -37.81, lng: 144.96, path: '/products/air-5220-h-series/', source: 'Perplexity AI' },
        { country: 'ZA', city: 'Cape Town', lat: -33.92, lng: 18.42, path: '/products/pps-5000/', source: 'Claude AI' },
        { country: 'AE', city: 'Abu Dhabi', lat: 24.45, lng: 54.38, path: '/contact/', source: 'Google Gemini' },
        { country: 'GB', city: 'Manchester', lat: 53.48, lng: -2.24, path: '/products/', source: 'Bing Search' },
      ];
      const pick = samples[Math.floor(Math.random() * samples.length)];
      try {
        const list = JSON.parse(localStorage.getItem('ve_local_visits_v1') || '[]');
        list.push({
          ts: Date.now(),
          path: pick.path,
          title: pick.path,
          referrer: pick.source,
          device: Math.random() > 0.35 ? 'desktop' : 'mobile',
          vid: 'sim_' + Math.random().toString(36).slice(2, 8),
          eventType: 'pageview',
          country: pick.country,
          city: pick.city,
          lat: pick.lat,
          lng: pick.lng,
        });
        localStorage.setItem('ve_local_visits_v1', JSON.stringify(list));
      } catch {}
      loadAndRender();
    });

    // Clear local visits
    document.getElementById('clear-local-visits-btn')?.addEventListener('click', () => {
      clearLocalVisits();
      loadAndRender();
    });

    // Sidebar smooth scroll & active highlight
    document.querySelectorAll<HTMLAnchorElement>('[data-nav-target]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.dataset.navTarget;
        if (!targetId) return;
        document.querySelectorAll<HTMLAnchorElement>('[data-nav-target]').forEach((el) => {
          const active = el === link;
          el.className = active
            ? 'flex items-center gap-3 px-3.5 py-2.5 rounded-r-full text-sm font-semibold bg-blue-50 text-blue-700 transition-colors'
            : 'flex items-center gap-3 px-3.5 py-2.5 rounded-r-full text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors';
        });
        const targetEl = document.getElementById(targetId);
        targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Copy SQL schema button
    document.getElementById('copy-sql-btn')?.addEventListener('click', () => {
      const code = document.getElementById('d1-sql-snippet')?.textContent || '';
      if (!code) return;
      navigator.clipboard?.writeText(code).then(() => {
        const btn = document.getElementById('copy-sql-btn');
        if (btn) {
          btn.textContent = '已复制 SQL';
          setTimeout(() => {
            btn.textContent = '复制建表 SQL';
          }, 2000);
        }
      });
    });

    // Window resize
    window.addEventListener('resize', resizeAllCharts);

    // Logout
    logoutBtn?.addEventListener('click', () => logout());
  }

  async function login(password: string, preview = false): Promise<void> {
    if (isLoggingIn) return;
    currentPassword = password;
    forcePreview = preview;
    showLogin();
    setLoginLoading(true);
    const seq = requestSeq + 1;
    try {
      if (await loadAndRender(true)) {
        sessionStorage.setItem(SESSION_AUTH_KEY, password);
      }
    } finally {
      if (seq === requestSeq) setLoginLoading(false);
    }
  }

  // Login form submission
  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isLoggingIn) return;
    const pwd = (passwordInput?.value || '').trim();
    if (!pwd) {
      showLogin('请输入后台访问密码');
      return;
    }
    if (isLocalHost && pwd !== 'admin123') {
      showLogin('本地预览默认密码为 admin123，或直接点击下方“一键进入本地预览”');
      return;
    }
    void login(pwd);
  });

  // Quick preview button
  previewQuickBtn?.addEventListener('click', () => {
    void login('preview-local', true);
  });

  bindControls();

  // Auto-restore session if already logged in during this tab session
  if (currentPassword) {
    void login(currentPassword, currentPassword === 'preview-local');
  } else {
    showLogin();
  }
}
