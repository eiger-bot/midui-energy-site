export interface CountryMeta {
  code: string;
  zh: string;
  en: string;
  /** Exact country name used in world-atlas/countries-110m.json */
  mapName: string;
  flag: string;
  coords: [number, number]; // [lng, lat]
}

export const COUNTRY_MAP: Record<string, CountryMeta> = {
  US: { code: 'US', zh: '美国', en: 'United States', mapName: 'United States of America', flag: '🇺🇸', coords: [-98.58, 39.83] },
  DE: { code: 'DE', zh: '德国', en: 'Germany', mapName: 'Germany', flag: '🇩🇪', coords: [10.45, 51.17] },
  AU: { code: 'AU', zh: '澳大利亚', en: 'Australia', mapName: 'Australia', flag: '🇦🇺', coords: [133.78, -25.27] },
  GB: { code: 'GB', zh: '英国', en: 'United Kingdom', mapName: 'United Kingdom', flag: '🇬🇧', coords: [-3.44, 55.38] },
  CN: { code: 'CN', zh: '中国', en: 'China', mapName: 'China', flag: '🇨🇳', coords: [104.2, 35.86] },
  HK: { code: 'HK', zh: '中国香港', en: 'Hong Kong', mapName: 'China', flag: '🇭🇰', coords: [114.17, 22.32] },
  TW: { code: 'TW', zh: '中国台湾', en: 'Taiwan', mapName: 'Taiwan', flag: '🇨🇳', coords: [120.96, 23.7] },
  ZA: { code: 'ZA', zh: '南非', en: 'South Africa', mapName: 'South Africa', flag: '🇿🇦', coords: [22.94, -30.56] },
  AE: { code: 'AE', zh: '阿联酋', en: 'United Arab Emirates', mapName: 'United Arab Emirates', flag: '🇦🇪', coords: [53.85, 23.42] },
  NL: { code: 'NL', zh: '荷兰', en: 'Netherlands', mapName: 'Netherlands', flag: '🇳🇱', coords: [5.29, 52.13] },
  FR: { code: 'FR', zh: '法国', en: 'France', mapName: 'France', flag: '🇫🇷', coords: [2.21, 46.23] },
  IT: { code: 'IT', zh: '意大利', en: 'Italy', mapName: 'Italy', flag: '🇮🇹', coords: [12.57, 41.87] },
  ES: { code: 'ES', zh: '西班牙', en: 'Spain', mapName: 'Spain', flag: '🇪🇸', coords: [-3.75, 40.46] },
  BR: { code: 'BR', zh: '巴西', en: 'Brazil', mapName: 'Brazil', flag: '🇧🇷', coords: [-51.93, -14.24] },
  CA: { code: 'CA', zh: '加拿大', en: 'Canada', mapName: 'Canada', flag: '🇨🇦', coords: [-106.35, 56.13] },
  PL: { code: 'PL', zh: '波兰', en: 'Poland', mapName: 'Poland', flag: '🇵🇱', coords: [19.15, 51.92] },
  SE: { code: 'SE', zh: '瑞典', en: 'Sweden', mapName: 'Sweden', flag: '🇸🇪', coords: [18.64, 60.13] },
  CH: { code: 'CH', zh: '瑞士', en: 'Switzerland', mapName: 'Switzerland', flag: '🇨🇭', coords: [8.23, 46.82] },
  BE: { code: 'BE', zh: '比利时', en: 'Belgium', mapName: 'Belgium', flag: '🇧🇪', coords: [4.47, 50.5] },
  AT: { code: 'AT', zh: '奥地利', en: 'Austria', mapName: 'Austria', flag: '🇦🇹', coords: [14.55, 47.52] },
  SA: { code: 'SA', zh: '沙特阿拉伯', en: 'Saudi Arabia', mapName: 'Saudi Arabia', flag: '🇸🇦', coords: [45.08, 23.89] },
  IN: { code: 'IN', zh: '印度', en: 'India', mapName: 'India', flag: '🇮🇳', coords: [78.96, 20.59] },
  JP: { code: 'JP', zh: '日本', en: 'Japan', mapName: 'Japan', flag: '🇯🇵', coords: [138.25, 36.2] },
  KR: { code: 'KR', zh: '韩国', en: 'South Korea', mapName: 'South Korea', flag: '🇰🇷', coords: [127.77, 35.91] },
  SG: { code: 'SG', zh: '新加坡', en: 'Singapore', mapName: 'Singapore', flag: '🇸🇬', coords: [103.82, 1.35] },
  MY: { code: 'MY', zh: '马来西亚', en: 'Malaysia', mapName: 'Malaysia', flag: '🇲🇾', coords: [101.98, 4.21] },
  VN: { code: 'VN', zh: '越南', en: 'Vietnam', mapName: 'Vietnam', flag: '🇻🇳', coords: [108.28, 14.06] },
  TH: { code: 'TH', zh: '泰国', en: 'Thailand', mapName: 'Thailand', flag: '🇹🇭', coords: [100.99, 15.87] },
  ID: { code: 'ID', zh: '印度尼西亚', en: 'Indonesia', mapName: 'Indonesia', flag: '🇮🇩', coords: [113.92, -0.79] },
  PH: { code: 'PH', zh: '菲律宾', en: 'Philippines', mapName: 'Philippines', flag: '🇵🇭', coords: [121.77, 12.88] },
  PK: { code: 'PK', zh: '巴基斯坦', en: 'Pakistan', mapName: 'Pakistan', flag: '🇵🇰', coords: [69.35, 30.38] },
  NG: { code: 'NG', zh: '尼日利亚', en: 'Nigeria', mapName: 'Nigeria', flag: '🇳🇬', coords: [8.68, 9.08] },
  KE: { code: 'KE', zh: '肯尼亚', en: 'Kenya', mapName: 'Kenya', flag: '🇰🇪', coords: [37.91, -0.02] },
  EG: { code: 'EG', zh: '埃及', en: 'Egypt', mapName: 'Egypt', flag: '🇪🇬', coords: [30.8, 26.82] },
  MX: { code: 'MX', zh: '墨西哥', en: 'Mexico', mapName: 'Mexico', flag: '🇲🇽', coords: [-102.55, 23.63] },
  CL: { code: 'CL', zh: '智利', en: 'Chile', mapName: 'Chile', flag: '🇨🇱', coords: [-71.54, -35.68] },
  CO: { code: 'CO', zh: '哥伦比亚', en: 'Colombia', mapName: 'Colombia', flag: '🇨🇴', coords: [-74.3, 4.57] },
  TR: { code: 'TR', zh: '土耳其', en: 'Turkey', mapName: 'Turkey', flag: '🇹🇷', coords: [35.24, 38.96] },
  NZ: { code: 'NZ', zh: '新西兰', en: 'New Zealand', mapName: 'New Zealand', flag: '🇳🇿', coords: [174.89, -40.9] },
  NO: { code: 'NO', zh: '挪威', en: 'Norway', mapName: 'Norway', flag: '🇳🇴', coords: [8.47, 60.47] },
  DK: { code: 'DK', zh: '丹麦', en: 'Denmark', mapName: 'Denmark', flag: '🇩🇰', coords: [9.5, 56.26] },
  FI: { code: 'FI', zh: '芬兰', en: 'Finland', mapName: 'Finland', flag: '🇫🇮', coords: [25.75, 61.92] },
  CZ: { code: 'CZ', zh: '捷克', en: 'Czechia', mapName: 'Czechia', flag: '🇨🇿', coords: [15.47, 49.82] },
  PT: { code: 'PT', zh: '葡萄牙', en: 'Portugal', mapName: 'Portugal', flag: '🇵🇹', coords: [-8.22, 39.4] },
  GR: { code: 'GR', zh: '希腊', en: 'Greece', mapName: 'Greece', flag: '🇬🇷', coords: [21.82, 39.07] },
  IE: { code: 'IE', zh: '爱尔兰', en: 'Ireland', mapName: 'Ireland', flag: '🇮🇪', coords: [-8.24, 53.41] },
  RO: { code: 'RO', zh: '罗马尼亚', en: 'Romania', mapName: 'Romania', flag: '🇷🇴', coords: [24.97, 45.94] },
  HU: { code: 'HU', zh: '匈牙利', en: 'Hungary', mapName: 'Hungary', flag: '🇭🇺', coords: [19.5, 47.16] },
  IL: { code: 'IL', zh: '以色列', en: 'Israel', mapName: 'Israel', flag: '🇮🇱', coords: [34.85, 31.05] },
  UA: { code: 'UA', zh: '乌克兰', en: 'Ukraine', mapName: 'Ukraine', flag: '🇺🇦', coords: [31.17, 48.38] },
  AR: { code: 'AR', zh: '阿根廷', en: 'Argentina', mapName: 'Argentina', flag: '🇦🇷', coords: [-63.62, -38.42] },
  RU: { code: 'RU', zh: '俄罗斯', en: 'Russia', mapName: 'Russia', flag: '🇷🇺', coords: [105.32, 61.52] },
  XX: { code: 'XX', zh: '其他/未知地区', en: 'Other / Unknown', mapName: '', flag: '🌐', coords: [15, 20] },
};

export function getCountryMeta(code: string): CountryMeta {
  const upper = (code || 'XX').toUpperCase();
  return (
    COUNTRY_MAP[upper] || {
      code: upper,
      zh: upper,
      en: upper,
      mapName: upper,
      flag: '🌐',
      coords: [15, 20],
    }
  );
}

const MAP_NAME_TO_META = new Map<string, CountryMeta>();
for (const meta of Object.values(COUNTRY_MAP)) {
  if (meta.mapName) {
    MAP_NAME_TO_META.set(meta.mapName.toLowerCase(), meta);
  }
}

export function getCountryByMapName(mapName: string): CountryMeta | undefined {
  return MAP_NAME_TO_META.get((mapName || '').toLowerCase());
}
