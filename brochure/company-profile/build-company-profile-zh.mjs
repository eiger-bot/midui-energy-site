import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SITE_ROOT = "G:/workwork/Antigravity/储能网站";
const CLEAN_CASES = "C:/Users/pc/.gemini/antigravity/brain/9abc5e95-cc22-40d1-a685-79ef11012d48/scratch/clean_cases";
const OUT_DIR = path.join(SITE_ROOT, "brochure", "company-profile");
fs.mkdirSync(OUT_DIR, { recursive: true });

// Copy cleaned case images into local assets folder so the HTML is self-contained & portable
const ASSETS_DIR = path.join(OUT_DIR, "assets");
fs.mkdirSync(ASSETS_DIR, { recursive: true });
for (const f of [
  "case_01_bulgaria.jpg",
  "case_02_bangladesh.jpg",
  "case_03_belarus.jpg",
  "case_04_south_africa.jpg",
  "case_05_yemen.jpg",
]) {
  fs.copyFileSync(path.join(CLEAN_CASES, f), path.join(ASSETS_DIR, f));
}

function imgUrl(relFromSite) {
  return pathToFileURL(path.join(SITE_ROOT, relFromSite)).href;
}
function caseUrl(fname) {
  return pathToFileURL(path.join(ASSETS_DIR, fname)).href;
}

const logoDarkSvg = fs.readFileSync(path.join(SITE_ROOT, "public/images/brand/logo-dark.svg"), "utf8");
const logoLightSvg = fs.readFileSync(path.join(SITE_ROOT, "public/images/brand/logo-light.svg"), "utf8");

function headerBar(dark = false) {
  const barColor = dark ? "#BAE6FD" : "#0284C7";
  const stripes = `<span class="top-bar__stripes"><i style="background:${barColor}"></i><i style="background:${barColor}"></i><i style="background:${barColor}"></i><i style="background:${barColor}"></i></span>`;
  return `
  <div class="top-bar ${dark ? "top-bar--dark" : ""}">
    <div class="top-bar__brand">
      <span class="top-bar__block"></span>
      ${stripes}
      <span class="top-bar__wordmark">MIDUI ENERGY</span>
      <span class="top-bar__cn">米堆能源</span>
    </div>
    <div class="top-bar__right">GLACIER-GRADE ENERGY STORAGE</div>
  </div>`;
}

function footerNum(numStr, dark = false) {
  return `
  <div class="page-foot ${dark ? "page-foot--dark" : ""}">
    <span class="page-foot__left">Midui Energy Technology Co., Ltd. · www.midui-energy.com</span>
    <span class="page-foot__num">${numStr}</span>
    <span class="page-foot__rule"></span>
  </div>`;
}

function dividerPage(num, cnTop, cnBottom, enSub, imgSrc, pos = "center") {
  return `
  <section class="page page--divider">
    <div class="divider-photo">
      <img src="${imgSrc}" style="object-position:${pos};" alt="${cnTop}" />
    </div>
    <div class="divider-side">
      <div class="divider-top">
        <span class="divider-top__text">MIDUI ENERGY · 米堆能源</span>
        <span class="divider-top__stripes"><i></i><i></i><i></i><i></i></span>
        <span class="divider-top__bar"></span>
      </div>
      <div class="divider-body">
        <div class="divider-num">${num}</div>
        <div class="divider-title">${cnTop}<br/>${cnBottom}</div>
        <div class="divider-en">${enSub}</div>
        <div class="divider-accent"></div>
      </div>
      <div class="divider-foot">www.midui-energy.com</div>
    </div>
  </section>`;
}

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<title>米堆能源 MIDUI ENERGY 企业介绍宣传册（中文版）</title>
<style>
  @page {
    size: 297mm 210mm;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  :root {
    --brand: #0284C7;
    --brand-dark: #0369A1;
    --brand-light: #E0F2FE;
    --sky: #38BDF8;
    --ice: #F0F9FF;
    --navy: #0B1F33;
    --footer: #071626;
    --ink: #0F172A;
    --muted: #475569;
    --surface: #F5F8FB;
    --line: #DCE7F2;
    --font: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Segoe UI", Arial, sans-serif;
  }
  body {
    font-family: var(--font);
    color: var(--ink);
    background: #CBD5E1;
  }
  .page {
    width: 297mm;
    height: 210mm;
    background: #FFFFFF;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .page:last-child {
    page-break-after: auto;
    break-after: auto;
  }

  /* ===== Top Header Bar (Hezhu stripe motif in Midui Glacier Blue) ===== */
  .top-bar {
    position: absolute;
    top: 10mm;
    left: 0;
    right: 16mm;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .top-bar__brand {
    display: flex;
    align-items: center;
    gap: 2.5mm;
  }
  .top-bar__block {
    width: 14mm;
    height: 3.4mm;
    background: #0369A1;
  }
  .top-bar__stripes {
    display: inline-flex;
    gap: 0.9mm;
    height: 3.4mm;
    align-items: stretch;
  }
  .top-bar__stripes i {
    display: block;
    width: 0.7mm;
    height: 100%;
    font-style: normal;
  }
  .top-bar__wordmark {
    font-size: 9.5pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: var(--navy);
  }
  .top-bar__cn {
    font-size: 9.5pt;
    font-weight: 700;
    color: var(--brand-dark);
    padding-left: 1mm;
    border-left: 1px solid #CBD5E1;
  }
  .top-bar__right {
    font-size: 7.2pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: var(--brand);
    opacity: 0.85;
  }
  .top-bar--dark .top-bar__block { background: #38BDF8; }
  .top-bar--dark .top-bar__wordmark { color: #FFFFFF; }
  .top-bar--dark .top-bar__cn { color: #BAE6FD; border-left-color: #64748B; }
  .top-bar--dark .top-bar__right { color: #BAE6FD; }

  /* ===== Page Footer (Hezhu 03/04 line style) ===== */
  .page-foot {
    position: absolute;
    bottom: 7.5mm;
    left: 16mm;
    right: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 3mm;
  }
  .page-foot__left {
    font-size: 7.2pt;
    color: #94A3B8;
    margin-right: auto;
    letter-spacing: 0.03em;
  }
  .page-foot__num {
    font-size: 8.5pt;
    font-weight: 700;
    color: var(--muted);
    letter-spacing: 0.06em;
  }
  .page-foot__rule {
    width: 18mm;
    height: 0.5mm;
    background: var(--brand);
  }
  .page-foot--dark .page-foot__left { color: rgba(224,242,254,0.65); }
  .page-foot--dark .page-foot__num { color: #E0F2FE; }
  .page-foot--dark .page-foot__rule { background: var(--sky); }

  /* ===== P01: COVER (Hezhu architectural geometric minimalism + Midui Glacier theme) ===== */
  .page--cover {
    background: linear-gradient(135deg, #F8FBFE 0%, #EEF6FC 55%, #E6F2FA 100%);
    display: flex;
  }
  .cover-left {
    width: 44%;
    background: #0B1F33;
    color: #FFFFFF;
    padding: 18mm 16mm 16mm 18mm;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  .cover-left > * { position: relative; z-index: 2; }
  .cover-kicker {
    display: inline-block;
    font-size: 7.5pt;
    font-weight: 700;
    letter-spacing: 0.18em;
    color: var(--sky);
    border: 1px solid rgba(56,189,248,0.38);
    background: rgba(2,132,199,0.16);
    padding: 1.6mm 3.5mm;
    border-radius: 2px;
    margin-bottom: 6mm;
  }
  .cover-h1 {
    font-size: 31pt;
    font-weight: 800;
    line-height: 1.22;
    letter-spacing: 0.04em;
    margin-bottom: 4.5mm;
  }
  .cover-h1 span { color: var(--sky); }
  .cover-sub {
    font-size: 11.5pt;
    line-height: 1.65;
    color: #CBD5E1;
    font-weight: 400;
    margin-bottom: 7mm;
  }
  .cover-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 2.2mm;
  }
  .cover-pill {
    font-size: 7.8pt;
    color: #E0F2FE;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(186,230,253,0.2);
    padding: 1.5mm 3.2mm;
    border-radius: 999px;
  }
  .cover-meta {
    border-top: 1px solid rgba(186,230,253,0.2);
    padding-top: 4.5mm;
    font-size: 8pt;
    color: #94A3B8;
    line-height: 1.7;
  }
  .cover-meta strong { color: #FFFFFF; font-weight: 700; }

  .cover-right {
    width: 56%;
    position: relative;
    padding: 16mm 18mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .cover-logo-box svg {
    width: 68mm;
    height: auto;
    display: block;
  }
  .cover-tagline-cn {
    margin-top: 3mm;
    font-size: 10.5pt;
    font-weight: 700;
    letter-spacing: 0.24em;
    color: var(--brand-dark);
  }
  .cover-geo {
    position: absolute;
    right: 16mm;
    top: 14mm;
    width: 82mm;
    height: 175mm;
    pointer-events: none;
  }
  .cover-right-bottom {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    position: relative;
    z-index: 3;
  }
  .cover-stat-row {
    display: flex;
    gap: 5.5mm;
  }
  .cover-stat {
    border-left: 2.5px solid var(--brand);
    padding-left: 2.6mm;
  }
  .cover-stat__v {
    font-size: 14pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.1;
    white-space: nowrap;
  }
  .cover-stat__l {
    font-size: 7.2pt;
    color: var(--muted);
    margin-top: 1mm;
    white-space: nowrap;
  }
  .cover-url {
    font-size: 8.6pt;
    font-weight: 700;
    color: var(--brand-dark);
    letter-spacing: 0.03em;
    white-space: nowrap;
  }

  /* ===== DIVIDER PAGES (Hezhu 62/38 split with striped hollow number) ===== */
  .page--divider {
    display: flex;
  }
  .divider-photo {
    width: 64%;
    height: 100%;
    position: relative;
    overflow: hidden;
  }
  .divider-photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .divider-photo__overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, rgba(7,22,38,0.18) 0%, rgba(7,22,38,0.03) 75%, rgba(255,255,255,0.12) 100%);
  }
  .divider-side {
    width: 36%;
    height: 100%;
    background: #FFFFFF;
    padding: 12mm 14mm 12mm 14mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
  }
  .divider-top {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 2mm;
    margin-right: -14mm;
  }
  .divider-top__text {
    font-size: 8pt;
    font-weight: 800;
    color: var(--navy);
    letter-spacing: 0.06em;
  }
  .divider-top__stripes {
    display: inline-flex;
    gap: 0.8mm;
    height: 3.2mm;
    align-items: stretch;
  }
  .divider-top__stripes i {
    display: block;
    width: 0.65mm;
    height: 100%;
    background: #0284C7;
    font-style: normal;
  }
  .divider-top__bar {
    width: 14mm;
    height: 3.2mm;
    background: var(--brand-dark);
  }
  .divider-body {
    text-align: right;
    padding-right: 4mm;
  }
  .divider-num {
    font-size: 74pt;
    font-weight: 900;
    line-height: 0.95;
    letter-spacing: -0.02em;
    color: #E0F2FE;
    -webkit-text-stroke: 1.5px #0284C7;
    margin-bottom: 8mm;
  }
  .divider-title {
    font-size: 22pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.32;
    letter-spacing: 0.04em;
    margin-bottom: 3.5mm;
  }
  .divider-en {
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--brand);
    margin-bottom: 5mm;
  }
  .divider-accent {
    width: 16mm;
    height: 1mm;
    background: var(--brand);
    margin-left: auto;
  }
  .divider-foot {
    text-align: right;
    font-size: 7.8pt;
    color: #94A3B8;
    letter-spacing: 0.06em;
  }

  /* ===== P03: WHO WE ARE (Hezhu P03 top banner + bottom two-column) ===== */
  .hero-band {
    width: 100%;
    height: 112mm;
    position: relative;
    overflow: hidden;
  }
  .hero-band img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .hero-band__copy {
    position: absolute;
    left: 16mm;
    bottom: 9mm;
    color: #FFFFFF;
    background: #0B1F33;
    border-left: 3.5px solid #38BDF8;
    padding: 4.5mm 7mm;
    border-radius: 3px;
    z-index: 3;
  }
  .hero-band__copy h2 {
    font-size: 18pt;
    font-weight: 800;
    line-height: 1.38;
    letter-spacing: 0.03em;
  }
  .hero-band__line {
    width: 22mm;
    height: 0.7mm;
    background: var(--sky);
    margin-top: 3.5mm;
  }
  .profile-lower {
    padding: 10mm 16mm 14mm 16mm;
    display: grid;
    grid-template-columns: 0.88fr 1.12fr;
    gap: 14mm;
    align-items: start;
  }
  .profile-left h3 {
    font-size: 16.5pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.48;
    margin-bottom: 4.5mm;
  }
  .profile-left h3 span { color: var(--brand); }
  .profile-left__rule {
    width: 14mm;
    height: 1mm;
    background: var(--brand);
    margin-bottom: 5mm;
  }
  .profile-badges {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3mm;
  }
  .mini-badge {
    background: var(--ice);
    border: 1px solid var(--line);
    border-left: 3px solid var(--brand);
    padding: 2.8mm 3.5mm;
    border-radius: 2px;
  }
  .mini-badge__k { font-size: 11pt; font-weight: 800; color: var(--navy); }
  .mini-badge__v { font-size: 7.5pt; color: var(--muted); margin-top: 0.8mm; }
  .profile-right p {
    font-size: 8.9pt;
    line-height: 1.78;
    color: #334155;
    margin-bottom: 3.2mm;
    text-align: justify;
  }
  .profile-right p strong { color: var(--navy); }

  /* ===== P04: SCENARIOS (Hezhu P04 top-split + full-bleed bottom photo) ===== */
  .scenarios-top {
    padding: 20mm 16mm 8mm 16mm;
    display: grid;
    grid-template-columns: 0.82fr 1.18fr;
    gap: 10mm;
    align-items: center;
  }
  .accent-rule-line {
    display: flex;
    align-items: center;
    margin-bottom: 4.5mm;
  }
  .accent-rule-line__blue { width: 10mm; height: 0.9mm; background: var(--brand); }
  .accent-rule-line__gray { flex: 1; height: 0.3mm; background: #CBD5E1; max-width: 56mm; }
  .scenarios-title {
    font-size: 19pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.42;
    margin-bottom: 3mm;
  }
  .scenarios-title sup {
    color: var(--brand);
    font-size: 15pt;
    font-weight: 900;
  }
  .scenarios-sub {
    font-size: 9pt;
    color: var(--muted);
    line-height: 1.65;
  }
  .scenario-cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4.5mm;
  }
  .sc-card {
    border: 1px solid var(--line);
    background: #FFFFFF;
    border-radius: 3px;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(15,23,42,0.05);
  }
  .sc-card__body {
    padding: 3.5mm 3.8mm 3mm 3.8mm;
  }
  .sc-card__title {
    font-size: 10pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.3;
  }
  .sc-card__tag {
    font-size: 7.4pt;
    color: var(--brand-dark);
    font-weight: 600;
    margin-top: 1.2mm;
  }
  .sc-card__img {
    width: 100%;
    height: 25mm;
    object-fit: cover;
    display: block;
  }
  .scenarios-banner {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 111mm;
    overflow: hidden;
  }
  .scenarios-banner img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 45%;
    display: block;
  }
  .scenarios-banner__caption {
    position: absolute;
    left: 16mm;
    bottom: 13mm;
    background: #0B1F33;
    color: #FFFFFF;
    padding: 3.5mm 6mm;
    border-left: 3px solid var(--sky);
    border-radius: 2px;
  }
  .scenarios-banner__caption strong { font-size: 10.5pt; display: block; margin-bottom: 1mm; }
  .scenarios-banner__caption span { font-size: 8pt; color: #BAE6FD; }

  /* ===== P06: END-TO-END SUPPLY CHAIN SOLUTION ===== */
  .content-pad {
    padding: 20mm 16mm 14mm 16mm;
  }
  .sec-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 7mm;
    border-bottom: 1px solid var(--line);
    padding-bottom: 4mm;
  }
  .sec-head__kicker {
    font-size: 7.8pt;
    font-weight: 800;
    letter-spacing: 0.14em;
    color: var(--brand);
    text-transform: uppercase;
    margin-bottom: 1.5mm;
  }
  .sec-head__title {
    font-size: 18pt;
    font-weight: 800;
    color: var(--navy);
  }
  .sec-head__title span { color: var(--brand); }
  .sec-head__desc {
    max-width: 118mm;
    font-size: 8.4pt;
    color: var(--muted);
    line-height: 1.55;
    text-align: right;
  }
  .chain-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5mm;
    margin-bottom: 6mm;
  }
  .chain-step {
    background: var(--surface);
    border: 1px solid var(--line);
    border-top: 3px solid var(--brand);
    border-radius: 4px;
    padding: 4.8mm 5mm;
    position: relative;
  }
  .chain-step__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 2.5mm;
  }
  .chain-step__num {
    font-size: 16pt;
    font-weight: 900;
    color: var(--brand);
    line-height: 1;
  }
  .chain-step__en {
    font-size: 7pt;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #64748B;
    text-transform: uppercase;
  }
  .chain-step__title {
    font-size: 10.5pt;
    font-weight: 800;
    color: var(--navy);
    margin-bottom: 2mm;
  }
  .chain-step__body {
    font-size: 8.1pt;
    color: #334155;
    line-height: 1.62;
  }
  .chain-strip {
    background: linear-gradient(135deg, #071626 0%, #0B1F33 65%, #0E3A5D 100%);
    color: #FFFFFF;
    border-radius: 5px;
    padding: 5.5mm 7mm;
    display: grid;
    grid-template-columns: 1.15fr repeat(4, 1fr);
    gap: 5mm;
    align-items: center;
  }
  .chain-strip__lead strong {
    font-size: 11pt;
    color: var(--sky);
    display: block;
    margin-bottom: 1.2mm;
  }
  .chain-strip__lead span {
    font-size: 7.8pt;
    color: #CBD5E1;
    line-height: 1.45;
    display: block;
  }
  .chain-kpi {
    border-left: 1px solid rgba(186,230,253,0.22);
    padding-left: 4mm;
  }
  .chain-kpi__v {
    font-size: 13pt;
    font-weight: 800;
    color: #FFFFFF;
  }
  .chain-kpi__l {
    font-size: 7.4pt;
    color: #BAE6FD;
    margin-top: 1mm;
  }

  /* ===== P07: MULTI-FACTORY NETWORK IN CHINA ===== */
  .factory-layout {
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    gap: 9mm;
    align-items: stretch;
  }
  .factory-bases {
    display: flex;
    flex-direction: column;
    gap: 4mm;
  }
  .base-card {
    background: #FFFFFF;
    border: 1px solid var(--line);
    border-left: 4px solid var(--brand-dark);
    border-radius: 4px;
    padding: 4.2mm 5mm;
    box-shadow: 0 2px 8px rgba(15,23,42,0.04);
  }
  .base-card__head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.8mm;
  }
  .base-card__title {
    font-size: 10.5pt;
    font-weight: 800;
    color: var(--navy);
  }
  .base-card__tag {
    font-size: 7.2pt;
    font-weight: 700;
    color: var(--brand-dark);
    background: var(--brand-light);
    padding: 0.8mm 2.5mm;
    border-radius: 999px;
  }
  .base-card__desc {
    font-size: 8.1pt;
    color: #334155;
    line-height: 1.6;
  }
  .factory-right {
    display: flex;
    flex-direction: column;
    gap: 4.5mm;
  }
  .factory-photo-wrap {
    border-radius: 5px;
    overflow: hidden;
    height: 76mm;
    position: relative;
    border: 1px solid var(--line);
  }
  .factory-photo-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .factory-photo-tag {
    position: absolute;
    left: 4mm;
    bottom: 4mm;
    background: #0B1F33;
    color: #FFFFFF;
    font-size: 7.8pt;
    padding: 2mm 3.8mm;
    border-radius: 3px;
    border-left: 2.5px solid var(--sky);
  }
  .qc-pillars {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3.5mm;
    flex: 1;
  }
  .qc-box {
    background: var(--ice);
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 3.5mm 4mm;
  }
  .qc-box strong {
    font-size: 9pt;
    color: var(--navy);
    display: block;
    margin-bottom: 1.2mm;
  }
  .qc-box p {
    font-size: 7.6pt;
    color: #475569;
    line-height: 1.5;
  }

  /* ===== P09 & P10: PRODUCT PORTFOLIO ===== */
  .prod-grid-6 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4.5mm;
  }
  .prod-card {
    border: 1px solid var(--line);
    border-radius: 4px;
    background: #FFFFFF;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 2px 8px rgba(15,23,42,0.04);
  }
  .prod-card__media {
    height: 36mm;
    background: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2.5mm;
    position: relative;
    border-bottom: 1px solid var(--line);
  }
  .prod-card__media img {
    max-width: 92%;
    max-height: 31mm;
    object-fit: contain;
    display: block;
  }
  .prod-card__badge {
    position: absolute;
    top: 2.2mm;
    left: 2.5mm;
    font-size: 6.8pt;
    font-weight: 700;
    color: #FFFFFF;
    background: var(--navy);
    padding: 0.7mm 2.2mm;
    border-radius: 2px;
  }
  .prod-card__body {
    padding: 3.2mm 3.8mm 3.5mm 3.8mm;
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .prod-card__name {
    font-size: 9.5pt;
    font-weight: 800;
    color: var(--navy);
    margin-bottom: 1mm;
  }
  .prod-card__models {
    font-size: 7.5pt;
    font-weight: 700;
    color: var(--brand-dark);
    margin-bottom: 2mm;
  }
  .prod-card__list {
    list-style: none;
    font-size: 7.4pt;
    color: #334155;
    line-height: 1.52;
  }
  .prod-card__list li {
    padding-left: 3mm;
    position: relative;
  }
  .prod-card__list li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 1.9mm;
    width: 1.3mm;
    height: 1.3mm;
    border-radius: 50%;
    background: var(--brand);
  }
  .compliance-note {
    margin-top: 4mm;
    background: var(--surface);
    border: 1px solid var(--line);
    border-left: 3px solid var(--brand);
    padding: 2.4mm 4mm;
    font-size: 7.4pt;
    color: #475569;
    line-height: 1.45;
  }

  /* ===== P12 & P13: OVERSEAS CASES ===== */
  .cases-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5.5mm;
  }
  .case-card {
    border: 1px solid var(--line);
    border-radius: 5px;
    overflow: hidden;
    background: #FFFFFF;
    display: flex;
    flex-direction: column;
    box-shadow: 0 3px 12px rgba(15,23,42,0.05);
  }
  .case-card__imgbox {
    height: 74mm;
    position: relative;
    overflow: hidden;
    background: #0F172A;
  }
  .case-card__imgbox img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .case-card__loc {
    position: absolute;
    top: 3.5mm;
    left: 3.5mm;
    background: #0B1F33;
    color: #FFFFFF;
    font-size: 8pt;
    font-weight: 700;
    padding: 1.2mm 3mm;
    border-radius: 2px;
    border-left: 2.5px solid var(--sky);
  }
  .case-card__date {
    position: absolute;
    top: 3.5mm;
    right: 3.5mm;
    background: #FFFFFF;
    color: var(--navy);
    font-size: 7.4pt;
    font-weight: 700;
    padding: 1mm 2.5mm;
    border-radius: 2px;
  }
  .case-card__body {
    padding: 4.5mm 5mm;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .case-card__title {
    font-size: 10.5pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.35;
    margin-bottom: 2.5mm;
  }
  .case-meta-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.9pt;
    margin-bottom: 2.5mm;
  }
  .case-meta-table td {
    padding: 1.4mm 0;
    border-bottom: 1px dashed #E2E8F0;
    vertical-align: top;
  }
  .case-meta-table td:first-child {
    width: 21mm;
    color: var(--brand-dark);
    font-weight: 700;
  }
  .case-meta-table td:last-child {
    color: #334155;
    line-height: 1.45;
  }
  .case-card__highlight {
    font-size: 7.6pt;
    color: var(--muted);
    background: var(--ice);
    padding: 2mm 3mm;
    border-radius: 3px;
    line-height: 1.45;
  }

  /* P13: 2 Cases + Hezhu-inspired Core Advantage Strip */
  .cases-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6mm;
    margin-bottom: 6mm;
  }
  .case-wide {
    border: 1px solid var(--line);
    border-radius: 5px;
    overflow: hidden;
    background: #FFFFFF;
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    height: 82mm;
    box-shadow: 0 3px 12px rgba(15,23,42,0.05);
  }
  .case-wide__img {
    position: relative;
    overflow: hidden;
    background: #0F172A;
  }
  .case-wide__img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .case-wide__body {
    padding: 4.5mm 5mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .hezhu-circles {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 5.5mm 7mm;
    display: grid;
    grid-template-columns: 0.95fr repeat(3, 1fr);
    gap: 6mm;
    align-items: center;
  }
  .hezhu-circles__lead h3 {
    font-size: 13.5pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.38;
    margin-bottom: 2mm;
  }
  .hezhu-circles__lead h3 span { color: var(--brand); }
  .hezhu-circles__lead p {
    font-size: 7.9pt;
    color: var(--muted);
    line-height: 1.55;
  }
  .circle-item {
    display: flex;
    align-items: center;
    gap: 3.5mm;
  }
  .circle-badge {
    width: 24mm;
    height: 24mm;
    border-radius: 50%;
    border: 1.5px solid var(--brand);
    background: #FFFFFF;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    text-align: center;
    box-shadow: 0 2px 8px rgba(2,132,199,0.08);
  }
  .circle-badge strong {
    font-size: 9.2pt;
    font-weight: 800;
    color: var(--navy);
  }
  .circle-badge span {
    font-size: 6.5pt;
    color: var(--brand);
    font-weight: 700;
    margin-top: 0.6mm;
  }
  .circle-text {
    font-size: 7.7pt;
    color: #334155;
    line-height: 1.55;
  }

  /* ===== P14: BACK COVER (Hezhu closing vision + Midui Glacier Navy) ===== */
  .page--back {
    background: #0B1F33;
    color: #FFFFFF;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 18mm 20mm 16mm 20mm;
    position: relative;
  }
  .page--back > * { position: relative; z-index: 2; }
  .back-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .back-top svg { width: 62mm; height: auto; }
  .back-top__tag {
    font-size: 8.5pt;
    letter-spacing: 0.16em;
    color: #BAE6FD;
    font-weight: 700;
  }
  .back-center {
    text-align: center;
    padding: 8mm 0;
  }
  .back-vision-cn {
    font-size: 30pt;
    font-weight: 800;
    letter-spacing: 0.16em;
    color: #FFFFFF;
    margin-bottom: 3.5mm;
  }
  .back-vision-en {
    font-size: 11.5pt;
    font-weight: 600;
    letter-spacing: 0.18em;
    color: var(--sky);
    text-transform: uppercase;
    margin-bottom: 6mm;
  }
  .back-vision-sub {
    font-size: 10pt;
    color: #CBD5E1;
    max-width: 195mm;
    margin: 0 auto;
    line-height: 1.75;
  }
  .back-bottom {
    border-top: 1px solid rgba(186,230,253,0.22);
    padding-top: 7mm;
    display: grid;
    grid-template-columns: 1.18fr 1.32fr 0.45fr;
    gap: 7mm;
    align-items: center;
  }
  .back-company h4 {
    font-size: 12pt;
    font-weight: 800;
    color: #FFFFFF;
    margin-bottom: 1.5mm;
  }
  .back-company .en-name {
    font-size: 8.5pt;
    color: var(--sky);
    font-weight: 600;
    margin-bottom: 3mm;
  }
  .back-company p {
    font-size: 8.3pt;
    color: #CBD5E1;
    line-height: 1.7;
  }
  .back-contacts {
    font-size: 8.3pt;
    color: #E2E8F0;
    line-height: 1.85;
  }
  .back-contacts strong { color: var(--sky); }
  .back-qr {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2mm;
  }
  .back-qr__box {
    background: #FFFFFF;
    padding: 2.2mm;
    border-radius: 4px;
    width: 28mm;
    height: 28mm;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .back-qr__box img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .back-qr span {
    font-size: 7.4pt;
    color: #BAE6FD;
  }
</style>
</head>
<body>

<!-- ==================== P01: COVER ==================== -->
<section class="page page--cover">
  <div class="cover-left">
    <div>
      <div class="cover-kicker">COMPANY PROFILE · 2026 EDITION</div>
      <h1 class="cover-h1">米堆能源<br/><span>企业介绍</span></h1>
      <p class="cover-sub">储能产品全链条供应链服务商 &amp; 联合智造伙伴<br/>扎根中国制造集群，赋能全球工商业、户用与特种储能交付</p>
      <div class="cover-pills">
        <span class="cover-pill">全链条供应链解决方案</span>
        <span class="cover-pill">中国多基地联合智造</span>
        <span class="cover-pill">OEM / ODM 深度定制</span>
        <span class="cover-pill">全球合规交付</span>
      </div>
    </div>
    <div class="cover-meta">
      <strong>Midui Energy Technology Co., Ltd.</strong><br/>
      中国 · 天津经济技术开发区（TEDA）洞庭路 76 号建设大厦 725 室<br/>
      官网：www.midui-energy.com · 邮箱：adam@midui-energy.com
    </div>
  </div>

  <div class="cover-right">
    <div class="cover-logo-box">
      ${logoDarkSvg}
      <div class="cover-tagline-cn">聚能致远 · 智造共赢</div>
    </div>

    <!-- Hezhu-inspired vertical overlapping architectural bars in Midui Glacier palette -->
    <svg class="cover-geo" viewBox="0 0 240 500" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0284C7"/>
          <stop offset="100%" stop-color="#0369A1"/>
        </linearGradient>
        <linearGradient id="gNavy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0B1F33"/>
          <stop offset="100%" stop-color="#071626"/>
        </linearGradient>
        <linearGradient id="gIce" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#CBD5E1"/>
        </linearGradient>
      </defs>
      <polygon points="155,0 198,0 198,250 155,282" fill="#94A3B8" opacity="0.22"/>
      <polygon points="122,40 165,12 165,305 122,336" fill="#64748B" opacity="0.26"/>
      <polygon points="94,95 148,58 148,265 94,304" fill="url(#gBlue)"/>
      <polygon points="62,195 112,160 112,395 62,430" fill="url(#gIce)"/>
      <polygon points="112,265 138,247 138,378 112,396" fill="url(#gNavy)"/>
      <polygon points="84,385 118,362 118,448 84,472" fill="#0284C7" opacity="0.88"/>
      <polygon points="175,35 212,10 212,210 175,235" fill="#38BDF8" opacity="0.32"/>
    </svg>

    <div class="cover-right-bottom">
      <div class="cover-stat-row">
        <div class="cover-stat">
          <div class="cover-stat__v">25 条</div>
          <div class="cover-stat__l">全场景产品线覆盖</div>
        </div>
        <div class="cover-stat">
          <div class="cover-stat__v">多基地</div>
          <div class="cover-stat__l">中国联合智造集群</div>
        </div>
        <div class="cover-stat">
          <div class="cover-stat__v">6 大洲</div>
          <div class="cover-stat__l">全球目标市场服务</div>
        </div>
      </div>
      <div class="cover-url">www.midui-energy.com</div>
    </div>
  </div>
</section>

<!-- ==================== P02: DIVIDER 01 ==================== -->
${dividerPage("01", "米堆能源", "企业简介", "Company Profile", imgUrl("public/images/banners/midui-glacier-solar-storage.jpg"), "center")}

<!-- ==================== P03: WHO WE ARE ==================== -->
<section class="page">
  ${headerBar(true)}
  <div class="hero-band">
    <img src="${imgUrl("public/images/banners/midui-glacier-cta.jpg")}" alt="MIDUI ENERGY Vision" />
    <div class="hero-band__copy">
      <h2>善用清洁能源、构筑零碳未来<br/>米堆致力于让全球用户享有安全高效的智慧储能</h2>
    </div>
  </div>

  <div class="profile-lower">
    <div class="profile-left">
      <h3>米堆能源<br/><span>储能全链条供应链服务商</span><br/>与联合智造伙伴</h3>
      <div class="profile-left__rule"></div>
      <div class="profile-badges">
        <div class="mini-badge">
          <div class="mini-badge__k">天津泰达 TEDA</div>
          <div class="mini-badge__v">供应链统筹与全球工程中枢</div>
        </div>
        <div class="mini-badge">
          <div class="mini-badge__k">多基地协同</div>
          <div class="mini-badge__v">中国核心锂电产业带联合工厂</div>
        </div>
        <div class="mini-badge">
          <div class="mini-badge__k">25 大产品线</div>
          <div class="mini-badge__v">覆盖 12V 至 832V 全电压平台</div>
        </div>
        <div class="mini-badge">
          <div class="mini-badge__k">一站式交付</div>
          <div class="mini-badge__v">选型 · 智造 · 品控 · 出口单证</div>
        </div>
      </div>
    </div>

    <div class="profile-right">
      <p><strong>米堆能源科技有限公司（Midui Energy Technology Co., Ltd.，品牌名 MIDUI ENERGY）</strong>总部位于中国天津经济技术开发区（TEDA），是一家专注于新能源储能领域的<strong>全链条供应链服务商与联合智造伙伴</strong>。</p>
      <p>我们始终秉持<strong>合作共赢、务实精进</strong>的发展理念，深度扎根中国成熟的锂电与电力电子产业集群，面向全球光伏分销商、系统集成商、EPC 工程商及 OEM/ODM 品牌伙伴，提供从场景选型、联合工程评审、多基地协同智造、型式检验到国际出口单证与履约交付的全过程服务。</p>
      <p>依托在中国多地布局的<strong>战略联合智造工厂体系</strong>，米堆能源打通了电芯分级配组、BMS 协议适配、结构定制、整机老化测试与海空运危险品合规包装等关键环节，能够针对不同国家电网标准、气候工况与项目规模，灵活匹配最具经济性与可靠性的储能解决方案。</p>
      <p>面向“双碳”时代的新能源浪潮，米堆能源持续深化<strong>户用光储、工商业液冷微网、12V/24V 移动电源及深海/超级电容特种储能</strong>四大业务版图，助力合作伙伴稳健开拓全球绿能市场。</p>
    </div>
  </div>
  ${footerNum("03/04")}
</section>

<!-- ==================== P04: SCENARIOS ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="scenarios-top">
    <div>
      <div class="accent-rule-line">
        <span class="accent-rule-line__blue"></span>
        <span class="accent-rule-line__gray"></span>
      </div>
      <div class="scenarios-title">米堆能源以系统化供应链<br/>不断拓展 储能<sup>+</sup> 应用场景</div>
      <p class="scenarios-sub">围绕工业厂区、商业楼宇、现代家庭与极端特种工况，提供安全、可靠、可扩展的全场景储能产品与工程配套。</p>
    </div>

    <div class="scenario-cards">
      <div class="sc-card">
        <div class="sc-card__body">
          <div class="sc-card__title">工商业光储微网</div>
          <div class="sc-card__tag">峰谷套利 · 备电 · 需量管理</div>
        </div>
        <img class="sc-card__img" src="${imgUrl("public/images/cases/case-commercial-storage.jpg")}" alt="C&I Storage" />
      </div>
      <div class="sc-card">
        <div class="sc-card__body">
          <div class="sc-card__title">户用智慧光储</div>
          <div class="sc-card__tag">低压/高压 · 零碳独立能源</div>
        </div>
        <img class="sc-card__img" src="${imgUrl("public/images/hero/hero-home-ess.jpg")}" alt="Home ESS" />
      </div>
      <div class="sc-card">
        <div class="sc-card__body">
          <div class="sc-card__title">深潜与特种电源</div>
          <div class="sc-card__tag">海洋深潜 · 超容 · 极寒电芯</div>
        </div>
        <img class="sc-card__img" src="${imgUrl("public/images/cases/case-subsea-exploration.jpg")}" alt="Subsea Power" />
      </div>
    </div>
  </div>

  <div class="scenarios-banner">
    <img src="${imgUrl("public/images/banners/midui-alpine-home.jpg")}" alt="Alpine Energy Storage" />
    <div class="scenarios-banner__caption">
      <strong>Glacier-Grade 冰川级可靠标准 · 应对多元严苛气候工况</strong>
      <span>从高寒低温、沿海高湿到工业高负载电网环境，以严苛选型与联合智造保障系统长期稳健运行</span>
    </div>
  </div>
  ${footerNum("05/06", true)}
</section>

<!-- ==================== P05: DIVIDER 02 ==================== -->
${dividerPage("02", "全链条供应链", "与联合智造", "Supply Chain & Joint Manufacturing", imgUrl("public/images/factory/factory-04-battery-module-fpc-assembly.jpg"), "center")}

<!-- ==================== P06: END-TO-END SUPPLY CHAIN SOLUTION ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">END-TO-END SUPPLY CHAIN SOLUTION</div>
        <h2 class="sec-head__title">全链条<span>供应链式</span>储能解决方案</h2>
      </div>
      <p class="sec-head__desc">打通从需求诊断、方案设计、联合智造、出厂验证到国际合规出口的每一个环节，让客户像管理单一团队一样掌控全链路交付。</p>
    </div>

    <div class="chain-grid">
      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">01</span>
          <span class="chain-step__en">Needs &amp; Sizing</span>
        </div>
        <div class="chain-step__title">一址一案 · 场景洞察与选型</div>
        <p class="chain-step__body">结合目标市场电网制式、负荷曲线、光伏配比、环境温湿度及安装空间，精准匹配低压、高压、风冷/液冷一体柜或特种储能配置，从设计源头规避后期兼容隐患。</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">02</span>
          <span class="chain-step__en">Joint Engineering</span>
        </div>
        <div class="chain-step__title">联合工程评审与 OEM / ODM</div>
        <p class="chain-step__body">与联合工厂研发团队同步评审电压窗口、BMS 通讯协议（CAN / RS485）、外壳结构、温控散热与品牌视觉定制方案，在量产前冻结清晰可追溯的技术规格书。</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">03</span>
          <span class="chain-step__en">Multi-Base Production</span>
        </div>
        <div class="chain-step__title">中国多基地协同排产智造</div>
        <p class="chain-step__body">依据产品形态、交期要求与目标出货港，将订单精准调度至对应的专业联合智造基地，涵盖电芯分容配组、自动化模组激光焊接、PACK 集成与整柜装配。</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">04</span>
          <span class="chain-step__en">Quality Assurance</span>
        </div>
        <div class="chain-step__title">层层质检 · 全流程出厂验证</div>
        <p class="chain-step__body">执行电芯入厂来料复核、BMS 保护逻辑校验、整机充放电老化、绝缘耐压与防护等级抽检等关键节点把控，支持第三方验货与出厂测试记录留档追溯。</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">05</span>
          <span class="chain-step__en">Export Compliance</span>
        </div>
        <div class="chain-step__title">国际认证对接与危品出口统筹</div>
        <p class="chain-step__body">按具体供货型号与目的国要求，协助核验并配套 UN38.3 试验概要、MSDS、海空运鉴定、危包证及 CE / IEC 62619 等适用合规文件，确保九类危险品顺畅清关。</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">06</span>
          <span class="chain-step__en">Global Fulfillment</span>
        </div>
        <div class="chain-step__title">项目管家 · 履约交付与技术响应</div>
        <p class="chain-step__body">专属团队全程跟踪排产进度、港口订舱与发运节点；交付后持续提供逆变器/PCS 联调指导、接线规范与运维支持，降低渠道伙伴的综合交付与售后成本。</p>
      </div>
    </div>

    <div class="chain-strip">
      <div class="chain-strip__lead">
        <strong>为什么选择供应链协同模式？</strong>
        <span>相比单一工厂，米堆以独立工程视角整合多条专业产线，为您平衡性能、交期、合规与长期供货韧性。</span>
      </div>
      <div class="chain-kpi">
        <div class="chain-kpi__v">1 套标准</div>
        <div class="chain-kpi__l">统一 MD- 规格与品控验收</div>
      </div>
      <div class="chain-kpi">
        <div class="chain-kpi__v">多厂备份</div>
        <div class="chain-kpi__l">主力+替补产能弹性保障</div>
      </div>
      <div class="chain-kpi">
        <div class="chain-kpi__v">就近出运</div>
        <div class="chain-kpi__l">联动北方与华南主力海港</div>
      </div>
      <div class="chain-kpi">
        <div class="chain-kpi__v">全周期</div>
        <div class="chain-kpi__l">从样机评估到批量复购</div>
      </div>
    </div>
  </div>
  ${footerNum("07/08")}
</section>

<!-- ==================== P07: CHINA MULTI-FACTORY NETWORK ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">CHINA JOINT SMART MANUFACTURING NETWORK</div>
        <h2 class="sec-head__title">扎根中国锂电产业带 · <span>多家联合智造基地</span></h2>
      </div>
      <p class="sec-head__desc">按“专业产线干专业事”的制造逻辑，在中国核心新能源集群布局多家深度合作联合工厂，实现全电压平台柔性排产。</p>
    </div>

    <div class="factory-layout">
      <div class="factory-bases">
        <div class="base-card">
          <div class="base-card__head">
            <span class="base-card__title">环渤海 / 山东 · 全系列储能联合智造集群</span>
            <span class="base-card__tag">主力产能 · 青岛/天津港出运</span>
          </div>
          <p class="base-card__desc">聚焦 48V/51.2V 户用机架与堆叠储能、高压簇式系统、105–261 kWh 工商业风冷/液冷一体柜、12V 锂代铅及便携电源的自动化规模生产，配备自动分选、激光焊接与整柜联调产线。</p>
        </div>

        <div class="base-card">
          <div class="base-card__head">
            <span class="base-card__title">华南 / 珠三角 · 户外高防护与工商业协同基地</span>
            <span class="base-card__tag">专项智造 · 深圳/广州港出运</span>
          </div>
          <p class="base-card__desc">依托珠三角电力电子与钣金结构供应链优势，专攻 IP65 户外壁挂防腐电池、高倍率滚轮储能、25.6V 户外系统及 261 kWh 级液冷工商业柜替补产能，快速响应海外多品种定制需求。</p>
        </div>

        <div class="base-card">
          <div class="base-card__head">
            <span class="base-card__title">特种与核心器件 · 联合研发与定向智造网络</span>
            <span class="base-card__tag">定制工程 · 严苛工况验证</span>
          </div>
          <p class="base-card__desc">协同深海耐压封装、超级电容模组及高能量密度软包/方形电芯专业产线，支撑水下装备电源（MD-SUB）、48V 脉冲超容（MD-SC48165）及极寒无人机电芯（MD-UAV35.5）的小批试制与批量交付。</p>
        </div>

        <div class="base-card" style="border-left-color: var(--brand); background: var(--ice);">
          <div class="base-card__head">
            <span class="base-card__title">天津泰达（TEDA）· 供应链统筹与技术服务中心</span>
            <span class="base-card__tag">总部中枢 · 统一对接窗口</span>
          </div>
          <p class="base-card__desc">承担客户需求拆解、型号架构规划、工厂排产调度、节点质检复核、外贸合规单证统筹与海外技术支持，为客户屏蔽跨厂沟通复杂度，实现“一个窗口对接中国优质产能”。</p>
        </div>
      </div>

      <div class="factory-right">
        <div class="factory-photo-wrap">
          <img src="${imgUrl("public/images/factory/factory-07-dual-robot-module-line.jpg")}" alt="Joint Manufacturing Robotic Line" />
          <div class="factory-photo-tag">联合智造产线 · 自动化机械臂模组叠装与 OCV 分选实景</div>
        </div>
        <div class="qc-pillars">
          <div class="qc-box">
            <strong>电芯级溯源管理</strong>
            <p>坚持 A 品电芯入厂检测与一致性配组，确保模组内阻、压差与循环表现可控可查。</p>
          </div>
          <div class="qc-box">
            <strong>双线产能安全冗余</strong>
            <p>核心品类均配置主力与替补联合产线，旺季保交付，淡季支持灵活拼柜与小批试单。</p>
          </div>
          <div class="qc-box">
            <strong>标准化的节点验收</strong>
            <p>每笔订单在技术规格书中明确生产范围、检验项目与出厂记录，过程透明可视化。</p>
          </div>
          <div class="qc-box">
            <strong>面向 OEM 的白标能力</strong>
            <p>支持品牌丝印、机身配色、包装与英文技术文档协同定制，助力客户打造自有品牌。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  ${footerNum("09/10")}
</section>

<!-- ==================== P08: DIVIDER 03 ==================== -->
${dividerPage("03", "全场景储能", "产品矩阵", "Product Portfolio", imgUrl("public/images/banners/banner-sustainability.jpg"), "center")}

<!-- ==================== P09: PRODUCTS PART 1 (RESIDENTIAL, 12V/24V, PORTABLE) ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">PRODUCT PORTFOLIO · PART 01</div>
        <h2 class="sec-head__title">户用低压储能、<span>12V/24V</span> 与便携电源</h2>
      </div>
      <p class="sec-head__desc">全系采用统一 MD- 标准化编号与 LiFePO₄ 磷酸铁锂电芯，覆盖室内机架、触屏移动、IP65 户外壁挂及多级堆叠形态。</p>
    </div>

    <div class="prod-grid-6">
      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">48V / 51.2V 机架</span>
          <img src="${imgUrl("public/images/products/md-r51-lv-rack.png")}" alt="MD-R51" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">低压机架式储能系列</div>
          <div class="prod-card__models">MD-R51100 / MD-R51200 / MD-R48100</div>
          <ul class="prod-card__list">
            <li>容量覆盖 4.8 / 5.12 / 10.24 kWh，模块化并行扩展</li>
            <li>CAN / RS485 / RS232 通信接口，适配主流混网逆变器</li>
            <li>循环参考 ≥6,000 次（按具体型号条件核定）</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">IP65 户外壁挂</span>
          <img src="${imgUrl("public/images/products/md-wb-ip65-wall.png")}" alt="MD-WB" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">户外高防护壁挂 / 落地系列</div>
          <div class="prod-card__models">MD-WB05 / MD-WB10 / MD-WB16</div>
          <ul class="prod-card__list">
            <li>51.2 Vdc · 5.12 / 10.24 / 16.08 kWh（100–314 Ah）</li>
            <li>IP65 防护等级、SPCC 钢壳、C4 防腐与可选低温加热</li>
            <li>最大持续放电 100 / 120 / 200 A，适应户外严苛气候</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">室内触屏 / 滚轮</span>
          <img src="${imgUrl("public/images/products/md-lw-touch.png")}" alt="MD-LW" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">触屏移动式与滚轮户储系列</div>
          <div class="prod-card__models">MD-LW05 / LW12 / LW16 / MD-F16R</div>
          <ul class="prod-card__list">
            <li>51.2 Vdc · 5.12 / 11.78 / 16.08 kWh 大容量单机</li>
            <li>4.3 英寸彩色触屏实时监测，室内极简工业美学设计</li>
            <li>MD-F16R 配备重型脚轮，支持 200 A（10.24 kW）充放</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">模块化堆叠</span>
          <img src="${imgUrl("public/images/products/md-ls-p-stack.png")}" alt="MD-LS Pro" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">低压堆叠储能（经济款 / Pro）</div>
          <div class="prod-card__models">MD-LS10E–30E / MD-LS10P–30P</div>
          <ul class="prod-card__list">
            <li>积木式免繁杂接线安装，单塔覆盖 10.24–30.72 kWh</li>
            <li>Pro 款集成 4.3 英寸触屏、1 A 主动均衡与可选消防模块</li>
            <li>另配三相光储一体机 MD-AIO-6K16（6 kW AC / 16 kWh）</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">12V / 24V 锂代铅</span>
          <img src="${imgUrl("public/images/products/md-d12-deep-cycle.png")}" alt="MD-D12" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">12.8V / 25.6V 深循环替换电池</div>
          <div class="prod-card__models">MD-D12（8–300 Ah）/ MD-D24（100–280 Ah）</div>
          <ul class="prod-card__list">
            <li>面向房车、游艇、离网电站与特种车队锂代铅升级</li>
            <li>支持蓝牙监测与快充，MD-D24 具备 IP65 防护结构</li>
            <li>另提供 25.6V 触屏款 MD-LW24-100（2.56 kWh）</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">移动应急备电</span>
          <img src="${imgUrl("public/images/products/md-p-wheeled.png")}" alt="MD-P" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">便携与拉杆式太阳能电源</div>
          <div class="prod-card__models">MD-P600 / P1200 / P3000 / P5000</div>
          <ul class="prod-card__list">
            <li>纯正弦波 220 V / 50 Hz 输出，内置高效 MPPT 光伏输入</li>
            <li>手提款 384–1,152 Wh；拉杆款 P3000 达 2,500 W AC</li>
            <li>旗舰 P5000 达 5,120 Wh 级容量、3,500 W 持续交流输出</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="compliance-note">
      <strong>工程与合规说明：</strong> 以上产品均配套英文 A4 规格书。涉及 CE、IEC 62619、UL 1973、UL 9540A、UN38.3、RoHS、MSDS 等国际标准文件及具体逆变器 BMS 通讯协议，均按实际供货型号、固件版本与目的市场逐项核验提供。
    </div>
  </div>
  ${footerNum("11/12")}
</section>

<!-- ==================== P10: PRODUCTS PART 2 (HV, C&I LIQUID-COOLED, SPECIALTY) ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">PRODUCT PORTFOLIO · PART 02</div>
        <h2 class="sec-head__title">高压储能、<span>工商业液冷</span>与特种核心产品</h2>
      </div>
      <p class="sec-head__desc">从 15 kWh 高压户用塔式系统到 261 kWh 户外液冷光储一体柜，并延伸至深海耐压电池、脉冲超级电容与极寒电芯。</p>
    </div>

    <div class="prod-grid-6">
      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">高压户用 / 小工商</span>
          <img src="${imgUrl("public/images/products/md-hs-hv-stack.png")}" alt="MD-HS" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">高压堆叠与机柜簇系列</div>
          <div class="prod-card__models">MD-HS15–50 / MD-HR30–50</div>
          <ul class="prod-card__list">
            <li>电压平台 153.6–512.0 V，能量覆盖 15.36–51.20 kWh</li>
            <li>MD-HR 机柜簇 IP54 防护，100 A 直流功率达 51.2 kW</li>
            <li>支持 CAN / RS485 通信，6,000 次级长循环设计</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">户外风冷 C&amp;I</span>
          <img src="${imgUrl("public/images/products/md-ca-air-ci.png")}" alt="MD-CA" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">户外风冷光储一体柜</div>
          <div class="prod-card__models">MD-CA50-105 / MD-CA75-161</div>
          <ul class="prod-card__list">
            <li>50 kW AC / 105.47 kWh 与 75 kW AC / 160.77 kWh 两档</li>
            <li>IP54 户外一体化机柜，强制风冷，512 V 直流平台</li>
            <li>适用于中小型工厂、商业综合体、农场削峰填谷与备电</li>
          </ul>
        </div>
      </div>

      <div class="prod-card" style="border-color: var(--brand); box-shadow: 0 4px 14px rgba(2,132,199,0.12);">
        <div class="prod-card__media" style="background: #FFFFFF; border-bottom-color: #BAE6FD;">
          <span class="prod-card__badge" style="background: var(--brand-dark);">旗舰 · 液冷 C&amp;I</span>
          <img src="${imgUrl("public/images/products/md-cl-liquid-ci.png")}" alt="MD-CL" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">户外液冷工商业储能一体柜</div>
          <div class="prod-card__models">MD-CL100-215 / MD-CL125-261</div>
          <ul class="prod-card__list">
            <li>100 kW / 215.04 kWh 与 125 kW / 261.25 kWh 液冷旗舰</li>
            <li>精准液冷均温，IP54 户外防护，支持多柜并机至 MWh 级</li>
            <li>314 Ah 平台循环参考达 8,000 次（按订单条件核定）</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">海洋深潜专项</span>
          <img src="${imgUrl("public/images/products/subsea-md-sub1493.png")}" alt="MD-SUB" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">海洋深潜特种电池系统</div>
          <div class="prod-card__models">MD-SUB1493 / SUB5740 / SUB295</div>
          <ul class="prod-card__list">
            <li>面向 AUV / ROV / 水下仪器与海工推进装备定向供给</li>
            <li>涵盖 1.35 kWh 耐压壳、2.32 kWh 随形包及 55.37 kWh 舱体包</li>
            <li>按项目逐一核定水深耐压边界、水密接插件与工况测试</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">高功率脉冲</span>
          <img src="${imgUrl("public/images/products/supercap-48v-165f.png")}" alt="MD-SC48165" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">48V 165F 超级电容模组</div>
          <div class="prod-card__models">MD-SC48165（EDLC 模组）</div>
          <ul class="prod-card__list">
            <li>48 V DC · 165 F，IP65 防护等级，1 秒峰值电流达 1,990 A</li>
            <li>毫秒级功率响应，适配混合储能调频、港口机械与微网稳压</li>
            <li>支持按脉冲工况与 DC-DC 接口进行系统集成评审</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">核心电芯供给</span>
          <img src="${imgUrl("public/images/products/cell-314ah-md-lfp314.png")}" alt="Core Cells" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">储能方形电芯与极寒无人机电芯</div>
          <div class="prod-card__models">MD-LFP100 / MD-LFP314 / MD-UAV35.5</div>
          <ul class="prod-card__list">
            <li>MD-LFP314（3.2V 314Ah）与高倍率 MD-LFP100（100Ah）</li>
            <li>MD-UAV35.5 软包电芯：3.57V 35.5Ah，≥320 Wh/kg 级</li>
            <li>UAV 电芯具备 −40°C 低温放电规格（按电芯测试条件核定）</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="compliance-note">
      <strong>定制与联调支持：</strong> 针对工商业并机项目、微网柴发耦合系统及特种装备电源，米堆工程团队可联合对应智造基地提供系统拓扑初选、BMS 协议核对与样机测试方案，确保项目高效落地。
    </div>
  </div>
  ${footerNum("13/14")}
</section>

<!-- ==================== P11: DIVIDER 04 ==================== -->
${dividerPage("04", "全球典型", "工程案例", "Global Project Cases", imgUrl("public/images/hero/hero-1.jpg"), "center")}

<!-- ==================== P12: OVERSEAS CASES PART 1 (3 CASES) ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">GLOBAL DEPLOYMENT CASES · PART 01</div>
        <h2 class="sec-head__title">海外液冷储能<span>典型工程案例</span>（欧洲 / 南亚 / 东欧）</h2>
      </div>
      <p class="sec-head__desc">依托成熟联合智造体系，液冷储能产品已稳定应用于欧洲工业园区、南亚光储柴微网及东欧社区楼宇等多元海外场景。</p>
    </div>

    <div class="cases-grid-3">
      <!-- Case 1: Bulgaria -->
      <div class="case-card">
        <div class="case-card__imgbox">
          <img src="${caseUrl("case_01_bulgaria.jpg")}" alt="Bulgaria 4.3MWh" />
          <span class="case-card__loc">欧洲 · 保加利亚</span>
          <span class="case-card__date">2025.07</span>
        </div>
        <div class="case-card__body">
          <div>
            <div class="case-card__title">4.3 MWh 工业园区峰谷套利与备电项目</div>
            <table class="case-meta-table">
              <tr><td>项目规模</td><td>4.3 MWh（18 台 241 kWh 户外液冷储能柜并机）</td></tr>
              <tr><td>接入方式</td><td>400 V 低压并网接入</td></tr>
              <tr><td>应用场景</td><td>工业厂区峰谷电价套利 + 关键产线应急备用电源</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">多柜标准化矩阵部署，灵活匹配欧盟工业园区峰谷价差收益模型，兼顾高可靠备电保障。</div>
        </div>
      </div>

      <!-- Case 2: Bangladesh -->
      <div class="case-card">
        <div class="case-card__imgbox">
          <img src="${caseUrl("case_02_bangladesh.jpg")}" alt="Bangladesh 1MW/2MWh" />
          <span class="case-card__loc">南亚 · 孟加拉</span>
          <span class="case-card__date">2023.11</span>
        </div>
        <div class="case-card__body">
          <div>
            <div class="case-card__title">1 MW / 2 MWh 工厂光储柴微网项目</div>
            <table class="case-meta-table">
              <tr><td>项目规模</td><td>1 MW / 2 MWh 集装箱式液冷储能系统（1 套）</td></tr>
              <tr><td>接入方式</td><td>400 V 接入，耦合屋顶光伏与柴油发电机组</td></tr>
              <tr><td>应用场景</td><td>制造工厂备用电源、减少柴发油耗与平滑供电波动</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">针对电网薄弱工业区打造“光+储+柴”协同微网，显著降低柴油发电成本并保障产线连续运转。</div>
        </div>
      </div>

      <!-- Case 3: Belarus -->
      <div class="case-card">
        <div class="case-card__imgbox">
          <img src="${caseUrl("case_03_belarus.jpg")}" alt="Belarus 200kW/744kWh" />
          <span class="case-card__loc">东欧 · 白俄罗斯</span>
          <span class="case-card__date">2023.11</span>
        </div>
        <div class="case-card__body">
          <div>
            <div class="case-card__title">200 kW / 744 kWh 住宅社区光储供电项目</div>
            <table class="case-meta-table">
              <tr><td>项目规模</td><td>200 kW / 744 kWh 户外液冷储能系统</td></tr>
              <tr><td>接入方式</td><td>400 V 低压接入，配套 150 kW 分布式光伏</td></tr>
              <tr><td>应用场景</td><td>居民建筑大楼光伏自发自用与全天候稳定供电</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">适应东欧冬季低温户外气候，实现社区绿电高效消纳与居民楼宇稳定电力供给。</div>
        </div>
      </div>
    </div>
  </div>
  ${footerNum("15/16")}
</section>

<!-- ==================== P13: OVERSEAS CASES PART 2 (2 CASES) + CORE ADVANTAGES ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">GLOBAL DEPLOYMENT CASES · PART 02 &amp; SERVICE PROMISE</div>
        <h2 class="sec-head__title">海外液冷储能<span>典型案例</span>（非洲 / 中东）与交付保障</h2>
      </div>
      <p class="sec-head__desc">从非洲住宅社区抗限电供电到中东大型工业光储微网，以工程级产品力与全流程品控赢得跨区域长期信赖。</p>
    </div>

    <div class="cases-grid-2">
      <!-- Case 4: South Africa -->
      <div class="case-wide">
        <div class="case-wide__img">
          <img src="${caseUrl("case_04_south_africa.jpg")}" alt="South Africa 500kW/964kWh" />
          <span class="case-card__loc">非洲 · 南非</span>
          <span class="case-card__date">2024.06</span>
        </div>
        <div class="case-wide__body">
          <div>
            <div class="case-card__title">500 kW / 964 kWh 社区楼宇光储项目</div>
            <table class="case-meta-table">
              <tr><td>项目规模</td><td>500 kW / 964 kWh 液冷储能系统</td></tr>
              <tr><td>接入方式</td><td>400 V 低压并网接入</td></tr>
              <tr><td>应用场景</td><td>住宅大楼光伏入储与抗限电稳定备电</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">直击南非高频限电痛点，最大化利用日间光伏出力，为社区住户提供安静、零排放的可靠电力保障。</div>
        </div>
      </div>

      <!-- Case 5: Yemen -->
      <div class="case-wide">
        <div class="case-wide__img">
          <img src="${caseUrl("case_05_yemen.jpg")}" alt="Yemen 1.5MW/3.6MWh" />
          <span class="case-card__loc">中东 · 也门</span>
          <span class="case-card__date">2025.09</span>
        </div>
        <div class="case-wide__body">
          <div>
            <div class="case-card__title">1.5 MW / 3.6 MWh 工厂光储一体项目</div>
            <table class="case-meta-table">
              <tr><td>项目规模</td><td>3 套 500 kW / 1.2 MWh，配套 1.1 MWp 光伏</td></tr>
              <tr><td>接入方式</td><td>400 V 工业配电接入</td></tr>
              <tr><td>应用场景</td><td>工厂峰谷套利、光伏配储与重负荷备用电源</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">面对中东高温与高负荷工业工况，液冷系统精准控温，实现 MW 级光伏就地消纳与工厂稳健供能。</div>
        </div>
      </div>
    </div>

    <!-- Hezhu P23/P24 inspired Core Advantage strip -->
    <div class="hezhu-circles">
      <div class="hezhu-circles__lead">
        <h3>懂储能 懂制造 <span>更懂您</span></h3>
        <p>懂每一处工程与合规细节，更懂您每一笔海外订单的交付底线。</p>
      </div>
      <div class="circle-item">
        <div class="circle-badge">
          <strong>一址一案</strong>
          <span>深度定制</span>
        </div>
        <div class="circle-text">结合电网、气候与消纳特性，全要素匹配最具经济性的储能系统方案。</div>
      </div>
      <div class="circle-item">
        <div class="circle-badge">
          <strong>层层质检</strong>
          <span>全程可溯</span>
        </div>
        <div class="circle-text">关键节点专项测试、老化记录留档，支持多方联合验收与透明交付。</div>
      </div>
      <div class="circle-item">
        <div class="circle-badge">
          <strong>履约无忧</strong>
          <span>高效协同</span>
        </div>
        <div class="circle-text">多基地弹性排产与危品出口全单证统筹，保障每一批海外项目如期交付。</div>
      </div>
    </div>
  </div>
  ${footerNum("17/18")}
</section>

<!-- ==================== P14: BACK COVER ==================== -->
<section class="page page--back">
  <div class="back-top">
    ${logoLightSvg}
    <div class="back-top__tag">ENERGY STORAGE SUPPLY CHAIN &amp; JOINT MANUFACTURING</div>
  </div>

  <div class="back-center">
    <div class="back-vision-cn">相融共生 · 向新而行</div>
    <div class="back-vision-en">Harmony · Symbiosis · Powering a Zero-Carbon Future</div>
    <p class="back-vision-sub">立足全球“双碳”转型浪潮，米堆能源愿以扎实的全链条供应链能力与中国联合智造底盘，携手全球渠道商、EPC 工程伙伴与行业客户，推动用能者向高效、韧性的绿能生态迈进。</p>
  </div>

  <div class="back-bottom">
    <div class="back-company">
      <h4>米堆能源科技有限公司</h4>
      <div class="en-name">Midui Energy Technology Co., Ltd.</div>
      <p>
        地址：中国天津经济技术开发区（TEDA）洞庭路 76 号建设大厦 725 室<br/>
        官网：www.midui-energy.com<br/>
        工作时间：周一至周五 08:30 – 18:00 (GMT+8)
      </p>
    </div>

    <div class="back-contacts">
      <strong>商务与工程对接：</strong><br/>
      Vincent（创始人 &amp; CEO / Founder &amp; CEO）<br/>
      <span style="white-space:nowrap;">电话：+86-137-5279-1737 · 邮箱：vincent@midui-energy.com</span><br/>
      Adam Wang（总经理 / Managing Director）<br/>
      <span style="white-space:nowrap;">电话：+86-137-0208-4429 · 邮箱：adam@midui-energy.com</span>
    </div>

    <div class="back-qr">
      <div class="back-qr__box">
        <img src="${imgUrl("public/images/brand/qr-vincent-whatsapp.png")}" alt="Vincent WhatsApp QR" />
      </div>
      <span>扫码添加 WhatsApp</span>
    </div>
  </div>
</section>

</body>
</html>`;

const htmlPath = path.join(OUT_DIR, "midui-company-profile-zh.html");
fs.writeFileSync(htmlPath, html, "utf8");
console.log("Wrote HTML:", htmlPath, `(${(html.length / 1024).toFixed(1)} KB)`);
