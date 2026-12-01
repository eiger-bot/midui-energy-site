import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("G:/workwork/Antigravity/储能网站/brochure");
fs.mkdirSync(outDir, { recursive: true });

const content = {
  zh: {
    lang: "zh-CN",
    docTitle: "VERDANT ENERGY 2026 储能产品画册（中文版）",
    editionBadge: "2026 产品画册 · 中文版",
    eyebrow: "全系列 LiFePO₄ 磷酸铁锂储能系统",
    heroTitle: "从户用到工商业的<br/>全场景储能解决方案",
    heroSub:
      "覆盖 1.28 kWh 便携替换包至 241 kWh 工商业户外储能柜，15 大标准产品系列、40+ 规格型号，6,000–8,000 次长循环寿命，全面满足全球家庭、商业与离网储能需求。",
    miniCats: [
      { label: "12V / 24V 系列", sub: "1.28–8.0 kWh", img: "../public/images/products/lar-2620-2940-12-8v.png" },
      { label: "51.2V 户用储能", sub: "4.9–32.1 kWh", img: "../public/images/products/air-5220-s-series.png" },
      { label: "高压与工商业", sub: "10.4–241 kWh", img: "../public/images/products/cies-128k-241k.png" },
      { label: "便携太阳能电源", sub: "4.9 kWh / 5 kW", img: "../public/images/products/pps-5000.png" },
    ],
    aboutPrefix: "值得信赖的储能供应商与",
    aboutHighlight: "锂电制造专家",
    aboutLeft:
      "我们自主研发并规模化制造 12.8V 至 768V 全电压平台 A 品磷酸铁锂（LiFePO₄）储能系统，全系集成智能 BMS 保护、主流逆变器 CAN / RS485 / RS232 闭环通信，并提供清晰的 LED 或彩色触屏实时监控。",
    aboutRight:
      "面向全球光伏分销商、EPC 工程商与 OEM/ODM 品牌伙伴，15 大标准系列覆盖 IP20 至 IP66 防护等级与 −20°C 至 +55°C 宽温放电能力，通过 CE、UN38.3、IEC 62619、IEC 61000、IEC 62040 及 RoHS 国际合规认证。",
    stats: [
      { value: "15 大系列", label: "40+ 标准化型号配置" },
      { value: "8,000+", label: "最高深循环寿命（次）" },
      { value: "1.28–241 kWh", label: "单机能量覆盖范围" },
      { value: "IP66", label: "户外堆叠最高防护等级" },
    ],
    certLabel: "全球安全与出口合规认证",
    certs: ["CE", "UN38.3", "IEC 62619", "IEC 61000", "IEC 62040", "RoHS", "ISO 9001"],
    runningBrand: "VERDANT ENERGY · 2026 储能产品册",

    // Page 2
    p2Tag: "SERIES 01–06 · 12V / 24V LiFePO₄",
    p2TitlePrefix: "12V / 24V 磷酸铁锂与",
    p2TitleHighlight: "壁挂储能系列",
    p2Intro:
      "包含 IP54 户外/车载替换型 LAR 系列（12.8V / 25.6V）与时尚超薄壁挂式 25.6V lite / AIR 系列（电压表或彩色触屏可选）。全系支持最多 2 串 4 并扩展，放电工作温度 −20°C 至 +55°C，通过 CE 与 UN38.3 认证。",
    p2Cards: [
      {
        group: "01",
        badge: "IP54 · 12.8V 替换型",
        title: "LAR 1280-12.8V",
        img: "../public/images/products/lar-1280-12-8v.png",
        specs: [
          ["标称电压 / 容量", "12.8 Vdc · 100 Ah · 1.28 kWh"],
          ["充放电电流", "50 A 充 / 100 A 放（短路约 1,000 A）"],
          ["尺寸 / 重量", "260 × 170 × 213 mm · 10 kg"],
          ["寿命 / 扩展 / 合规", "6,000 次 · 2S4P · IP54 · CE / UN38.3"],
        ],
      },
      {
        group: "02",
        badge: "IP54 · 双容量可选",
        title: "LAR 2620 / 2940-12.8V",
        img: "../public/images/products/lar-2620-2940-12-8v.png",
        specs: [
          ["标称电压 / 容量", "12.8 Vdc · 205/230 Ah · 2.62/2.94 kWh"],
          ["充放电电流", "100 A 充 / 200 A 放（短路约 1,000 A）"],
          ["尺寸 / 重量", "502 × 186 × 241 mm · 19.6 kg"],
          ["寿命 / 扩展 / 合规", "6,000 次 · 2S4P · IP54 · CE / UN38.3"],
        ],
      },
      {
        group: "03",
        badge: "IP54 · 25.6V 替换型",
        title: "LAR 2560-25.6V",
        img: "../public/images/products/lar-2560-25-6v.png",
        specs: [
          ["标称电压 / 容量", "25.6 Vdc · 100 Ah · 2.56 kWh"],
          ["充放电电流", "50 A 充 / 100 A 放（主充 28V / 截止 23.2V）"],
          ["尺寸 / 重量", "502 × 186 × 241 mm · 19.6 kg"],
          ["寿命 / 扩展 / 合规", "6,000 次 · 2S4P · IP54 · CE / UN38.3"],
        ],
      },
      {
        group: "04",
        badge: "壁挂 · 电压表 / 彩屏",
        title: "lite 2560 / AIR 2610-25.6V",
        img: "../public/images/products/lite-2560-air-2610-25-6v.png",
        specs: [
          ["标称电压 / 容量", "25.6 V · 100/102 Ah · 2.56/2.61 kWh"],
          ["充放电 / 通信", "50 A / 100 A · RS485 · 短路约 2,000 A"],
          ["尺寸 / 重量", "330 × 155 × 420 mm · 26 kg · IP20"],
          ["寿命 / 扩展 / 显示", "6,000 次 · 2S4P · lite 电压表 / AIR 彩屏"],
        ],
      },
      {
        group: "05",
        badge: "壁挂 · 200A 放电",
        title: "lite 5240 / AIR 5888-25.6V",
        img: "../public/images/products/lite-5240-air-5888-25-6v.png",
        specs: [
          ["标称电压 / 容量", "25.6 V · 205/230 Ah · 5.24/5.88 kWh"],
          ["充放电 / 通信", "100 A / 200 A · RS485 · 短路约 2,000 A"],
          ["尺寸 / 重量", "580 × 360 × 230 mm · 49 kg · IP20"],
          ["寿命 / 扩展 / 显示", "6,000 次 · 2S4P · lite 电压表 / AIR 彩屏"],
        ],
      },
      {
        group: "06",
        badge: "8,000 次循环 · 314Ah",
        title: "lite 7160 / AIR 8030-25.6V",
        img: "../public/images/products/lite-7160-air-8030-25-6v.png",
        specs: [
          ["标称电压 / 容量", "25.6 V · 280/314 Ah · 7.16/8.0 kWh"],
          ["充放电 / 通信", "100 A / 200 A · RS485 · 短路约 2,000 A"],
          ["尺寸 / 重量", "580 × 430 × 230 mm · 62 kg · IP20"],
          ["寿命 / 扩展 / 显示", "8,000 次 · 2S4P · lite 电压表 / AIR 彩屏"],
        ],
      },
    ],
    p2Note:
      "通用条件：磷酸铁锂（LiFePO₄）电芯 · 循环寿命测试条件 80% DoD / 25°C / 0.5C / 60% EOL · 充电温度 0–55°C，放电温度 −20–55°C · 湿度 ≤95% RH，海拔 ≤2,000 m。",

    // Page 3
    p3Tag: "SERIES 07–12 · 48V / 51.2V RESIDENTIAL ESS",
    p3TitlePrefix: "48V / 51.2V 户用储能",
    p3TitleHighlight: "机架 / 壁挂 / 堆叠 / 落地系列",
    p3Intro:
      "专为全球户用光储与中小型备电打造，涵盖 3U 机架、壁挂、IP66 户外堆叠及 32.1 kWh 大容量落地机型。全系支持 CAN / RS485 / RS232 多协议逆变器通信，最高支持 63 台并联扩容。",
    p3Cards: [
      {
        group: "07",
        badge: "3U 标准机架 · 15 并",
        title: "lite 4900-3U / 5220-3U",
        img: "../public/images/products/lite-4900-5220-3u.png",
        specs: [
          ["电压 / 能量", "48V (4.9 kWh) / 51.2V (5.2 kWh) · 102 Ah"],
          ["充放电功率", "充 2.4/2.56 kW · 放 4.8/5.12 kW (50A/100A)"],
          ["尺寸 / 重量", "440 × 500 × 132 mm · 41 / 43 kg · IP20"],
          ["扩展 / 通信 / 合规", "最多 15 并 · CAN/RS485/RS232 · CE/UN38.3"],
        ],
      },
      {
        group: "08",
        badge: "IEC 62619 · 壁挂/落地",
        title: "lite 5220 / AIR 5220",
        img: "../public/images/products/lite-5220-air-5220.png",
        specs: [
          ["电压 / 能量", "51.2 Vdc · 102 Ah · 5.22 kWh"],
          ["充放电功率", "2.56 kW (50A) 充 / 5.12 kW (100A) 放"],
          ["尺寸 / 重量", "440 × 138 × 600 mm · 47.3 kg · IP20"],
          ["合规 / 扩展 / 显示", "IEC 62619/61000/62040 · 15 并 · LED/彩屏"],
        ],
      },
      {
        group: "09",
        badge: "IP66 户外堆叠 · S1–S5",
        title: "AIR 5220 S 堆叠系列",
        img: "../public/images/products/air-5220-s-series.png",
        specs: [
          ["单组能量范围", "51.2 Vdc · 5.22–26.1 kWh（S1 至 S5 模块）"],
          ["充放电功率", "2.5–10 kW（50–200 A，随堆叠层数递增）"],
          ["防护 / 安装", "IP66 防尘防水 · 落地或壁挂 · 650×135 mm"],
          ["扩展 / 合规", "最多 15 并（最高 78.3 kWh）· IEC 62619/RoHS"],
        ],
      },
      {
        group: "10",
        badge: "63 台并联 · 10–11.7 kWh",
        title: "lite 10K5 / AIR 11K7",
        img: "../public/images/products/lite-10k5-air-11k7.png",
        specs: [
          ["电压 / 能量", "51.2 Vdc · 205/230 Ah · 10.5 / 11.7 kWh"],
          ["充放电能力", "100 A 充 / 170 A (8.7 kW) 放 · 短路 540 A"],
          ["尺寸 / 重量", "465 × 230 × 695 mm · 93 kg · 壁挂/落地"],
          ["寿命 / 扩展 / 显示", "6,000 次 · 最多 63 并 · lite LED / AIR 彩屏"],
        ],
      },
      {
        group: "11",
        badge: "8,000 次循环 · 63 并",
        title: "lite 14K3 / AIR 16K",
        img: "../public/images/products/lite-14k3-air-16k.png",
        specs: [
          ["电压 / 能量", "51.2 Vdc · 280/314 Ah · 14.3 / 16.0 kWh"],
          ["充放电功率", "7.68 kW (150A) 充 / 10.24 kW (200A) 放"],
          ["尺寸 / 重量", "450 × 230 × 800 mm · 120 kg · 落地式"],
          ["寿命 / 扩展 / 合规", "8,000 次 · 最多 63 并 · CE / UN38.3"],
        ],
      },
      {
        group: "12",
        badge: "8,000 次循环 · 大容量",
        title: "AIR 28K6 / AIR 32K1",
        img: "../public/images/products/air-28k6-air-32k1.png",
        specs: [
          ["电压 / 能量", "51.2 Vdc · 560/628 Ah · 28.6 / 32.1 kWh"],
          ["充放电功率", "7.68 kW (150A) 充 / 10.24 kW (200A) 放"],
          ["尺寸 / 重量", "800 × 325 × 900 mm · 240 kg · 彩色触屏"],
          ["寿命 / 扩展 / 合规", "8,000 次 · 最多 63 并 · CE / UN38.3"],
        ],
      },
    ],
    p3BarTitle: "AIR 5220 S 堆叠配置速览（51.2 Vdc · 宽 650 × 深 135 mm · IP66）",
    p3SModels: [
      { m: "S1", e: "5.22 kWh", p: "2.5 kW", h: "416 mm", w: "47 kg" },
      { m: "S2", e: "10.44 kWh", p: "5.0 kW", h: "777 mm", w: "91.3 kg" },
      { m: "S3", e: "15.66 kWh", p: "7.5 kW", h: "1138 mm", w: "135.6 kg" },
      { m: "S4", e: "20.88 kWh", p: "10.0 kW", h: "1499 mm", w: "180 kg" },
      { m: "S5", e: "26.10 kWh", p: "10.0 kW", h: "1860 mm", w: "224.2 kg" },
    ],

    // Page 4
    p4Tag: "SERIES 13–15 · HIGH-VOLTAGE, C&I BESS & PORTABLE",
    p4TitlePrefix: "高压堆叠、工商业储能柜与",
    p4TitleHighlight: "便携太阳能电源",
    hTitle: "组 13 · AIR 5220 H 高压堆叠储能系列",
    hSubtitle: "IP65 户外防护 · 4.3\" 彩屏 · 102 Ah · 充/放 50A/80A · 宽×深 620×380 mm · 最多 16 组并联（最高 1,002.24 kWh）",
    hCols: ["型号", "标称电压", "工作电压", "能量", "充/放功率", "高度", "重量"],
    hRows: [
      ["AIR 5220-H2", "102.4 V", "83.2–113.6 V", "10.44 kWh", "5.12 / 8.19 kW", "492 mm", "110 kg"],
      ["AIR 5220-H4", "204.8 V", "166.4–227.2 V", "20.88 kWh", "10.24 / 16.38 kW", "769 mm", "200 kg"],
      ["AIR 5220-H6", "307.2 V", "249.6–340.8 V", "31.32 kWh", "15.36 / 24.58 kW", "1046 mm", "290 kg"],
      ["AIR 5220-H8", "409.6 V", "332.8–454.4 V", "41.76 kWh", "20.48 / 32.77 kW", "1323 mm", "380 kg"],
      ["AIR 5220-H10", "512.0 V", "416.0–568.0 V", "52.20 kWh", "25.60 / 40.96 kW", "1600 mm", "470 kg"],
      ["AIR 5220-H12", "614.4 V", "499.2–681.6 V", "62.64 kWh", "30.72 / 49.15 kW", "1877 mm", "560 kg"],
    ],
    hPills: ["6,000 次循环", "IP65 防护", "CAN 通信", "CE / UN38.3", "配 Level 3 并机箱"],

    cTitle: "组 14 · CIES 128K–241K 工商业户外储能柜",
    cSubtitle: "314 Ah 磷酸铁锂 · 8,000 次循环 · 7\" 彩屏 · IP54 · 1260×1160×2325 mm · 最多 16 柜并联（最高 3.85 MWh）",
    cCols: ["型号", "标称电压", "工作电压", "电池能量", "额定充/放功率", "整柜重量"],
    cRows: [
      ["CIES-128K", "409.6 V", "332.8–454.4 V", "128 kWh", "65.54 kW", "1,314 kg"],
      ["CIES-144K", "460.8 V", "374.4–511.2 V", "144 kWh", "73.73 kW", "1,432 kg"],
      ["CIES-160K", "512.0 V", "416.0–568.0 V", "160 kWh", "81.92 kW", "1,550 kg"],
      ["CIES-176K", "563.2 V", "457.6–624.8 V", "176 kWh", "90.11 kW", "1,668 kg"],
      ["CIES-192K", "614.4 V", "499.2–681.6 V", "192 kWh", "98.30 kW", "1,786 kg"],
      ["CIES-208K", "665.6 V", "540.8–738.4 V", "208 kWh", "106.50 kW", "1,904 kg"],
      ["CIES-225K", "716.8 V", "582.4–795.2 V", "225 kWh", "114.69 kW", "2,022 kg"],
      ["CIES-241K", "768.0 V", "624.0–852.0 V", "241 kWh", "122.88 kW", "2,140 kg"],
    ],
    cPills: ["8,000 次循环", "120A 充 / 160A 放", "IP54 户外柜", "CAN 通信", "CE / UN38.3"],

    ppsTitle: "组 15 · PPS 5000 一体式便携太阳能电站",
    ppsSub: "即插即用移动备电 · 欧规 / 英规 / 澳规插座版本可选",
    ppsSpecs: [
      ["电池能量 / 寿命", "4.9 kWh LiFePO₄ · 3,000 次循环"],
      ["充放电功率", "最大充 2.4 kW / 最大放 4.8 kW"],
      ["光伏 MPPT 输入", "最高 5.5 kW · 22 A · 120–450 Vdc（最大 500V）"],
      ["交流输入 / 输出", "AC 输 2.2 kW · 输出 5 kW（光储）/ 4 kW（纯电池）"],
      ["插座与规格", "EU / UK / AU · 220 V 50 Hz · CE / UN38.3"],
      ["尺寸 / 重量", "652 × 450 × 235 mm · 52.5 kg · 放电 −20~55°C"],
    ],

    // Page 5
    p5Tag: "APPLICATIONS, MANUFACTURING & CONTACT",
    p5AppPrefix: "全球",
    p5AppHighlight: "应用场景",
    apps: [
      {
        title: "户用光储与高寒离网",
        desc: "−20°C 低温稳定放电，支持壁挂与 IP66 堆叠部署，显著提升光伏自发自用率。",
        img: "../public/images/cases/case-alpine-storage.jpg",
      },
      {
        title: "工商业削峰填谷与微电网",
        desc: "CIES 128–241 kWh 户外柜最高 16 柜并联至 3.85 MWh，助力园区降本增效。",
        img: "../public/images/cases/case-commercial-storage.jpg",
      },
      {
        title: "大型林区与电网级储能",
        desc: "AIR 5220 H 高压堆叠系统 IP65 全天候运行，单组高达 62.64 kWh，最高扩展至 1 MWh。",
        img: "../public/images/hero/hero-1.jpg",
      },
      {
        title: "移动供电与应急作业",
        desc: "PPS 5000 5 kW 大功率移动太阳能电站与 LAR 12V/24V 替换电池，灵活应对离网作业。",
        img: "../public/images/cases/case-ev-truck.jpg",
      },
    ],
    p5MfgPrefix: "智能制造与",
    p5MfgHighlight: "OEM / ODM 合作能力",
    pillars: [
      {
        num: "01",
        title: "全栈 OEM / ODM 定制",
        desc: "覆盖 12V–1500V 平台、IP54–IP67 结构件定制、CAN/RS485/Modbus 逆变器协议对接及品牌贴牌。",
      },
      {
        num: "02",
        title: "45,000 m² 自动化智造基地",
        desc: "集成电芯自动分选、激光焊接、智能 BMS 标定与满载老化测试，年产能 3.5 GWh，一致性严控。",
      },
      {
        num: "03",
        title: "严苛安全测试实验室",
        desc: "自有针刺、−40°C~+65°C 高低温箱、振动、盐雾及短路测试室，全批次出厂 100% 检测放行。",
      },
      {
        num: "04",
        title: "一站式全球出口合规交付",
        desc: "完备 UN38.3、MSDS、海空运危包资质及 CE、IEC 62619、UL 9540A、RoHS、ISO 9001 认证支持。",
      },
    ],
    p5CertPrefix: "国际安全与",
    p5CertHighlight: "品质体系认证",
    p5CertCards: [
      { code: "IEC 62619", desc: "工业锂电池安全标准" },
      { code: "UL 9540A", desc: "热失控蔓延安全测试" },
      { code: "UN 38.3", desc: "全球海空运危包认证" },
      { code: "CE / EMC", desc: "欧盟安全与电磁兼容" },
      { code: "ISO 9001", desc: "国际质量管理体系" },
      { code: "RoHS / REACH", desc: "绿色环保合规认证" },
    ],
    ctaTitle: "以绿色储能赋能全球家庭与工商业",
    ctaSub: "24 小时内获取全系 15 组产品官方规格书、工厂 FOB 报价单及 OEM / ODM 定制方案。",
    contactLabels: {
      email: "商务邮箱",
      phone: "联系电话 / WhatsApp",
      wechat: "官方微信",
      address: "制造基地",
      hours: "服务时间",
      qrCaption: "扫码添加微信顾问",
    },
    contactValues: {
      email: "sales@yourdomain.com  |  support@yourdomain.com",
      phone: "+86 138 0000 0000  (WhatsApp: +86 13800000000)",
      wechat: "VerdantEnergy_B2B",
      address: "中国天津滨海新区绿色能源产业园 A8 栋",
      hours: "周一至周五 08:30 – 18:00 (GMT+8)",
    },
    disclaimer:
      "© 2026 维丹新能源科技有限公司（Verdant New Energy Technology Co., Ltd.）版权所有。外观、接口与技术参数以正式出厂技术规格书及订单确认为准。",
  },

  en: {
    lang: "en",
    docTitle: "VERDANT ENERGY 2026 Product Catalog (English Edition)",
    editionBadge: "2026 PRODUCT CATALOG · EN",
    eyebrow: "FULL-LINE LiFePO₄ ENERGY STORAGE",
    heroTitle: "RESIDENTIAL TO C&I<br/>BESS SOLUTIONS",
    heroSub:
      "Scalable Grade-A LiFePO₄ battery systems from 1.28 kWh drop-in packs to 241 kWh commercial BESS cabinets — 15 standardized series, 40+ configurations, engineered for 6,000 to 8,000 deep cycles.",
    miniCats: [
      { label: "12V / 24V Series", sub: "1.28–8.0 kWh", img: "../public/images/products/lar-2620-2940-12-8v.png" },
      { label: "48V / 51.2V ESS", sub: "4.9–32.1 kWh", img: "../public/images/products/air-5220-s-series.png" },
      { label: "HV & C&I BESS", sub: "10.4–241 kWh", img: "../public/images/products/cies-128k-241k.png" },
      { label: "Portable Power", sub: "4.9 kWh / 5 kW", img: "../public/images/products/pps-5000.png" },
    ],
    aboutPrefix: "Reliable Battery Supplier &",
    aboutHighlight: "Manufacturing Expert",
    aboutLeft:
      "We manufacture a complete portfolio of Grade-A LiFePO₄ battery systems spanning 12.8V to 768V platforms, engineered with smart BMS protection, CAN / RS485 / RS232 inverter compatibility, and intuitive LED or color touchscreen monitoring across every product tier.",
    aboutRight:
      "Partnering directly with solar distributors, EPC contractors, and OEM/ODM brands worldwide, our 15 standardized series deliver 6,000–8,000 cycle longevity, IP20 to IP66 protection ratings, -20°C to +55°C discharge performance, and full CE, UN38.3, IEC 62619, IEC 61000, IEC 62040, and RoHS compliance.",
    stats: [
      { value: "15 Series", label: "40+ Model Configurations" },
      { value: "8,000+", label: "Max Deep Cycle Life" },
      { value: "1.28–241 kWh", label: "Single-Unit Capacity" },
      { value: "IP66", label: "Outdoor Stackable Rating" },
    ],
    certLabel: "GLOBAL SAFETY & TRANSPORT COMPLIANCE",
    certs: ["CE", "UN38.3", "IEC 62619", "IEC 61000", "IEC 62040", "RoHS", "ISO 9001"],
    runningBrand: "VERDANT ENERGY · 2026 PRODUCT CATALOG",

    // Page 2
    p2Tag: "SERIES 01–06 · 12V / 24V LiFePO₄",
    p2TitlePrefix: "12V / 24V Drop-In &",
    p2TitleHighlight: "Wall-Mount Series",
    p2Intro:
      "IP54 drop-in LAR lithium packs (12.8V / 25.6V) and sleek wall-mounted 25.6V lite / AIR batteries (voltmeter or color touchscreen). All models support up to 2S4P expansion, -20°C to +55°C discharging, and CE / UN38.3 certification.",
    p2Cards: [
      {
        group: "01",
        badge: "IP54 · 12.8V Drop-In",
        title: "LAR 1280-12.8V",
        img: "../public/images/products/lar-1280-12-8v.png",
        specs: [
          ["Nominal / Energy", "12.8 Vdc · 100 Ah · 1.28 kWh"],
          ["Charge / Discharge", "50 A / 100 A (Short-circuit ~1,000 A)"],
          ["Dim (W×D×H) / Wt", "260 × 170 × 213 mm · 10 kg"],
          ["Life / Scale / Cert", "6,000 cyc · 2S4P · IP54 · CE / UN38.3"],
        ],
      },
      {
        group: "02",
        badge: "IP54 · Dual Capacity",
        title: "LAR 2620 / 2940-12.8V",
        img: "../public/images/products/lar-2620-2940-12-8v.png",
        specs: [
          ["Nominal / Energy", "12.8 Vdc · 205/230 Ah · 2.62/2.94 kWh"],
          ["Charge / Discharge", "100 A / 200 A (Short-circuit ~1,000 A)"],
          ["Dim (W×D×H) / Wt", "502 × 186 × 241 mm · 19.6 kg"],
          ["Life / Scale / Cert", "6,000 cyc · 2S4P · IP54 · CE / UN38.3"],
        ],
      },
      {
        group: "03",
        badge: "IP54 · 25.6V Drop-In",
        title: "LAR 2560-25.6V",
        img: "../public/images/products/lar-2560-25-6v.png",
        specs: [
          ["Nominal / Energy", "25.6 Vdc · 100 Ah · 2.56 kWh"],
          ["Charge / Discharge", "50 A / 100 A (Bulk 28V / Cut-off 23.2V)"],
          ["Dim (W×D×H) / Wt", "502 × 186 × 241 mm · 19.6 kg"],
          ["Life / Scale / Cert", "6,000 cyc · 2S4P · IP54 · CE / UN38.3"],
        ],
      },
      {
        group: "04",
        badge: "Wall · Meter / Screen",
        title: "lite 2560 / AIR 2610-25.6V",
        img: "../public/images/products/lite-2560-air-2610-25-6v.png",
        specs: [
          ["Nominal / Energy", "25.6 V · 100/102 Ah · 2.56/2.61 kWh"],
          ["Current / Comm", "50 A / 100 A · RS485 · SC ~2,000 A"],
          ["Dim (W×D×H) / Wt", "330 × 155 × 420 mm · 26 kg · IP20"],
          ["Life / Scale / HMI", "6,000 cyc · 2S4P · Voltmeter / Color Screen"],
        ],
      },
      {
        group: "05",
        badge: "Wall · 200A Output",
        title: "lite 5240 / AIR 5888-25.6V",
        img: "../public/images/products/lite-5240-air-5888-25-6v.png",
        specs: [
          ["Nominal / Energy", "25.6 V · 205/230 Ah · 5.24/5.88 kWh"],
          ["Current / Comm", "100 A / 200 A · RS485 · SC ~2,000 A"],
          ["Dim (W×D×H) / Wt", "580 × 360 × 230 mm · 49 kg · IP20"],
          ["Life / Scale / HMI", "6,000 cyc · 2S4P · Voltmeter / Color Screen"],
        ],
      },
      {
        group: "06",
        badge: "8,000 Cycles · 314Ah",
        title: "lite 7160 / AIR 8030-25.6V",
        img: "../public/images/products/lite-7160-air-8030-25-6v.png",
        specs: [
          ["Nominal / Energy", "25.6 V · 280/314 Ah · 7.16/8.0 kWh"],
          ["Current / Comm", "100 A / 200 A · RS485 · SC ~2,000 A"],
          ["Dim (W×D×H) / Wt", "580 × 430 × 230 mm · 62 kg · IP20"],
          ["Life / Scale / HMI", "8,000 cyc · 2S4P · Voltmeter / Color Screen"],
        ],
      },
    ],
    p2Note:
      "Common Conditions: LiFePO₄ chemistry · Cycle life rated at 80% DoD, 25°C, 0.5C, 60% EOL · Operating Temp: Charge 0–55°C, Discharge −20–55°C · Humidity ≤95% RH, Altitude ≤2,000 m.",

    // Page 3
    p3Tag: "SERIES 07–12 · 48V / 51.2V RESIDENTIAL ESS",
    p3TitlePrefix: "48V / 51.2V Residential",
    p3TitleHighlight: "Rack, Wall, Stackable & Floor ESS",
    p3Intro:
      "Engineered for residential solar self-consumption and backup power—spanning 3U rack modules, sleek wall/floor units, IP66 outdoor stackable towers, and 32.1 kWh high-capacity cabinets with CAN/RS485/RS232 and up to 63 parallel units.",
    p3Cards: [
      {
        group: "07",
        badge: "3U Rack · Max 15P",
        title: "lite 4900-3U / 5220-3U",
        img: "../public/images/products/lite-4900-5220-3u.png",
        specs: [
          ["Voltage / Energy", "48V (4.9 kWh) / 51.2V (5.2 kWh) · 102 Ah"],
          ["Chg / Dischg Power", "2.4/2.56 kW Chg · 4.8/5.12 kW Dischg"],
          ["Dim (W×D×H) / Wt", "440 × 500 × 132 mm · 41 / 43 kg · IP20"],
          ["Scale / Comm / Cert", "Max 15P · CAN/RS485/RS232 · CE/UN38.3"],
        ],
      },
      {
        group: "08",
        badge: "IEC 62619 · Wall/Floor",
        title: "lite 5220 / AIR 5220",
        img: "../public/images/products/lite-5220-air-5220.png",
        specs: [
          ["Voltage / Energy", "51.2 Vdc · 102 Ah · 5.22 kWh"],
          ["Chg / Dischg Power", "2.56 kW (50A) Chg / 5.12 kW (100A) Dischg"],
          ["Dim (W×D×H) / Wt", "440 × 138 × 600 mm · 47.3 kg · IP20"],
          ["Cert / Scale / HMI", "IEC 62619/61000/62040 · 15P · LED/Screen"],
        ],
      },
      {
        group: "09",
        badge: "IP66 Stackable · S1–S5",
        title: "AIR 5220 S Series",
        img: "../public/images/products/air-5220-s-series.png",
        specs: [
          ["Stack Energy Range", "51.2 Vdc · 5.22–26.1 kWh (S1 to S5)"],
          ["Chg / Dischg Power", "2.5–10 kW (50–200 A by stack tier)"],
          ["Protection / Mount", "IP66 Outdoor · Floor/Wall · 650×135 mm"],
          ["Scale / Compliance", "Max 15P (up to 78.3 kWh) · IEC 62619/RoHS"],
        ],
      },
      {
        group: "10",
        badge: "Max 63P · 10–11.7 kWh",
        title: "lite 10K5 / AIR 11K7",
        img: "../public/images/products/lite-10k5-air-11k7.png",
        specs: [
          ["Voltage / Energy", "51.2 Vdc · 205/230 Ah · 10.5 / 11.7 kWh"],
          ["Current / Output", "100 A Chg / 170 A (8.7 kW) Dischg · SC 540A"],
          ["Dim (W×D×H) / Wt", "465 × 230 × 695 mm · 93 kg · Wall/Floor"],
          ["Life / Scale / HMI", "6,000 cyc · Max 63P · LED / Color Screen"],
        ],
      },
      {
        group: "11",
        badge: "8,000 Cycles · Max 63P",
        title: "lite 14K3 / AIR 16K",
        img: "../public/images/products/lite-14k3-air-16k.png",
        specs: [
          ["Voltage / Energy", "51.2 Vdc · 280/314 Ah · 14.3 / 16.0 kWh"],
          ["Chg / Dischg Power", "7.68 kW (150A) Chg / 10.24 kW (200A) Dischg"],
          ["Dim (W×D×H) / Wt", "450 × 230 × 800 mm · 120 kg · Floor-Stand"],
          ["Life / Scale / Cert", "8,000 cyc · Max 63P · CE / UN38.3"],
        ],
      },
      {
        group: "12",
        badge: "8,000 Cycles · High Cap",
        title: "AIR 28K6 / AIR 32K1",
        img: "../public/images/products/air-28k6-air-32k1.png",
        specs: [
          ["Voltage / Energy", "51.2 Vdc · 560/628 Ah · 28.6 / 32.1 kWh"],
          ["Chg / Dischg Power", "7.68 kW (150A) Chg / 10.24 kW (200A) Dischg"],
          ["Dim (W×D×H) / Wt", "800 × 325 × 900 mm · 240 kg · Color Screen"],
          ["Life / Scale / Cert", "8,000 cyc · Max 63P · CE / UN38.3"],
        ],
      },
    ],
    p3BarTitle: "AIR 5220 S Stackable Configurations (51.2 Vdc · W 650 × D 135 mm · IP66)",
    p3SModels: [
      { m: "S1", e: "5.22 kWh", p: "2.5 kW", h: "416 mm", w: "47 kg" },
      { m: "S2", e: "10.44 kWh", p: "5.0 kW", h: "777 mm", w: "91.3 kg" },
      { m: "S3", e: "15.66 kWh", p: "7.5 kW", h: "1138 mm", w: "135.6 kg" },
      { m: "S4", e: "20.88 kWh", p: "10.0 kW", h: "1499 mm", w: "180 kg" },
      { m: "S5", e: "26.10 kWh", p: "10.0 kW", h: "1860 mm", w: "224.2 kg" },
    ],

    // Page 4
    p4Tag: "SERIES 13–15 · HIGH-VOLTAGE, C&I BESS & PORTABLE",
    p4TitlePrefix: "High-Voltage, C&I BESS &",
    p4TitleHighlight: "Portable Power Station",
    hTitle: "Series 13 · AIR 5220 H High-Voltage Stackable ESS",
    hSubtitle: 'IP65 Outdoor · 4.3" Touchscreen · 102 Ah · 50A/80A · 620×380 mm Footprint · Up to 16 Parallel Stacks (1,002.24 kWh)',
    hCols: ["Model", "Nominal V", "Operating V", "Energy", "Chg / Dischg", "Height", "Weight"],
    hRows: [
      ["AIR 5220-H2", "102.4 V", "83.2–113.6 V", "10.44 kWh", "5.12 / 8.19 kW", "492 mm", "110 kg"],
      ["AIR 5220-H4", "204.8 V", "166.4–227.2 V", "20.88 kWh", "10.24 / 16.38 kW", "769 mm", "200 kg"],
      ["AIR 5220-H6", "307.2 V", "249.6–340.8 V", "31.32 kWh", "15.36 / 24.58 kW", "1046 mm", "290 kg"],
      ["AIR 5220-H8", "409.6 V", "332.8–454.4 V", "41.76 kWh", "20.48 / 32.77 kW", "1323 mm", "380 kg"],
      ["AIR 5220-H10", "512.0 V", "416.0–568.0 V", "52.20 kWh", "25.60 / 40.96 kW", "1600 mm", "470 kg"],
      ["AIR 5220-H12", "614.4 V", "499.2–681.6 V", "62.64 kWh", "30.72 / 49.15 kW", "1877 mm", "560 kg"],
    ],
    hPills: ["6,000 Cycles", "IP65 Outdoor", "CAN BMS", "CE / UN38.3", "Level 3 Parallel Box"],

    cTitle: "Series 14 · CIES 128K–241K Commercial & Industrial BESS",
    cSubtitle: '314 Ah LiFePO₄ · 8,000 Cycles · 7" Touchscreen · IP54 · 1260×1160×2325 mm · Up to 16 Cabinets (3.85 MWh)',
    cCols: ["Model", "Nominal V", "Operating V", "Energy", "Rated Power", "Weight"],
    cRows: [
      ["CIES-128K", "409.6 V", "332.8–454.4 V", "128 kWh", "65.54 kW", "1,314 kg"],
      ["CIES-144K", "460.8 V", "374.4–511.2 V", "144 kWh", "73.73 kW", "1,432 kg"],
      ["CIES-160K", "512.0 V", "416.0–568.0 V", "160 kWh", "81.92 kW", "1,550 kg"],
      ["CIES-176K", "563.2 V", "457.6–624.8 V", "176 kWh", "90.11 kW", "1,668 kg"],
      ["CIES-192K", "614.4 V", "499.2–681.6 V", "192 kWh", "98.30 kW", "1,786 kg"],
      ["CIES-208K", "665.6 V", "540.8–738.4 V", "208 kWh", "106.50 kW", "1,904 kg"],
      ["CIES-225K", "716.8 V", "582.4–795.2 V", "225 kWh", "114.69 kW", "2,022 kg"],
      ["CIES-241K", "768.0 V", "624.0–852.0 V", "241 kWh", "122.88 kW", "2,140 kg"],
    ],
    cPills: ["8,000 Cycles", "120A Chg / 160A Dischg", "IP54 Cabinet", "CAN BMS", "CE / UN38.3"],

    ppsTitle: "Series 15 · PPS 5000 All-in-One Portable Solar Power Station",
    ppsSub: "Plug-and-Play Mobile Solar Generator · EU / UK / AU Socket Options",
    ppsSpecs: [
      ["Energy / Cycle Life", "4.9 kWh LiFePO₄ · 3,000 Cycles (80% DoD)"],
      ["Max Chg / Dischg", "2.4 kW Charge / 4.8 kW Discharge"],
      ["Solar MPPT Input", "Max 5.5 kW · 22 A · 120–450 Vdc (500V Max)"],
      ["AC Input / Output", "2.2 kW In · 5 kW Out (PV+Batt) / 4 kW (Batt)"],
      ["Outlets & Compliance", "EU / UK / AU · 220 V 50 Hz · CE / UN38.3"],
      ["Dim / Weight / Temp", "652 × 450 × 235 mm · 52.5 kg · −20~55°C"],
    ],

    // Page 5
    p5Tag: "APPLICATIONS, MANUFACTURING & CONTACT",
    p5AppPrefix: "Global",
    p5AppHighlight: "Application Areas",
    apps: [
      {
        title: "Residential & Alpine Off-Grid",
        desc: "Reliable -20°C discharge performance with sleek wall-mount and IP66 stackable solar storage.",
        img: "../public/images/cases/case-alpine-storage.jpg",
      },
      {
        title: "C&I Peak Shaving & Microgrids",
        desc: "CIES 128–241 kWh outdoor cabinets scale up to 16 parallel units (3.85 MWh) for industrial parks.",
        img: "../public/images/cases/case-commercial-storage.jpg",
      },
      {
        title: "Utility & Grid-Scale Microgrids",
        desc: "IP65 high-voltage AIR 5220 H towers deliver up to 62.64 kWh per stack and scale to 1 MWh.",
        img: "../public/images/hero/hero-1.jpg",
      },
      {
        title: "Mobile & Emergency Power",
        desc: "PPS 5000 5 kW solar generator and IP54 LAR 12V/24V drop-in packs for off-grid fleets and sites.",
        img: "../public/images/cases/case-ev-truck.jpg",
      },
    ],
    p5MfgPrefix: "Intelligent Manufacturing &",
    p5MfgHighlight: "OEM / ODM Capabilities",
    pillars: [
      {
        num: "01",
        title: "Custom OEM & ODM Engineering",
        desc: "Tailored 12V–1500V DC platforms, IP54–IP67 enclosures, CAN/RS485/Modbus mapping & private labeling.",
      },
      {
        num: "02",
        title: "45,000 m² Automated Plant",
        desc: "3.5 GWh annual capacity with automated cell grading, laser welding, smart BMS calibration & full aging tests.",
      },
      {
        num: "03",
        title: "In-House Safety Testing Lab",
        desc: "Nail penetration, -40°C to +65°C thermal chambers, vibration, salt-spray & short-circuit verification.",
      },
      {
        num: "04",
        title: "Global Export & Certifications",
        desc: "Complete UN38.3, MSDS, dangerous-goods sea/air packing plus CE, IEC 62619, UL 9540A, RoHS & ISO 9001.",
      },
    ],
    p5CertPrefix: "International Safety &",
    p5CertHighlight: "Quality Certifications",
    p5CertCards: [
      { code: "IEC 62619", desc: "Industrial Battery Safety" },
      { code: "UL 9540A", desc: "Thermal Runaway Test" },
      { code: "UN 38.3", desc: "Global Transport Certified" },
      { code: "CE / EMC", desc: "EU Safety & Compliance" },
      { code: "ISO 9001", desc: "Quality Management" },
      { code: "RoHS / REACH", desc: "Environmental Compliance" },
    ],
    ctaTitle: "Power Your Home or Business with Green Energy",
    ctaSub: "Request official datasheets, factory FOB pricing, or OEM/ODM customization across all 15 LiFePO₄ series within 24 hours.",
    contactLabels: {
      email: "Sales & Support Email",
      phone: "Phone / WhatsApp",
      wechat: "WeChat B2B",
      address: "Manufacturing Base",
      hours: "Business Hours",
      qrCaption: "Scan WeChat QR",
    },
    contactValues: {
      email: "sales@yourdomain.com  |  support@yourdomain.com",
      phone: "+86 138 0000 0000  (WhatsApp: +86 13800000000)",
      wechat: "VerdantEnergy_B2B",
      address: "Building A8, Green Energy Industrial Park, Binhai New Area, Tianjin, China",
      hours: "Monday – Friday: 8:30 AM – 6:00 PM (GMT+8)",
    },
    disclaimer:
      "Copyright © 2026 Verdant New Energy Technology Co., Ltd. All Rights Reserved. Specifications, interfaces, and dimensions are subject to official factory datasheets.",
  },
};

function renderCards(cards) {
  return cards
    .map(
      (c) => `
    <article class="prod-card">
      <div class="prod-top">
        <span class="prod-group">#${c.group}</span>
        <span class="prod-badge">${c.badge}</span>
      </div>
      <div class="prod-img-wrap">
        <img src="${c.img}" alt="${c.title}" />
      </div>
      <h3 class="prod-title">${c.title}</h3>
      <table class="spec-mini">
        ${c.specs
          .map(
            ([k, v]) => `
          <tr>
            <th>${k}</th>
            <td>${v}</td>
          </tr>`
          )
          .join("")}
      </table>
    </article>`
    )
    .join("");
}

function renderHtml(d) {
  const isZh = d.lang === "zh-CN";
  return `<!DOCTYPE html>
<html lang="${d.lang}">
<head>
  <meta charset="UTF-8" />
  <title>${d.docTitle}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    :root {
      --brand: #38B86D;
      --brand-bright: #52B728;
      --brand-dark: #1E9456;
      --brand-light: #E9F8F1;
      --brand-mint: #7CF0B0;
      --ink: #162636;
      --ink-muted: #4E6173;
      --surface-alt: #F4F9FB;
      --border: #DCE8EE;
      --alpine-slate: #163148;
      --alpine-mid: #21496B;
    }

    html, body {
      width: 210mm;
      background: #ffffff;
      color: var(--ink);
      font-family: ${
        isZh
          ? '"Microsoft YaHei UI", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif'
          : '"Segoe UI", "Inter", "Plus Jakarta Sans", -apple-system, Arial, sans-serif'
      };
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      font-size: 9pt;
      line-height: 1.4;
    }

    .page {
      width: 210mm;
      height: 297mm;
      position: relative;
      overflow: hidden;
      background: #ffffff;
      page-break-after: always;
      break-after: page;
      display: flex;
      flex-direction: column;
    }

    .page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    /* ================= PAGE 1: COVER ================= */
    .cover-hero {
      position: relative;
      height: 168mm;
      background: var(--alpine-slate);
      overflow: hidden;
      color: #ffffff;
      padding: 12mm 14mm 10mm 14mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .cover-hero-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 42%;
    }

    .cover-hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(104deg, rgba(16, 39, 60, 0.82) 0%, rgba(22, 52, 78, 0.50) 52%, rgba(26, 62, 92, 0.10) 100%);
    }

    .cover-top, .cover-mid, .cover-strip {
      position: relative;
      z-index: 2;
    }

    .cover-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .cover-logo {
      height: 11mm;
    }

    .edition-pill {
      padding: 1.8mm 4.2mm;
      border-radius: 999px;
      background: rgba(16, 42, 64, 0.52);
      border: 1px solid rgba(124, 240, 176, 0.75);
      color: var(--brand-mint);
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .cover-mid {
      max-width: 145mm;
      margin-top: 2mm;
    }

    .eyebrow-pill {
      display: inline-block;
      padding: 1.4mm 3.5mm;
      border-radius: 999px;
      background: rgba(56, 184, 109, 0.28);
      border: 1px solid rgba(124, 240, 176, 0.65);
      color: #C7FCE0;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 4mm;
    }

    .cover-title {
      font-size: ${isZh ? "29pt" : "28pt"};
      font-weight: 800;
      line-height: 1.15;
      letter-spacing: -0.01em;
      color: #ffffff;
      text-shadow: 0 2px 14px rgba(10, 26, 42, 0.35);
    }

    .cover-accent-line {
      width: 22mm;
      height: 1.3mm;
      border-radius: 2mm;
      background: linear-gradient(90deg, var(--brand) 0%, var(--brand-mint) 100%);
      margin: 4.5mm 0;
    }

    .cover-sub {
      font-size: ${isZh ? "9.5pt" : "9.6pt"};
      line-height: 1.6;
      color: #ECF5FA;
      max-width: 136mm;
      text-shadow: 0 1px 8px rgba(10, 26, 42, 0.3);
    }

    .cover-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 3.5mm;
      margin-top: 4mm;
    }

    .mini-cat {
      background: rgba(255, 255, 255, 0.96);
      border-radius: 2.5mm;
      padding: 2.5mm;
      display: flex;
      align-items: center;
      gap: 2.5mm;
      border-top: 2px solid var(--brand);
      box-shadow: 0 6px 18px rgba(12, 32, 52, 0.22);
    }

    .mini-cat img {
      width: 14mm;
      height: 12mm;
      object-fit: contain;
      flex-shrink: 0;
    }

    .mini-cat-title {
      font-size: 7.2pt;
      font-weight: 800;
      color: var(--ink);
      line-height: 1.25;
      white-space: nowrap;
    }

    .mini-cat-sub {
      font-size: 6.8pt;
      font-weight: 700;
      color: var(--brand-dark);
      margin-top: 0.6mm;
    }

    .cover-body {
      flex: 1;
      padding: 9mm 14mm 8mm 14mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: linear-gradient(180deg, #ffffff 0%, #F4F9FB 100%);
    }

    .sec-heading {
      font-size: ${isZh ? "15.5pt" : "15pt"};
      font-weight: 800;
      color: var(--ink);
      letter-spacing: -0.01em;
    }

    .sec-heading span {
      color: var(--brand);
    }

    .green-bar {
      width: 14mm;
      height: 1mm;
      border-radius: 1mm;
      background: var(--brand);
      margin-top: 2mm;
    }

    .about-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7mm;
      margin-top: 4mm;
      font-size: ${isZh ? "8.5pt" : "8.4pt"};
      line-height: 1.62;
      color: var(--ink-muted);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4mm;
      margin-top: 5mm;
    }

    .stat-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-top: 2.5px solid var(--brand);
      border-radius: 2.5mm;
      padding: 4mm 3mm;
      text-align: center;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    }

    .stat-val {
      font-size: ${isZh ? "14pt" : "13.5pt"};
      font-weight: 800;
      color: var(--brand);
      line-height: 1.15;
    }

    .stat-lbl {
      font-size: 7.2pt;
      font-weight: 600;
      color: var(--ink-muted);
      margin-top: 1.5mm;
    }

    .cert-bar {
      margin-top: 5mm;
      padding-top: 4mm;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4mm;
    }

    .cert-label {
      font-size: 7.2pt;
      font-weight: 800;
      color: var(--ink);
      letter-spacing: 0.05em;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .cert-pills {
      display: flex;
      flex-wrap: nowrap;
      gap: 1.6mm;
    }

    .cert-pill {
      padding: 0.9mm 2.3mm;
      border-radius: 1.2mm;
      background: var(--brand-light);
      color: var(--brand-dark);
      font-size: 6.8pt;
      font-weight: 700;
      border: 1px solid #C6EBD9;
      white-space: nowrap;
    }

    /* ================= INNER PAGE CHROME ================= */
    .page-header {
      padding: 6mm 12mm 3.5mm 12mm;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #ffffff;
      flex-shrink: 0;
    }

    .header-logo {
      height: 7.2mm;
    }

    .header-meta {
      text-align: right;
    }

    .header-tag {
      font-size: 6.8pt;
      font-weight: 800;
      color: var(--brand-dark);
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .header-page-num {
      font-size: 8pt;
      font-weight: 800;
      color: var(--ink);
      margin-top: 0.5mm;
    }

    .page-inner {
      flex: 1;
      min-height: 0;
      padding: 4.5mm 12mm 3.5mm 12mm;
      display: flex;
      flex-direction: column;
    }

    .intro-banner {
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-left: 3.5px solid var(--brand);
      border-radius: 2mm;
      padding: 3mm 4mm;
      margin-bottom: 3.5mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4.5mm;
      flex-shrink: 0;
    }

    .intro-banner-title {
      font-size: ${isZh ? "12.2pt" : "11.6pt"};
      font-weight: 800;
      color: var(--ink);
      line-height: 1.25;
      white-space: nowrap;
    }

    .intro-banner-title span {
      color: var(--brand);
    }

    .intro-banner-desc {
      font-size: ${isZh ? "7.4pt" : "7.2pt"};
      color: var(--ink-muted);
      line-height: 1.44;
    }

    /* ================= 2x3 PRODUCT GRID (PAGES 2 & 3) ================= */
    .prod-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 3mm 3.8mm;
      flex: 1;
      min-height: 0;
    }

    .prod-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 2.4mm;
      padding: 2.3mm 3.2mm;
      display: flex;
      flex-direction: column;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.03);
      min-height: 0;
    }

    .prod-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1mm;
    }

    .prod-group {
      font-size: 7pt;
      font-weight: 800;
      color: #8A96A0;
    }

    .prod-badge {
      padding: 0.6mm 2mm;
      border-radius: 999px;
      background: var(--brand-light);
      color: var(--brand-dark);
      font-size: 6.4pt;
      font-weight: 700;
    }

    .prod-img-wrap {
      height: 25.5mm;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      margin-bottom: 1.4mm;
      padding: 0.5mm;
    }

    .prod-img-wrap img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .prod-title {
      font-size: 9pt;
      font-weight: 800;
      color: var(--ink);
      margin-bottom: 1.3mm;
      padding-bottom: 1mm;
      border-bottom: 1.5px solid var(--brand-light);
    }

    .spec-mini {
      width: 100%;
      border-collapse: collapse;
      font-size: ${isZh ? "6.75pt" : "6.6pt"};
      line-height: 1.32;
    }

    .spec-mini tr + tr td,
    .spec-mini tr + tr th {
      border-top: 1px solid #F0F4F0;
    }

    .spec-mini th {
      text-align: left;
      color: var(--ink-muted);
      font-weight: 600;
      padding: 0.8mm 1.4mm 0.8mm 0;
      width: 32%;
      vertical-align: top;
      white-space: nowrap;
    }

    .spec-mini td {
      color: var(--ink);
      font-weight: 600;
      padding: 0.8mm 0;
      vertical-align: top;
    }

    .bottom-note {
      margin-top: 3mm;
      padding: 2.2mm 3.5mm;
      background: var(--surface-alt);
      border-radius: 1.8mm;
      border: 1px solid var(--border);
      font-size: 6.9pt;
      color: var(--ink-muted);
      line-height: 1.38;
      flex-shrink: 0;
    }

    .s-strip {
      margin-top: 3mm;
      background: linear-gradient(95deg, #EEF6FA 0%, #EAF7F2 100%);
      color: var(--ink);
      border: 1px solid #D4E6EE;
      border-top: 2.5px solid var(--brand);
      border-radius: 2mm;
      padding: 2.2mm 3.2mm;
      flex-shrink: 0;
    }

    .s-strip-title {
      font-size: 7pt;
      font-weight: 800;
      color: var(--alpine-slate);
      margin-bottom: 1.4mm;
    }

    .s-strip-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 2mm;
    }

    .s-pill {
      background: #ffffff;
      border: 1px solid #D8E7EE;
      border-radius: 1.4mm;
      padding: 1.1mm 1.8mm;
      font-size: 6.4pt;
      line-height: 1.28;
      color: var(--ink-muted);
    }

    .s-pill strong {
      color: var(--brand-dark);
      font-size: 6.9pt;
    }

    /* ================= PAGE 4: FLAGSHIP HORIZONTAL SECTIONS ================= */
    .flagship-stack {
      display: flex;
      flex-direction: column;
      gap: 4mm;
      flex: 1;
    }

    .flagship-card {
      border: 1px solid var(--border);
      border-radius: 2.8mm;
      background: #ffffff;
      padding: 3.3mm 4mm;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
    }

    .flagship-head {
      display: flex;
      flex-direction: column;
      gap: 0.7mm;
      margin-bottom: 2.4mm;
      padding-bottom: 1.8mm;
      border-bottom: 1.5px solid var(--brand-light);
    }

    .flagship-title {
      font-size: 10.5pt;
      font-weight: 800;
      color: var(--ink);
    }

    .flagship-sub {
      font-size: 7pt;
      color: var(--ink-muted);
      font-weight: 600;
    }

    .flagship-body {
      display: grid;
      grid-template-columns: 44mm 1fr;
      gap: 4mm;
      align-items: center;
    }

    .flagship-visual {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2mm;
    }

    .flagship-img {
      width: 42mm;
      height: 36mm;
      object-fit: contain;
    }

    .flagship-img.tall {
      height: 44mm;
    }

    .flagship-img.compact {
      height: 28mm;
    }

    .pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 1.3mm;
      justify-content: center;
    }

    .mini-pill {
      padding: 0.6mm 1.8mm;
      border-radius: 1mm;
      background: var(--brand-light);
      color: var(--brand-dark);
      font-size: 6.2pt;
      font-weight: 700;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 6.9pt;
    }

    .data-table th {
      background: #ECF7F3;
      color: var(--ink);
      font-weight: 800;
      text-align: left;
      padding: 1.4mm 1.8mm;
      border-bottom: 1.5px solid var(--brand);
      white-space: nowrap;
    }

    .data-table td {
      padding: 1.2mm 1.8mm;
      border-bottom: 1px solid #E9F1F4;
      color: var(--ink);
      font-weight: 600;
      white-space: nowrap;
    }

    .data-table tr:nth-child(even) td {
      background: #F8FBFC;
    }

    .data-table td:first-child {
      color: var(--brand-dark);
      font-weight: 800;
    }

    .pps-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.2mm 4mm;
    }

    .pps-item {
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 1.6mm;
      padding: 2mm 2.6mm;
    }

    .pps-k {
      font-size: 6.6pt;
      font-weight: 700;
      color: var(--brand-dark);
    }

    .pps-v {
      font-size: 7.3pt;
      font-weight: 700;
      color: var(--ink);
      margin-top: 0.5mm;
    }

    /* ================= PAGE 5: APPS + MFG + BACK COVER ================= */
    .apps-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 3.5mm;
      margin-top: 3mm;
    }

    .app-card {
      border-radius: 2.2mm;
      overflow: hidden;
      border: 1px solid var(--border);
      background: #ffffff;
      display: flex;
      flex-direction: column;
    }

    .app-card img {
      width: 100%;
      height: 27mm;
      object-fit: cover;
    }

    .app-card-body {
      padding: 2.5mm;
      flex: 1;
    }

    .app-card-title {
      font-size: 8pt;
      font-weight: 800;
      color: var(--ink);
      margin-bottom: 1mm;
    }

    .app-card-desc {
      font-size: 6.8pt;
      color: var(--ink-muted);
      line-height: 1.42;
    }

    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 3.5mm;
      margin-top: 3mm;
    }

    .pillar-card {
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 2.2mm;
      padding: 3.2mm 4mm;
      display: flex;
      gap: 3mm;
      align-items: flex-start;
    }

    .pillar-num {
      width: 7.5mm;
      height: 7.5mm;
      border-radius: 1.8mm;
      background: var(--brand);
      color: #ffffff;
      font-size: 8pt;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .pillar-title {
      font-size: 8.5pt;
      font-weight: 800;
      color: var(--ink);
      margin-bottom: 0.8mm;
    }

    .pillar-desc {
      font-size: 7.2pt;
      color: var(--ink-muted);
      line-height: 1.45;
    }

    .back-cta {
      margin-top: auto;
      position: relative;
      border-radius: 3.2mm;
      overflow: hidden;
      background: var(--alpine-slate);
      color: #ffffff;
      padding: 7mm 7.5mm 5.5mm 7.5mm;
      border-top: 3px solid var(--brand);
    }

    .back-cta-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 35%;
      opacity: 0.45;
    }

    .back-cta-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(115deg, rgba(16, 40, 62, 0.88) 0%, rgba(24, 58, 86, 0.74) 60%, rgba(28, 70, 102, 0.58) 100%);
    }

    .back-cta-content {
      position: relative;
      z-index: 2;
    }

    .back-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 6mm;
      padding-bottom: 4.5mm;
      border-bottom: 1px solid rgba(255, 255, 255, 0.16);
    }

    .back-title {
      font-size: ${isZh ? "14.5pt" : "13.5pt"};
      font-weight: 800;
      color: #ffffff;
      margin-top: 2.5mm;
      line-height: 1.25;
    }

    .back-sub {
      font-size: 7.8pt;
      color: #D7E6DA;
      margin-top: 1.5mm;
      max-width: 120mm;
      line-height: 1.45;
    }

    .qr-box {
      background: #ffffff;
      border-radius: 2.2mm;
      padding: 2.2mm;
      text-align: center;
      width: 26mm;
      flex-shrink: 0;
    }

    .qr-box img {
      width: 21mm;
      height: 21mm;
      display: block;
      margin: 0 auto;
    }

    .qr-caption {
      font-size: 6.2pt;
      font-weight: 700;
      color: var(--ink);
      margin-top: 1mm;
    }

    .contact-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2.5mm 6mm;
      margin-top: 4mm;
      font-size: 7.5pt;
    }

    .contact-item-k {
      color: var(--brand-mint);
      font-size: 6.6pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .contact-item-v {
      color: #ffffff;
      font-weight: 600;
      margin-top: 0.4mm;
    }

    .back-disclaimer {
      margin-top: 4.5mm;
      padding-top: 3mm;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      font-size: 6.5pt;
      color: #A7BAB0;
      line-height: 1.4;
    }

    .cert-cards-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 2.8mm;
      margin-top: 2.8mm;
    }

    .cert-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-top: 2px solid var(--brand);
      border-radius: 2mm;
      padding: 2.6mm 2mm;
      text-align: center;
    }

    .cert-card-code {
      font-size: 8pt;
      font-weight: 800;
      color: var(--brand-dark);
    }

    .cert-card-desc {
      font-size: 6.3pt;
      color: var(--ink-muted);
      margin-top: 0.8mm;
      line-height: 1.3;
    }

    /* Running Footer for pages 2–4 */
    .page-footer {
      padding: 2.6mm 12mm 4.5mm 12mm;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 6.8pt;
      color: #7A8690;
      background: #ffffff;
      flex-shrink: 0;
    }

    .page-footer strong {
      color: var(--brand-dark);
    }
  </style>
</head>
<body>

  <!-- ==================== PAGE 1: COVER & OVERVIEW ==================== -->
  <section class="page">
    <div class="cover-hero">
      <img class="cover-hero-bg" src="../public/images/hero/hero-2.jpg" alt="Alpine Snow BESS Hero" />
      <div class="cover-hero-overlay"></div>

      <div class="cover-top">
        <img class="cover-logo" src="../public/images/brand/logo-light.svg" alt="VERDANT ENERGY" />
        <span class="edition-pill">${d.editionBadge}</span>
      </div>

      <div class="cover-mid">
        <div class="eyebrow-pill">${d.eyebrow}</div>
        <h1 class="cover-title">${d.heroTitle}</h1>
        <div class="cover-accent-line"></div>
        <p class="cover-sub">${d.heroSub}</p>
      </div>

      <div class="cover-strip">
        ${d.miniCats
          .map(
            (m) => `
          <div class="mini-cat">
            <img src="${m.img}" alt="${m.label}" />
            <div>
              <div class="mini-cat-title">${m.label}</div>
              <div class="mini-cat-sub">${m.sub}</div>
            </div>
          </div>`
          )
          .join("")}
      </div>
    </div>

    <div class="cover-body">
      <div>
        <h2 class="sec-heading">${d.aboutPrefix} <span>${d.aboutHighlight}</span></h2>
        <div class="green-bar"></div>
        <div class="about-grid">
          <p>${d.aboutLeft}</p>
          <p>${d.aboutRight}</p>
        </div>

        <div class="stats-grid">
          ${d.stats
            .map(
              (s) => `
            <div class="stat-card">
              <div class="stat-val">${s.value}</div>
              <div class="stat-lbl">${s.label}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <div class="cert-bar">
        <div class="cert-label">${d.certLabel}</div>
        <div class="cert-pills">
          ${d.certs.map((c) => `<span class="cert-pill">${c}</span>`).join("")}
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== PAGE 2: 12V / 24V SERIES ==================== -->
  <section class="page">
    <header class="page-header">
      <img class="header-logo" src="../public/images/brand/logo-dark.svg" alt="VERDANT ENERGY" />
      <div class="header-meta">
        <div class="header-tag">${d.p2Tag}</div>
        <div class="header-page-num">02 / 05</div>
      </div>
    </header>

    <div class="page-inner">
      <div class="intro-banner">
        <div class="intro-banner-title">${d.p2TitlePrefix} <span>${d.p2TitleHighlight}</span></div>
        <div class="intro-banner-desc">${d.p2Intro}</div>
      </div>

      <div class="prod-grid">
        ${renderCards(d.p2Cards)}
      </div>

      <div class="bottom-note">${d.p2Note}</div>
    </div>

    <footer class="page-footer">
      <span>${d.runningBrand}</span>
      <span><strong>www.yourdomain.com</strong> · sales@yourdomain.com</span>
    </footer>
  </section>

  <!-- ==================== PAGE 3: 48V / 51.2V RESIDENTIAL ESS ==================== -->
  <section class="page">
    <header class="page-header">
      <img class="header-logo" src="../public/images/brand/logo-dark.svg" alt="VERDANT ENERGY" />
      <div class="header-meta">
        <div class="header-tag">${d.p3Tag}</div>
        <div class="header-page-num">03 / 05</div>
      </div>
    </header>

    <div class="page-inner">
      <div class="intro-banner">
        <div class="intro-banner-title">${d.p3TitlePrefix} <span>${d.p3TitleHighlight}</span></div>
        <div class="intro-banner-desc">${d.p3Intro}</div>
      </div>

      <div class="prod-grid">
        ${renderCards(d.p3Cards)}
      </div>

      <div class="s-strip">
        <div class="s-strip-title">${d.p3BarTitle}</div>
        <div class="s-strip-grid">
          ${d.p3SModels
            .map(
              (s) => `
            <div class="s-pill">
              <strong>AIR 5220-${s.m}</strong><br/>
              ${s.e} · ${s.p}<br/>
              H ${s.h} · ${s.w}
            </div>`
            )
            .join("")}
        </div>
      </div>
    </div>

    <footer class="page-footer">
      <span>${d.runningBrand}</span>
      <span><strong>www.yourdomain.com</strong> · sales@yourdomain.com</span>
    </footer>
  </section>

  <!-- ==================== PAGE 4: HV STACKABLE, C&I BESS & PORTABLE ==================== -->
  <section class="page">
    <header class="page-header">
      <img class="header-logo" src="../public/images/brand/logo-dark.svg" alt="VERDANT ENERGY" />
      <div class="header-meta">
        <div class="header-tag">${d.p4Tag}</div>
        <div class="header-page-num">04 / 05</div>
      </div>
    </header>

    <div class="page-inner">
      <div class="flagship-stack">
        <!-- Series 13: AIR 5220 H -->
        <div class="flagship-card">
          <div class="flagship-head">
            <div class="flagship-title">${d.hTitle}</div>
            <div class="flagship-sub">${d.hSubtitle}</div>
          </div>
          <div class="flagship-body">
            <div class="flagship-visual">
              <img class="flagship-img" src="../public/images/products/air-5220-h-series.png" alt="AIR 5220 H" />
              <div class="pill-row">
                ${d.hPills.map((p) => `<span class="mini-pill">${p}</span>`).join("")}
              </div>
            </div>
            <table class="data-table">
              <thead>
                <tr>${d.hCols.map((c) => `<th>${c}</th>`).join("")}</tr>
              </thead>
              <tbody>
                ${d.hRows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Series 14: CIES 128K–241K -->
        <div class="flagship-card">
          <div class="flagship-head">
            <div class="flagship-title">${d.cTitle}</div>
            <div class="flagship-sub">${d.cSubtitle}</div>
          </div>
          <div class="flagship-body">
            <div class="flagship-visual">
              <img class="flagship-img tall" src="../public/images/products/cies-128k-241k.png" alt="CIES 128K-241K" />
              <div class="pill-row">
                ${d.cPills.map((p) => `<span class="mini-pill">${p}</span>`).join("")}
              </div>
            </div>
            <table class="data-table">
              <thead>
                <tr>${d.cCols.map((c) => `<th>${c}</th>`).join("")}</tr>
              </thead>
              <tbody>
                ${d.cRows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Series 15: PPS 5000 -->
        <div class="flagship-card">
          <div class="flagship-head">
            <div class="flagship-title">${d.ppsTitle}</div>
            <div class="flagship-sub">${d.ppsSub}</div>
          </div>
          <div class="flagship-body">
            <div class="flagship-visual">
              <img class="flagship-img compact" src="../public/images/products/pps-5000.png" alt="PPS 5000" />
            </div>
            <div class="pps-grid">
              ${d.ppsSpecs
                .map(
                  ([k, v]) => `
                <div class="pps-item">
                  <div class="pps-k">${k}</div>
                  <div class="pps-v">${v}</div>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    </div>

    <footer class="page-footer">
      <span>${d.runningBrand}</span>
      <span><strong>www.yourdomain.com</strong> · sales@yourdomain.com</span>
    </footer>
  </section>

  <!-- ==================== PAGE 5: APPLICATIONS, MFG & BACK COVER ==================== -->
  <section class="page">
    <header class="page-header">
      <img class="header-logo" src="../public/images/brand/logo-dark.svg" alt="VERDANT ENERGY" />
      <div class="header-meta">
        <div class="header-tag">${d.p5Tag}</div>
        <div class="header-page-num">05 / 05</div>
      </div>
    </header>

    <div class="page-inner" style="gap: 5.5mm;">
      <div>
        <h2 class="sec-heading" style="font-size: 13pt;">${d.p5AppPrefix} <span>${d.p5AppHighlight}</span></h2>
        <div class="green-bar"></div>
        <div class="apps-grid">
          ${d.apps
            .map(
              (a) => `
            <div class="app-card">
              <img src="${a.img}" alt="${a.title}" />
              <div class="app-card-body">
                <div class="app-card-title">${a.title}</div>
                <div class="app-card-desc">${a.desc}</div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <div>
        <h2 class="sec-heading" style="font-size: 13pt;">${d.p5MfgPrefix} <span>${d.p5MfgHighlight}</span></h2>
        <div class="green-bar"></div>
        <div class="pillars-grid">
          ${d.pillars
            .map(
              (p) => `
            <div class="pillar-card">
              <div class="pillar-num">${p.num}</div>
              <div>
                <div class="pillar-title">${p.title}</div>
                <div class="pillar-desc">${p.desc}</div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <div>
        <h2 class="sec-heading" style="font-size: 12.5pt;">${d.p5CertPrefix} <span>${d.p5CertHighlight}</span></h2>
        <div class="green-bar"></div>
        <div class="cert-cards-grid">
          ${d.p5CertCards
            .map(
              (c) => `
            <div class="cert-card">
              <div class="cert-card-code">${c.code}</div>
              <div class="cert-card-desc">${c.desc}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <div class="back-cta">
        <img class="back-cta-bg" src="../public/images/cases/case-alpine-storage.jpg" alt="Alpine Snow CTA" />
        <div class="back-cta-overlay"></div>
        <div class="back-cta-content">
          <div class="back-top">
            <div>
              <img style="height: 8.5mm;" src="../public/images/brand/logo-light.svg" alt="VERDANT ENERGY" />
              <h3 class="back-title">${d.ctaTitle}</h3>
              <p class="back-sub">${d.ctaSub}</p>
            </div>
            <div class="qr-box">
              <img src="../public/images/brand/wechat-qr.svg" alt="WeChat QR" />
              <div class="qr-caption">${d.contactLabels.qrCaption}</div>
            </div>
          </div>

          <div class="contact-grid">
            <div>
              <div class="contact-item-k">${d.contactLabels.email}</div>
              <div class="contact-item-v">${d.contactValues.email}</div>
            </div>
            <div>
              <div class="contact-item-k">${d.contactLabels.phone}</div>
              <div class="contact-item-v">${d.contactValues.phone}</div>
            </div>
            <div>
              <div class="contact-item-k">${d.contactLabels.address}</div>
              <div class="contact-item-v">${d.contactValues.address}</div>
            </div>
            <div>
              <div class="contact-item-k">${d.contactLabels.wechat} · ${d.contactLabels.hours}</div>
              <div class="contact-item-v">${d.contactValues.wechat}  |  ${d.contactValues.hours}</div>
            </div>
          </div>

          <div class="back-disclaimer">${d.disclaimer}</div>
        </div>
      </div>
    </div>
  </section>

</body>
</html>`;
}

fs.writeFileSync(path.join(outDir, "brochure-zh.html"), renderHtml(content.zh), "utf8");
fs.writeFileSync(path.join(outDir, "brochure-en.html"), renderHtml(content.en), "utf8");
console.log("Generated brochure-zh.html and brochure-en.html successfully.");
