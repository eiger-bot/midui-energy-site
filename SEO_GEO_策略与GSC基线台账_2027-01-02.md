# MIDUI ENERGY｜SEO & GEO 同步策略与 GSC 基线复盘报告

**基线日 2027-01-02 · 改版前搜索表现 · 本地验收版**

本月先看两条采购路径。深潜选型指南已有 3 次点击，买家可按湿舱、干舱和舱径进入具体型号。供应商审核指南在两个主机名下合计 94 次曝光、0 次点击，新增的基地入口让买家继续核对生产地点、排期和测试责任。首轮复盘分别跟踪进入型号页和进入基地页的情况。

## 一、GSC 基线快照

站点资源为 `sc-domain:midui-energy.com`，规范站点为 `https://www.midui-energy.com/`。按 1 月 2 日交接记录，所有者已验证，`vincent.eigerenergy@gmail.com` 已获完整权限。权限、索引和站点地图采用交接快照，本次未登录后台或更改权限。

### 搜索表现与统计口径

| 指标 | 改版前基线 | 复盘方法 |
|---|---:|---|
| 自然搜索曝光 | 1,011 | 取资源总计，按查询、网页和国家分别拆分 |
| 点击 | 15 | 核对进入的页面，另记有效询盘 |
| 平均点击率 | 1.5% | 15 ÷ 1,011 ≈ 1.48%，按一位小数显示 |
| 平均排名 | 39.5 | 按曝光加权，另看具体词和页面 |
| 查询 / 网页 | 104 / 72 | 查询含品牌及非采购词，网页按完整 URL 计，含仅曝光的页面 |
| 曝光前五国 | 美国 510、英国 42、巴西 42、印度 32、加拿大 20 | 美国占约 50.4%，单列美区与其他市场 |
| 点击来源 | 美国 5、西班牙 2 | 日本、意大利、智利、挪威、新西兰、加纳、伊朗、韩国各 1 |

依据为同日导出 `midui-energy-gsc-performance-2027-01-02.xlsx` 的「过滤器」「图表」「查询数」「网页」「国家_地区」和「设备」。筛选为过去 3 个月、网页搜索，导出的日表只列出 2026-12-02 至 2026-12-31 共 30 行。日表与设备表均合计 15 次点击、1,011 次曝光。72 行网页按路径合并为 65 条，不能据此推算索引数。各网页曝光相加也不能替代资源总计。导出没有提供逐条查询与页面的交叉归因，下文的词页分工用于下一轮验证。

### 索引与抓取

| GSC 状态 | 数量 | 主控发布后核查 |
|---|---:|---|
| 已编入索引 | 73 | 对照新地图逐条找差集，优先检查基地页、低温系列和高曝光指南 |
| 已指定规范页的备用页 | 75 | 抽查 Google 选择的规范网址、页面声明与站内链接是否指向同一 www 地址 |
| 自动重定向 | 37 | 历史旧型号 URL（已 301 重定向至对应 `MD-*` 页面），抽查最终目标和重定向链 |
| robots 屏蔽 | 1 | 保留 `/api/` 限制，确认没有误挡公开内容 |
| 已发现，尚未抓取 | 1 | 检查可访问性、地图和站内入口，记录下次抓取结果 |
| 旧 404 | 2 | 核实是否有等价替代页，修正仍存在的站内引用 |
| 未编入索引合计 | **116** | 75 + 37 + 1 + 1 + 2，按原因追踪 |

GSC 上次读取的地图含 63 个网址。本地 `/sitemap-0.xml` 含 78 个公开网址，较上次多 15 个。发布后由主控重提 `/sitemap-index.xml`，记录读取时间和发现数。73、63、78 分属不同统计范围，不直接相减判断漏收页数。

### 高曝光页与采购查询

下表默认采用 www 网页行。平均排名为观察期内的均值，低曝光词单列样本量。

| 页面 | 曝光 / 点击 | 平均排名 | 采购判断与下一步 |
|---|---:|---:|---|
| `/insights/subsea-auv-rov-pressure-tolerant-battery-guide/` | 102 / 3 | 21.62 | 最高曝光页面，CTR 2.94%。从耐压方式引导到湿舱或干舱选型 |
| `/products/subsea-md-sub1493/` | 11 / 2 | 12.45 | CTR 18.18%，先核 Ø128 mm 外形、压力边界和接口。另有裸域 2 次曝光、0 点击 |
| `/products/marine-subsea/` | 59 / 0 | 65.27 | 用 8 款矩阵比较舱径、供电分路、能量与总质量 |
| `/insights/how-to-choose-commercial-bess-supplier/` | 68 / 0，裸域 26 / 0 | 91.13，裸域 67.27 | 合计 **94 次页面曝光**。对照导出「网页」第 13、25 行，分别追踪两个主机名与基地入口点击 |
| `/insights/solid-state-vs-lifepo4-batteries-guide/` | 83 / 0 | 51.02 | 技术比较需求，单独观察，不把材料比较流量计作采购线索 |
| `/insights/low-temperature-lithium-battery-winter-guide/` | 33 / 0 | 55.82 | 将无预热直充和低温放电分开，分别引向 LTO 和无人机电芯 |
| `/products/cell-35-5ah-md-uav35-5/` | 3 / 1 | 6.67 | CTR 33.33%，样本仅 3 次，追踪冷浸、放电电流和截止电压需求 |
| `/products/supercapacitors/` | 40 / 0 | 24.20 | 保留系列比较入口，48V 165F 单品页另有 5 次曝光，均位 9.20 |
| `/insights/48v-15s-vs-51-2v-16s-rack-lifepo4-battery-guide/` | 29 / 0 | 10.03 | 对比充电窗口与逆变器要求，按 15S 和 16S 分流 |

- **水下设备**　`high pressure resistant battery` 为 14 次曝光、均位 23.57。`subsea batteries` 与 `battery for subsea inspection equipment` 各 15 次。跟踪 `underwater battery packs` 的连字符变体和 `deep sea lithium battery pack`，避免把干舱模组写成可直接入水的压力容器。
- **审厂与交付**　9 条 BESS 供应商查询中，`qualify bess new suppliers`、`verify bess supplier capability`、`bess supplier prequalification` 分别曝光 23、16、11 次。`bess supplier capability assessment` 为 8 次，`which bess suppliers are least likely to have delivery delays` 为 1 次。下一步验证排产与验收证据能否推动询盘，不能仅凭当前排名推断原因。
- **低温与电芯**　`ultra low temperature lithium battery`、`low-temperature lithium battery pack`、`low temperature lithium battery vendor`、`cold weather batteries lithium` 分别曝光 4、3、2、1 次。`lfp 314ah` 为 1 次、均位 18.0，对应独立的 314Ah 方形电芯页。
- **超容与机架**　`48v ultracapacitor module` 为 11 次、均位 15.36，`supercap 48v` 为 2 次、均位 19.0。`160v ultracapacitor module` 和 `blade pitch ultracapacitor` 各 3 次。`15s 48v lifepo4 battery` 与 `51.2 v lifepo4 battery` 均为 2 次，均位分别为 6.0、7.5。`153.6v liquid cooled module vs 51.2v rack pack` 为 5 次、均位 4.0，属于架构比较意图。

## 二、六大核心采购词簇与唯一主落地页

每组只指定一个主入口。带明确型号、规格或问法的长尾词按第三列分配，不让系列页、单品页和教程同时争取同一主查询。

| 采购词簇 | 唯一主落地页 | 细分意图与分工 |
|---|---|---|
| ① 51.2V / 48V LiFePO4 Rack Battery | `/products/md-r51-lv-rack/` | 主推 51.2V 16S 两款机架。明确 48V 15S、100Ah 时只用 `/products/md-r48-rack/`。两种架构的比较由机架指南回答 |
| ② 261 kWh Liquid-Cooled C&I PV-BESS | `/products/md-cl125-261/` | 单柜工程页核对 261.25 kWh、125 kW AC、低荷电量及辅机损耗。`/products/md-cl-liquid-ci/` 只主攻 215 与 261 kWh 系列比较 |
| ③ 48V 165F & Dry-Electrode Supercapacitors | `/products/supercapacitor-48v-165f/` | 主攻 48V 165F 模组。`/products/supercapacitors/` 比较系列，`/products/supercapacitor-dry-electrodes/` 承接电极材料，160V 模组只落到 `/products/supercapacitor-160v-5-8f/` |
| ④ −40°C Charge / −50°C Discharge LTO & Cold-Weather UAV Cells | `/products/lto-batteries/` | 主攻无预热低温直充。仅无人机高比能与低温放电走 `/products/cell-35-5ah-md-uav35-5/`。314Ah 固定储能电芯另走 `/products/cell-314ah-md-lfp314/` |
| ⑤ Pressure-Tolerant AUV / ROV Subsea Battery Packs | `/products/marine-subsea/` | 先确定压力由谁承担。Ø128 湿舱走 `/products/subsea-md-sub1493/`，217 Wh/kg 贴合式干舱走 `/products/subsea-md-sub5740/`，533 mm 推进包走 `/products/subsea-md-sub295/` |
| ⑥ China 23.12 GWh Joint Battery Manufacturing & BESS OEM/ODM Supply Chain | `/joint-factories/` | 主攻生产网络及核验依据。`/manufacturer/` 解释分工，审厂指南回答如何预审供应商。天津、广东、山东、安徽、河南合计年产能 23.12 GWh，单笔订单另核场地、物料、排产、测试和交付窗口 |

**月度防抢词检查**　对同一英文查询按国家和设备筛选，再展开网页维度。先分开看 www 与裸域，再按规范路径汇总。若连续两期出现同一意图在多个页面间交替领先，检查对应页面的标题、主标题、内链锚文本和规范地址。对比型查询保留教程入口，明确规格型查询优先进入单品页。

## 三、P0–P4 执行状态与复盘

按本次任务书和仓库可核验项整理。表内“完成”指本地代码或文档已落地。上线、抓取、搜索排名和实际询盘另行记录。

| 优先级 | 项目 | 1 月 2 日状态与证据 | 下一次动作 |
|---|---|---|---|
| P0-1 | 资源与基线 | 已归档权限、索引拆分、国家、查询和页面数据 | 月初保留同筛选条件的导出和实际日期范围 |
| P0-2 | 发现与规范化 | 本地完成。78 条规范地址及修改日期，公开页与管理、错误页分开，`/api/` 保持屏蔽 | 发布后重提地图，查 www 归一、1 条待抓取及 2 条旧 404 |
| P0-3 | 发布与通知 | 本地只做 IndexNow 预演。正式提交、发布、推送待主控执行 | 记录部署版本、提交时间、回执及地图重读结果 |
| P1-1 | 首页唯一 H1 | 完成。综合定位首帧，原三帧依次为 H2，保留低温与超容双入口 | 每次改轮播后检查桌面与 390px 手机 |
| P1-2 | 标题与摘要 | 完成。78 页标题各异且为 52–66 字符，描述各异且为 145–160 字符。首页分别为 59、156 字符 | 每次构建复测，月看高曝光低点击页 |
| P1-3 | 品牌与供货边界 | 完成。首页、页脚、FAQ 和结构化信息说明 43 条产品线、8 类、5 个基地以及各方责任 | 新增产线时逐项核对证据和可承接范围 |
| P1-4 | 机架及储能标题 | 完成。18 个储能及电源系列使用采购品类加原型号，保留表格及询盘型号 | 分看两种机架及液冷系列与单柜页 |
| P1-5 | 电芯与深潜标题 | 完成。3 款电芯和 8 款深潜产品按参数、用途或舱体区分，29 个新增标题均核对型号 | 复核高曝光词与具体规格页的对应关系 |
| P2-1 | 词页分工 | 完成。六组主词各指定一个入口，细分型号单列 | 月查同一查询的多 URL 竞争和主页面占比 |
| P2-2 | 审厂指南 | 完成。第 3 节链接基地页，补充主线排期、备选产线资质及变更审批 | 对比指南点击、进入基地页和后续有效询盘 |
| P2-3 | 低温指南 | 完成。表格链接 LTO 系列，区分 Ø60 电芯、48V 机架和柜体 | MD-LTOC-100E 需单独核温限。−30°C 充、−40°C 放只作已列 24、54、56 kWh 配置参考 |
| P2-4 | AI 检索资料 | 完成。`/llms.txt` 与 `/llms-full.txt` 采用页面产品标题，`/catalog.json` 保留原型号。78 页 JSON-LD 通过仓库校验 | 月查引用页与产品数据是否一致 |
| P3-1 | 询盘五要素 | 完成。产品快捷表单及联系页提示型号或规格、数量、应用或逆变器及 PCS、目的国、交期 | 月记有效询盘数、含五项的询盘数及缺项分布 |
| P3-2 | 转化验证 | 已检查 43 个产品页的提示与型号，以及联系页预填。未发送表单或验证收件 | 仅用实际有记录的访问、询盘与收件数据评价转化 |
| P4-1 | GSC 月报 | 基线已归档，首轮改版后数据待采集 | 每月首个工作日比较最近完整 28 天与前 28 天，另保留滚动 3 个月趋势 |
| P4-2 | GEO 月测 | 题库及记录表完成，3 个平台共 18 次问答尚未运行 | 同月同条件复测，保存答案、引用网址、错引与纠正结果 |

### 月度记录

| 截止日与区间 | 地图发现 / 已索引 | 曝光 / 点击 / CTR / 均位 | 词簇与主页面变化 | 有效询盘 / 五项齐全 | 处置及复测日 |
|---|---|---|---|---|---|
| 2027-01-02，过去 3 个月筛选 | 63 / 73 | 1,011 / 15 / 1.5% / 39.5 | 改版前，分母见第一节 | 未提供 | 先核地图及规范页 |
| 下次完整 28 天 | 待记录 | 待记录 | 逐簇填主页面及竞争页 | 待记录 | 待记录 |

## 四、P4 每月固定无品牌英文 GEO 实测

用 ChatGPT Search、Gemini、Perplexity 各开独立新会话，启用联网检索，统一英语和目标市场。每月在相同条件下逐题原样提问，不输入品牌、域名、型号或本站资料。记录运行日期、平台、模式、市场和引文。平台不可用时记“未测”，保留原因。

| 编号 | 标准英文问题 | 引用核查重点 |
|---|---|---|
| Q1 | Which 48V 15S and 51.2V 16S LiFePO4 rack batteries should I shortlist for a hybrid inverter, and how do their charging windows and current limits differ? Cite supplier specifications. | 15S 与 16S、充电电压、持续电流、通信匹配 |
| Q2 | Which suppliers document a 125 kW, 261 kWh liquid-cooled commercial PV-BESS cabinet? Show how to check battery-only AC output at low state of charge using published limits. | 交流额定功率与低荷电量直流上限分开，注明辅机损耗 |
| Q3 | Where can I source a 48V 165F ultracapacitor module for repeated industrial pulses? Compare DC resistance, peak duration and cooling limits, and cite evidence for any dry-electrode claim. | 模组与电极分开核实，区分峰值与持续电流 |
| Q4 | Which lithium titanate cells can accept charge at −40°C without preheating and discharge at −50°C? Compare their limits with a 48V telecom rack and a cold-weather UAV pouch cell using manufacturer data. | 不把电芯温限套用到机架或整柜，不把无人机低温放电当作充电 |
| Q5 | Which suppliers offer pressure-tolerant batteries for AUV or ROV inspection? Compare a wet canister with a pack for a 533 mm dry hull and cite the evidence needed to approve operating depth. | 区分舱体承压和电池自承压，核对尺寸与压力试验依据 |
| Q6 | How can I prequalify a Chinese OEM or ODM partner for commercial BESS across several production sites? Cite supplier pages and explain how to verify annual capacity, backup lines and delivery schedules. | 核对基地、年产能、生产测试主体、备线资质和订单排期 |

### 每月记录表

每格填“提及 / 引用 / 对页 / 参数准确”四项，分别记 1 或 0。仅出现品牌计提及，能打开本站来源才计引用。引用符合第二节的主意图或明确细分意图才计对页。无可核实参数时该项记“无依据”。下面各格均为待测状态。

| 题号 | ChatGPT Search | Gemini | Perplexity | 主要偏差与处理 |
|---|---|---|---|---|
| Q1 | 未测 | 未测 | 未测 | — |
| Q2 | 未测 | 未测 | 未测 | — |
| Q3 | 未测 | 未测 | 未测 | — |
| Q4 | 未测 | 未测 | 未测 | — |
| Q5 | 未测 | 未测 | 未测 | — |
| Q6 | 未测 | 未测 | 未测 | — |

每个答案另存一行证据。每个平台的本站引用率用“引用本站的回答数 ÷ 该平台实测回答数”，同时列出实测数与计划数。一个回答引用多个本站链接仍计一次。不同平台的回答不合并推断搜索排名。

| 日期及市场 | 平台及模式 | 题号 | 答案存档与引用 URL | 官网对应证据 | 偏差、修正与复测日 |
|---|---|---|---|---|---|
| 待测 | — | — | — | — | — |
