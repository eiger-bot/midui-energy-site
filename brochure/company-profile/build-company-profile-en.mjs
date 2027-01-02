import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SITE_ROOT = "G:/workwork/Antigravity/储能网站";
const OUT_DIR = path.join(SITE_ROOT, "brochure", "company-profile");
const ASSETS_DIR = path.join(OUT_DIR, "assets");
fs.mkdirSync(ASSETS_DIR, { recursive: true });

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
      <span class="top-bar__cn">COMPANY PROFILE</span>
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

function dividerPage(num, line1, line2, sub, imgSrc, pos = "center") {
  return `
  <section class="page page--divider">
    <div class="divider-photo">
      <img src="${imgSrc}" style="object-position:${pos};" alt="${line1}" />
    </div>
    <div class="divider-side">
      <div class="divider-top">
        <span class="divider-top__text">MIDUI ENERGY</span>
        <span class="divider-top__stripes"><i></i><i></i><i></i><i></i></span>
        <span class="divider-top__bar"></span>
      </div>
      <div class="divider-body">
        <div class="divider-num">${num}</div>
        <div class="divider-title">${line1}<br/>${line2}</div>
        <div class="divider-en">${sub}</div>
        <div class="divider-accent"></div>
      </div>
      <div class="divider-foot">www.midui-energy.com</div>
    </div>
  </section>`;
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>MIDUI ENERGY — Company Profile (2026 English Edition)</title>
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
    --font: "Segoe UI", "Inter", -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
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

  /* ===== Top Header Bar ===== */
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
    font-size: 9.2pt;
    font-weight: 800;
    letter-spacing: 0.08em;
    color: var(--navy);
  }
  .top-bar__cn {
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: var(--brand-dark);
    padding-left: 2mm;
    border-left: 1px solid #CBD5E1;
  }
  .top-bar__right {
    font-size: 7pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: var(--brand);
    opacity: 0.85;
  }
  .top-bar--dark .top-bar__block { background: #38BDF8; }
  .top-bar--dark .top-bar__wordmark { color: #FFFFFF; }
  .top-bar--dark .top-bar__cn { color: #BAE6FD; border-left-color: #64748B; }
  .top-bar--dark .top-bar__right { color: #BAE6FD; }

  /* ===== Page Footer ===== */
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
    letter-spacing: 0.02em;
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

  /* ===== P01: COVER ===== */
  .page--cover {
    background: linear-gradient(135deg, #F8FBFE 0%, #EEF6FC 55%, #E6F2FA 100%);
    display: flex;
  }
  .cover-left {
    width: 45%;
    background: #0B1F33;
    color: #FFFFFF;
    padding: 18mm 15mm 16mm 18mm;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  .cover-left > * { position: relative; z-index: 2; }
  .cover-kicker {
    display: inline-block;
    font-size: 7.4pt;
    font-weight: 700;
    letter-spacing: 0.16em;
    color: var(--sky);
    border: 1px solid rgba(56,189,248,0.38);
    background: rgba(2,132,199,0.16);
    padding: 1.6mm 3.5mm;
    border-radius: 2px;
    margin-bottom: 6mm;
  }
  .cover-h1 {
    font-size: 28pt;
    font-weight: 800;
    line-height: 1.16;
    letter-spacing: -0.01em;
    margin-bottom: 4.5mm;
  }
  .cover-h1 span { color: var(--sky); }
  .cover-sub {
    font-size: 10pt;
    line-height: 1.62;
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
    font-size: 7.5pt;
    color: #E0F2FE;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(186,230,253,0.2);
    padding: 1.5mm 3.2mm;
    border-radius: 999px;
  }
  .cover-meta {
    border-top: 1px solid rgba(186,230,253,0.2);
    padding-top: 4.5mm;
    font-size: 7.7pt;
    color: #94A3B8;
    line-height: 1.68;
  }
  .cover-meta strong { color: #FFFFFF; font-weight: 700; }

  .cover-right {
    width: 55%;
    position: relative;
    padding: 16mm 16mm;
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
    font-size: 8.6pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--brand-dark);
  }
  .cover-geo {
    position: absolute;
    right: 14mm;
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
    gap: 4mm;
  }
  .cover-stat-row {
    display: flex;
    gap: 4.8mm;
  }
  .cover-stat {
    border-left: 2.5px solid var(--brand);
    padding-left: 2.4mm;
  }
  .cover-stat__v {
    font-size: 13pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.1;
    white-space: nowrap;
  }
  .cover-stat__l {
    font-size: 6.9pt;
    color: var(--muted);
    margin-top: 1mm;
    white-space: nowrap;
  }
  .cover-url {
    font-size: 8.2pt;
    font-weight: 700;
    color: var(--brand-dark);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }

  /* ===== DIVIDER PAGES ===== */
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
    padding: 12mm 14mm;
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
    letter-spacing: 0.08em;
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
    padding-right: 3mm;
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
    font-size: 19pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.26;
    letter-spacing: -0.01em;
    margin-bottom: 3.5mm;
  }
  .divider-en {
    font-size: 8pt;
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

  /* ===== P03: WHO WE ARE ===== */
  .hero-band {
    width: 100%;
    height: 106mm;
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
    font-size: 16pt;
    font-weight: 800;
    line-height: 1.34;
  }
  .hero-band__line {
    width: 22mm;
    height: 0.7mm;
    background: var(--sky);
    margin-top: 3mm;
  }
  .profile-lower {
    padding: 9mm 16mm 14mm 16mm;
    display: grid;
    grid-template-columns: 0.88fr 1.12fr;
    gap: 12mm;
    align-items: start;
  }
  .profile-left h3 {
    font-size: 14.5pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.38;
    margin-bottom: 4mm;
  }
  .profile-left h3 span { color: var(--brand); }
  .profile-left__rule {
    width: 14mm;
    height: 1mm;
    background: var(--brand);
    margin-bottom: 4.5mm;
  }
  .profile-badges {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.8mm;
  }
  .mini-badge {
    background: var(--ice);
    border: 1px solid var(--line);
    border-left: 3px solid var(--brand);
    padding: 2.5mm 3.2mm;
    border-radius: 2px;
  }
  .mini-badge__k { font-size: 9.8pt; font-weight: 800; color: var(--navy); }
  .mini-badge__v { font-size: 7.2pt; color: var(--muted); margin-top: 0.7mm; line-height: 1.35; }
  .profile-right p {
    font-size: 8.3pt;
    line-height: 1.65;
    color: #334155;
    margin-bottom: 2.8mm;
    text-align: justify;
  }
  .profile-right p strong { color: var(--navy); }

  /* ===== P04: SCENARIOS ===== */
  .scenarios-top {
    padding: 19mm 16mm 7mm 16mm;
    display: grid;
    grid-template-columns: 0.82fr 1.18fr;
    gap: 10mm;
    align-items: center;
  }
  .accent-rule-line {
    display: flex;
    align-items: center;
    margin-bottom: 4mm;
  }
  .accent-rule-line__blue { width: 10mm; height: 0.9mm; background: var(--brand); }
  .accent-rule-line__gray { flex: 1; height: 0.3mm; background: #CBD5E1; max-width: 56mm; }
  .scenarios-title {
    font-size: 16.5pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.32;
    margin-bottom: 2.8mm;
  }
  .scenarios-title sup {
    color: var(--brand);
    font-size: 14pt;
    font-weight: 900;
  }
  .scenarios-sub {
    font-size: 8.4pt;
    color: var(--muted);
    line-height: 1.58;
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
    padding: 3.2mm 3.5mm 2.8mm 3.5mm;
  }
  .sc-card__title {
    font-size: 9.2pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.25;
  }
  .sc-card__tag {
    font-size: 7pt;
    color: var(--brand-dark);
    font-weight: 600;
    margin-top: 1mm;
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
  .scenarios-banner__caption strong { font-size: 9.8pt; display: block; margin-bottom: 1mm; }
  .scenarios-banner__caption span { font-size: 7.8pt; color: #BAE6FD; }

  /* ===== P06: END-TO-END SUPPLY CHAIN ===== */
  .content-pad {
    padding: 19.5mm 16mm 14mm 16mm;
  }
  .sec-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 6.5mm;
    border-bottom: 1px solid var(--line);
    padding-bottom: 3.8mm;
    gap: 8mm;
  }
  .sec-head__kicker {
    font-size: 7.4pt;
    font-weight: 800;
    letter-spacing: 0.14em;
    color: var(--brand);
    text-transform: uppercase;
    margin-bottom: 1.2mm;
  }
  .sec-head__title {
    font-size: 16.5pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.2;
  }
  .sec-head__title span { color: var(--brand); }
  .sec-head__desc {
    max-width: 112mm;
    font-size: 8pt;
    color: var(--muted);
    line-height: 1.5;
    text-align: right;
  }
  .chain-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4.8mm;
    margin-bottom: 5.5mm;
  }
  .chain-step {
    background: var(--surface);
    border: 1px solid var(--line);
    border-top: 3px solid var(--brand);
    border-radius: 4px;
    padding: 4.5mm 4.8mm;
  }
  .chain-step__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 2mm;
  }
  .chain-step__num {
    font-size: 15pt;
    font-weight: 900;
    color: var(--brand);
    line-height: 1;
  }
  .chain-step__en {
    font-size: 6.8pt;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #64748B;
    text-transform: uppercase;
  }
  .chain-step__title {
    font-size: 9.6pt;
    font-weight: 800;
    color: var(--navy);
    margin-bottom: 1.8mm;
  }
  .chain-step__body {
    font-size: 7.7pt;
    color: #334155;
    line-height: 1.56;
  }
  .chain-strip {
    background: linear-gradient(135deg, #071626 0%, #0B1F33 65%, #0E3A5D 100%);
    color: #FFFFFF;
    border-radius: 5px;
    padding: 5mm 6.5mm;
    display: grid;
    grid-template-columns: 1.25fr repeat(4, 1fr);
    gap: 4.5mm;
    align-items: center;
  }
  .chain-strip__lead strong {
    font-size: 10pt;
    color: var(--sky);
    display: block;
    margin-bottom: 1mm;
  }
  .chain-strip__lead span {
    font-size: 7.4pt;
    color: #CBD5E1;
    line-height: 1.45;
    display: block;
  }
  .chain-kpi {
    border-left: 1px solid rgba(186,230,253,0.22);
    padding-left: 3.5mm;
  }
  .chain-kpi__v {
    font-size: 11.2pt;
    font-weight: 800;
    color: #FFFFFF;
  }
  .chain-kpi__l {
    font-size: 7pt;
    color: #BAE6FD;
    margin-top: 0.8mm;
    line-height: 1.35;
  }

  /* ===== P07: MULTI-FACTORY NETWORK ===== */
  .factory-layout {
    display: grid;
    grid-template-columns: 1.08fr 0.92fr;
    gap: 8mm;
    align-items: stretch;
  }
  .factory-bases {
    display: flex;
    flex-direction: column;
    gap: 3.6mm;
  }
  .base-card {
    background: #FFFFFF;
    border: 1px solid var(--line);
    border-left: 4px solid var(--brand-dark);
    border-radius: 4px;
    padding: 3.8mm 4.6mm;
    box-shadow: 0 2px 8px rgba(15,23,42,0.04);
  }
  .base-card__head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2mm;
    margin-bottom: 1.5mm;
  }
  .base-card__title {
    font-size: 9.4pt;
    font-weight: 800;
    color: var(--navy);
  }
  .base-card__tag {
    font-size: 6.8pt;
    font-weight: 700;
    color: var(--brand-dark);
    background: var(--brand-light);
    padding: 0.7mm 2.2mm;
    border-radius: 999px;
    white-space: nowrap;
  }
  .base-card__desc {
    font-size: 7.7pt;
    color: #334155;
    line-height: 1.52;
  }
  .factory-right {
    display: flex;
    flex-direction: column;
    gap: 4mm;
  }
  .factory-photo-wrap {
    border-radius: 5px;
    overflow: hidden;
    height: 74mm;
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
    left: 3.5mm;
    bottom: 3.5mm;
    background: #0B1F33;
    color: #FFFFFF;
    font-size: 7.3pt;
    padding: 1.8mm 3.4mm;
    border-radius: 3px;
    border-left: 2.5px solid var(--sky);
  }
  .qc-pillars {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3.2mm;
    flex: 1;
  }
  .qc-box {
    background: var(--ice);
    border: 1px solid var(--line);
    border-radius: 4px;
    padding: 3.2mm 3.6mm;
  }
  .qc-box strong {
    font-size: 8.5pt;
    color: var(--navy);
    display: block;
    margin-bottom: 1mm;
  }
  .qc-box p {
    font-size: 7.3pt;
    color: #475569;
    line-height: 1.46;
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
    height: 35mm;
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
    max-height: 30mm;
    object-fit: contain;
    display: block;
  }
  .prod-card__badge {
    position: absolute;
    top: 2.2mm;
    left: 2.5mm;
    font-size: 6.6pt;
    font-weight: 700;
    color: #FFFFFF;
    background: var(--navy);
    padding: 0.7mm 2.2mm;
    border-radius: 2px;
  }
  .prod-card__body {
    padding: 3mm 3.6mm 3.3mm 3.6mm;
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .prod-card__name {
    font-size: 9pt;
    font-weight: 800;
    color: var(--navy);
    margin-bottom: 0.8mm;
  }
  .prod-card__models {
    font-size: 7.2pt;
    font-weight: 700;
    color: var(--brand-dark);
    margin-bottom: 1.8mm;
  }
  .prod-card__list {
    list-style: none;
    font-size: 7.1pt;
    color: #334155;
    line-height: 1.46;
  }
  .prod-card__list li {
    padding-left: 2.8mm;
    position: relative;
    margin-bottom: 0.4mm;
  }
  .prod-card__list li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 1.7mm;
    width: 1.2mm;
    height: 1.2mm;
    border-radius: 50%;
    background: var(--brand);
  }
  .compliance-note {
    margin-top: 3.8mm;
    background: var(--surface);
    border: 1px solid var(--line);
    border-left: 3px solid var(--brand);
    padding: 2.2mm 3.8mm;
    font-size: 7.2pt;
    color: #475569;
    line-height: 1.44;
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
    height: 73mm;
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
    font-size: 7.6pt;
    font-weight: 700;
    padding: 1.1mm 2.8mm;
    border-radius: 2px;
    border-left: 2.5px solid var(--sky);
  }
  .case-card__date {
    position: absolute;
    top: 3.5mm;
    right: 3.5mm;
    background: #FFFFFF;
    color: var(--navy);
    font-size: 7.2pt;
    font-weight: 700;
    padding: 1mm 2.4mm;
    border-radius: 2px;
  }
  .case-card__body {
    padding: 4.2mm 4.6mm;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .case-card__title {
    font-size: 9.6pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.3;
    margin-bottom: 2.2mm;
  }
  .case-meta-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.4pt;
    margin-bottom: 2.2mm;
  }
  .case-meta-table td {
    padding: 1.3mm 0;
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
    line-height: 1.4;
  }
  .case-card__highlight {
    font-size: 7.2pt;
    color: var(--muted);
    background: var(--ice);
    padding: 2mm 2.8mm;
    border-radius: 3px;
    line-height: 1.42;
  }

  /* P13: 2 Cases + Core Advantages */
  .cases-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5.5mm;
    margin-bottom: 5.5mm;
  }
  .case-wide {
    border: 1px solid var(--line);
    border-radius: 5px;
    overflow: hidden;
    background: #FFFFFF;
    display: grid;
    grid-template-columns: 1fr 1fr;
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
    padding: 4mm 4.5mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .hezhu-circles {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 5mm 6mm;
    display: grid;
    grid-template-columns: 0.95fr repeat(3, 1fr);
    gap: 5mm;
    align-items: center;
  }
  .hezhu-circles__lead h3 {
    font-size: 11.8pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.32;
    margin-bottom: 1.8mm;
  }
  .hezhu-circles__lead h3 span { color: var(--brand); }
  .hezhu-circles__lead p {
    font-size: 7.4pt;
    color: var(--muted);
    line-height: 1.48;
  }
  .circle-item {
    display: flex;
    align-items: center;
    gap: 3mm;
  }
  .circle-badge {
    width: 23mm;
    height: 23mm;
    border-radius: 50%;
    border: 1.5px solid var(--brand);
    background: #FFFFFF;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    text-align: center;
    padding: 1mm;
    box-shadow: 0 2px 8px rgba(2,132,199,0.08);
  }
  .circle-badge strong {
    font-size: 7.8pt;
    font-weight: 800;
    color: var(--navy);
    line-height: 1.15;
  }
  .circle-badge span {
    font-size: 6pt;
    color: var(--brand);
    font-weight: 700;
    margin-top: 0.6mm;
  }
  .circle-text {
    font-size: 7.2pt;
    color: #334155;
    line-height: 1.46;
  }

  /* ===== P14: BACK COVER ===== */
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
    font-size: 8.2pt;
    letter-spacing: 0.14em;
    color: #BAE6FD;
    font-weight: 700;
  }
  .back-center {
    text-align: center;
    padding: 8mm 0;
  }
  .back-vision-cn {
    font-size: 26pt;
    font-weight: 800;
    letter-spacing: 0.04em;
    color: #FFFFFF;
    margin-bottom: 3.5mm;
  }
  .back-vision-en {
    font-size: 10.5pt;
    font-weight: 600;
    letter-spacing: 0.16em;
    color: var(--sky);
    text-transform: uppercase;
    margin-bottom: 6mm;
  }
  .back-vision-sub {
    font-size: 9.5pt;
    color: #CBD5E1;
    max-width: 205mm;
    margin: 0 auto;
    line-height: 1.7;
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
    font-size: 11.5pt;
    font-weight: 800;
    color: #FFFFFF;
    margin-bottom: 1.2mm;
  }
  .back-company .en-name {
    font-size: 8.2pt;
    color: var(--sky);
    font-weight: 600;
    margin-bottom: 2.8mm;
  }
  .back-company p {
    font-size: 8pt;
    color: #CBD5E1;
    line-height: 1.68;
  }
  .back-contacts {
    font-size: 8pt;
    color: #E2E8F0;
    line-height: 1.82;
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
    padding: 2mm;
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
    white-space: nowrap;
  }
</style>
</head>
<body>

<!-- ==================== P01: COVER ==================== -->
<section class="page page--cover">
  <div class="cover-left">
    <div>
      <div class="cover-kicker">COMPANY PROFILE · 2026 EDITION</div>
      <h1 class="cover-h1">MIDUI ENERGY<br/><span>Company Profile</span></h1>
      <p class="cover-sub">Energy Storage Product Supply Chain Service Provider &amp; Joint Smart Manufacturing Partner.<br/>Rooted in China's lithium manufacturing hubs, enabling reliable C&amp;I, residential, and specialty BESS delivery worldwide.</p>
      <div class="cover-pills">
        <span class="cover-pill">End-to-End Supply Chain</span>
        <span class="cover-pill">Multi-Base China Manufacturing</span>
        <span class="cover-pill">OEM / ODM Engineering</span>
        <span class="cover-pill">Global Compliance</span>
      </div>
    </div>
    <div class="cover-meta">
      <strong>Midui Energy Technology Co., Ltd.</strong><br/>
      Room 725, 7/F, Jianshe Building, No. 76 Dongting Road, TEDA, Tianjin, China<br/>
      Web: www.midui-energy.com · Email: vincent@midui-energy.com
    </div>
  </div>

  <div class="cover-right">
    <div class="cover-logo-box">
      ${logoDarkSvg}
      <div class="cover-tagline-cn">Supply Chain Precision · Joint Manufacturing</div>
    </div>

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
          <div class="cover-stat__v">25 Lines</div>
          <div class="cover-stat__l">Full-Scenario Portfolio</div>
        </div>
        <div class="cover-stat">
          <div class="cover-stat__v">Multi-Base</div>
          <div class="cover-stat__l">Joint China Factories</div>
        </div>
        <div class="cover-stat">
          <div class="cover-stat__v">6 Continents</div>
          <div class="cover-stat__l">Global Market Reach</div>
        </div>
      </div>
      <div class="cover-url">www.midui-energy.com</div>
    </div>
  </div>
</section>

<!-- ==================== P02: DIVIDER 01 ==================== -->
${dividerPage("01", "Company", "Profile", "Who We Are & Our Vision", imgUrl("public/images/banners/midui-glacier-solar-storage.jpg"), "center")}

<!-- ==================== P03: WHO WE ARE ==================== -->
<section class="page">
  ${headerBar(true)}
  <div class="hero-band">
    <img src="${imgUrl("public/images/banners/midui-glacier-cta.jpg")}" alt="MIDUI ENERGY Vision" />
    <div class="hero-band__copy">
      <h2>Harnessing Clean Energy for a Zero-Carbon World<br/>Delivering Safe, Resilient Storage Across Global Markets</h2>
    </div>
  </div>

  <div class="profile-lower">
    <div class="profile-left">
      <h3>MIDUI ENERGY<br/><span>Full-Chain Supply Chain</span><br/>&amp; Joint Smart Manufacturing</h3>
      <div class="profile-left__rule"></div>
      <div class="profile-badges">
        <div class="mini-badge">
          <div class="mini-badge__k">Tianjin TEDA</div>
          <div class="mini-badge__v">Supply Chain &amp; Engineering Hub</div>
        </div>
        <div class="mini-badge">
          <div class="mini-badge__k">Multi-Base</div>
          <div class="mini-badge__v">Joint Factories Across China</div>
        </div>
        <div class="mini-badge">
          <div class="mini-badge__k">25 Product Lines</div>
          <div class="mini-badge__v">12V to 832V Full Platforms</div>
        </div>
        <div class="mini-badge">
          <div class="mini-badge__k">One-Stop Delivery</div>
          <div class="mini-badge__v">Sizing · Production · QC · Export</div>
        </div>
      </div>
    </div>

    <div class="profile-right">
      <p><strong>Midui Energy Technology Co., Ltd. (MIDUI ENERGY)</strong> is headquartered in the Tianjin Economic-Technological Development Area (TEDA), China. We operate as an <strong>Energy Storage Product Supply Chain Service Provider &amp; Joint Smart Manufacturing Partner</strong> serving global distributors, system integrators, EPC contractors, and OEM/ODM brands.</p>
      <p>Guided by win-win collaboration and engineering rigor, we bridge international project requirements with China's mature lithium battery and power-electronics clusters. Our scope spans application sizing, joint engineering reviews, multi-base production coordination, factory inspection, and export compliance documentation.</p>
      <p>Through our network of <strong>strategic joint manufacturing facilities across China</strong>, we coordinate Grade-A cell grading, BMS protocol integration, enclosure customization, aging tests, and Class 9 dangerous-goods export packaging tailored to regional grid codes and operating climates.</p>
      <p>Across <strong>residential solar storage, C&amp;I liquid-cooled BESS, 12V/24V mobile power, and subsea/supercapacitor specialty systems</strong>, MIDUI ENERGY equips partners to scale clean energy deployments with confidence.</p>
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
      <div class="scenarios-title">Expanding Storage<sup>+</sup> Scenarios<br/>Through Integrated Supply Chains</div>
      <p class="scenarios-sub">From industrial parks and commercial buildings to modern homes and extreme marine environments, we supply scalable storage systems engineered for real-world duty cycles.</p>
    </div>

    <div class="scenario-cards">
      <div class="sc-card">
        <div class="sc-card__body">
          <div class="sc-card__title">C&amp;I PV-BESS Microgrids</div>
          <div class="sc-card__tag">Peak Shaving · Backup · Demand</div>
        </div>
        <img class="sc-card__img" src="${imgUrl("public/images/cases/case-commercial-storage.jpg")}" alt="C&I Storage" />
      </div>
      <div class="sc-card">
        <div class="sc-card__body">
          <div class="sc-card__title">Residential Smart ESS</div>
          <div class="sc-card__tag">LV / HV · Zero-Carbon Living</div>
        </div>
        <img class="sc-card__img" src="${imgUrl("public/images/hero/hero-home-ess.jpg")}" alt="Home ESS" />
      </div>
      <div class="sc-card">
        <div class="sc-card__body">
          <div class="sc-card__title">Subsea &amp; Specialty Power</div>
          <div class="sc-card__tag">Marine · Supercap · Cold Cells</div>
        </div>
        <img class="sc-card__img" src="${imgUrl("public/images/cases/case-subsea-exploration.jpg")}" alt="Subsea Power" />
      </div>
    </div>
  </div>

  <div class="scenarios-banner">
    <img src="${imgUrl("public/images/banners/midui-alpine-home.jpg")}" alt="Alpine Energy Storage" />
    <div class="scenarios-banner__caption">
      <strong>Glacier-Grade Reliability Standard · Engineered for Demanding Climates</strong>
      <span>From sub-zero alpine sites and humid coastal regions to heavy industrial grids, strict sizing and joint QC ensure dependable operation.</span>
    </div>
  </div>
  ${footerNum("05/06", true)}
</section>

<!-- ==================== P05: DIVIDER 02 ==================== -->
${dividerPage("02", "End-to-End", "Supply Chain", "Joint Smart Manufacturing System", imgUrl("public/images/factory/factory-04-battery-module-fpc-assembly.jpg"), "center")}

<!-- ==================== P06: END-TO-END SUPPLY CHAIN SOLUTION ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">END-TO-END SUPPLY CHAIN SOLUTION</div>
        <h2 class="sec-head__title">Integrated <span>Full-Chain</span> Energy Storage Delivery</h2>
      </div>
      <p class="sec-head__desc">Connecting application sizing, joint engineering, multi-factory manufacturing, verification, and compliant export logistics under one accountable window.</p>
    </div>

    <div class="chain-grid">
      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">01</span>
          <span class="chain-step__en">Needs &amp; Sizing</span>
        </div>
        <div class="chain-step__title">Site-Specific System Sizing</div>
        <p class="chain-step__body">We evaluate local grid standards, load profiles, PV ratios, ambient temperatures, and footprint limits to match LV, HV, air/liquid-cooled cabinets, or specialty packs—eliminating integration risks upfront.</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">02</span>
          <span class="chain-step__en">Joint Engineering</span>
        </div>
        <div class="chain-step__title">Joint Review &amp; OEM / ODM</div>
        <p class="chain-step__body">Together with our manufacturing partners' engineers, we review voltage windows, CAN / RS485 BMS protocols, enclosure mechanics, thermal design, and brand customization before freezing the build spec.</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">03</span>
          <span class="chain-step__en">Multi-Base Production</span>
        </div>
        <div class="chain-step__title">Multi-Factory Scheduling in China</div>
        <p class="chain-step__body">Orders are routed to specialized joint manufacturing bases by product line, lead time, and departure port—covering cell grading, automated laser welding, PACK assembly, and cabinet integration.</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">04</span>
          <span class="chain-step__en">Quality Assurance</span>
        </div>
        <div class="chain-step__title">Multi-Stage Factory Verification</div>
        <p class="chain-step__body">We enforce incoming cell checks, BMS protection verification, full charge/discharge aging, insulation/hi-pot testing, and pre-shipment inspection records—supporting third-party witnessing on demand.</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">05</span>
          <span class="chain-step__en">Export Compliance</span>
        </div>
        <div class="chain-step__title">Compliance &amp; Hazmat Documentation</div>
        <p class="chain-step__body">By exact model and destination market, we coordinate applicable UN38.3 test summaries, MSDS, sea/air transport appraisals, DG packaging certificates, and CE / IEC 62619 references for smooth clearance.</p>
      </div>

      <div class="chain-step">
        <div class="chain-step__top">
          <span class="chain-step__num">06</span>
          <span class="chain-step__en">Global Fulfillment</span>
        </div>
        <div class="chain-step__title">Dedicated Project Stewardship</div>
        <p class="chain-step__body">A dedicated team tracks production milestones, vessel booking, and port dispatch, followed by inverter/PCS commissioning guidance and wiring support to lower partner delivery overhead.</p>
      </div>
    </div>

    <div class="chain-strip">
      <div class="chain-strip__lead">
        <strong>Why Choose a Supply Chain Partner?</strong>
        <span>Unlike a single-plant vendor, MIDUI coordinates specialized lines independently to balance specs, lead times, and supply resilience.</span>
      </div>
      <div class="chain-kpi">
        <div class="chain-kpi__v">1 Standard</div>
        <div class="chain-kpi__l">Unified MD- Specs &amp; QC Criteria</div>
      </div>
      <div class="chain-kpi">
        <div class="chain-kpi__v">Dual-Backup</div>
        <div class="chain-kpi__l">Primary &amp; Alternate Capacity</div>
      </div>
      <div class="chain-kpi">
        <div class="chain-kpi__v">Port Proximity</div>
        <div class="chain-kpi__l">North &amp; South China Sea Hubs</div>
      </div>
      <div class="chain-kpi">
        <div class="chain-kpi__v">Full-Cycle</div>
        <div class="chain-kpi__l">From Sample to Repeat Orders</div>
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
        <h2 class="sec-head__title">Multiple <span>Joint Manufacturing Bases</span> Across China</h2>
      </div>
      <p class="sec-head__desc">Matching every product category to dedicated, automated production partners across China's premier lithium battery hubs.</p>
    </div>

    <div class="factory-layout">
      <div class="factory-bases">
        <div class="base-card">
          <div class="base-card__head">
            <span class="base-card__title">Bohai Rim / Shandong · Core BESS Manufacturing Cluster</span>
            <span class="base-card__tag">Primary · Qingdao / Tianjin Port</span>
          </div>
          <p class="base-card__desc">Dedicated to 48V/51.2V residential racks &amp; stacks, HV cluster systems, 105–261 kWh C&amp;I air/liquid-cooled cabinets, 12V LFP packs, and portable power stations with automated grading, laser welding, and cabinet commissioning lines.</p>
        </div>

        <div class="base-card">
          <div class="base-card__head">
            <span class="base-card__title">South China / Pearl River Delta · Outdoor &amp; C&amp;I Cluster</span>
            <span class="base-card__tag">Specialized · Shenzhen / Guangzhou</span>
          </div>
          <p class="base-card__desc">Leveraging South China's power electronics and sheet-metal ecosystem for IP65 anti-corrosion outdoor wall batteries, high-rate rolling units, 25.6V outdoor packs, and alternate 261 kWh liquid-cooled C&amp;I capacity.</p>
        </div>

        <div class="base-card">
          <div class="base-card__head">
            <span class="base-card__title">Specialty &amp; Core Cell · Directed Engineering Network</span>
            <span class="base-card__tag">Custom Builds · Harsh Duty</span>
          </div>
          <p class="base-card__desc">Specialized lines for subsea pressure-housing packs (MD-SUB), 48V high-pulse EDLC supercapacitors (MD-SC48165), and high-energy prismatic / −40°C UAV pouch cells (MD-UAV35.5) supporting pilot and volume runs.</p>
        </div>

        <div class="base-card" style="border-left-color: var(--brand); background: var(--ice);">
          <div class="base-card__head">
            <span class="base-card__title">Tianjin TEDA · Supply Chain &amp; Technical Command Center</span>
            <span class="base-card__tag">HQ Hub · Single Contact Window</span>
          </div>
          <p class="base-card__desc">Handles technical scoping, unified MD- model architecture, cross-base production scheduling, QC record audits, export compliance coordination, and overseas support—giving clients one seamless gateway to China's best capacity.</p>
        </div>
      </div>

      <div class="factory-right">
        <div class="factory-photo-wrap">
          <img src="${imgUrl("public/images/factory/factory-07-dual-robot-module-line.jpg")}" alt="Joint Manufacturing Robotic Line" />
          <div class="factory-photo-tag">Joint Smart Manufacturing · Robotic Module Stacking &amp; OCV Sorting Line</div>
        </div>
        <div class="qc-pillars">
          <div class="qc-box">
            <strong>Cell-Level Traceability</strong>
            <p>Grade-A cell incoming verification and consistency matching keep internal resistance and pack balance tightly controlled.</p>
          </div>
          <div class="qc-box">
            <strong>Resilient Dual Capacity</strong>
            <p>Primary and alternate lines for key models safeguard peak-season lead times while enabling mixed-container trial orders.</p>
          </div>
          <div class="qc-box">
            <strong>Transparent Acceptance</strong>
            <p>Each quotation defines exact production scope, test criteria, and outgoing inspection records for full traceability.</p>
          </div>
          <div class="qc-box">
            <strong>OEM White-Label Ready</strong>
            <p>Custom branding, enclosure finishes, packaging, and English A4 technical documentation tailored for channel partners.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  ${footerNum("09/10")}
</section>

<!-- ==================== P08: DIVIDER 03 ==================== -->
${dividerPage("03", "Product", "Portfolio", "25 Standardized MD- Lines", imgUrl("public/images/banners/banner-sustainability.jpg"), "center")}

<!-- ==================== P09: PRODUCTS PART 1 ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">PRODUCT PORTFOLIO · PART 01</div>
        <h2 class="sec-head__title">Residential LV ESS, <span>12V / 24V</span> &amp; Portable Power</h2>
      </div>
      <p class="sec-head__desc">Unified MD- model architecture built on LiFePO₄ chemistry—covering indoor racks, touchscreen units, IP65 outdoor walls, and modular stacks.</p>
    </div>

    <div class="prod-grid-6">
      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">48V / 51.2V Rack</span>
          <img src="${imgUrl("public/images/products/md-r51-lv-rack.png")}" alt="MD-R51" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">Low-Voltage Rack-Mount ESS</div>
          <div class="prod-card__models">MD-R51100 / MD-R51200 / MD-R48100</div>
          <ul class="prod-card__list">
            <li>4.8 / 5.12 / 10.24 kWh modular capacities for rack cabinets</li>
            <li>CAN / RS485 / RS232 BMS ports; verified per inverter model</li>
            <li>≥6,000 cycle reference (verify test conditions by model)</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">IP65 Outdoor Wall</span>
          <img src="${imgUrl("public/images/products/md-wb-ip65-wall.png")}" alt="MD-WB" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">Outdoor IP65 Wall / Floor ESS</div>
          <div class="prod-card__models">MD-WB05 / MD-WB10 / MD-WB16</div>
          <ul class="prod-card__list">
            <li>51.2 Vdc · 5.12 / 10.24 / 16.08 kWh (100–314 Ah options)</li>
            <li>IP65 SPCC steel enclosure, C4 anti-corrosion, optional heating</li>
            <li>Max continuous discharge 100 / 120 / 200 A for harsh weather</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">Indoor Touch / Roller</span>
          <img src="${imgUrl("public/images/products/md-lw-touch.png")}" alt="MD-LW" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">Touchscreen &amp; Rolling Home ESS</div>
          <div class="prod-card__models">MD-LW05 / LW12 / LW16 / MD-F16R</div>
          <ul class="prod-card__list">
            <li>51.2 Vdc · 5.12 / 11.78 / 16.08 kWh high-capacity indoor units</li>
            <li>4.3-inch color touchscreen for intuitive real-time diagnostics</li>
            <li>MD-F16R heavy-duty roller supports 200 A (10.24 kW) rate</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">Modular Stack</span>
          <img src="${imgUrl("public/images/products/md-ls-p-stack.png")}" alt="MD-LS Pro" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">LV Stackable ESS (Eco / Pro)</div>
          <div class="prod-card__models">MD-LS10E–30E / MD-LS10P–30P</div>
          <ul class="prod-card__list">
            <li>Plug-and-stack architecture scaling from 10.24 to 30.72 kWh</li>
            <li>Pro series adds 4.3" touchscreen, 1 A active balancing &amp; fire opt.</li>
            <li>Paired with 3-phase all-in-one MD-AIO-6K16 (6 kW AC / 16 kWh)</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">12V / 24V LiFePO₄</span>
          <img src="${imgUrl("public/images/products/md-d12-deep-cycle.png")}" alt="MD-D12" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">12.8V / 25.6V Deep-Cycle Series</div>
          <div class="prod-card__models">MD-D12 (8–300 Ah) / MD-D24 (100–280 Ah)</div>
          <ul class="prod-card__list">
            <li>Built for RV, marine, off-grid, and fleet lead-acid replacement</li>
            <li>Bluetooth monitoring &amp; fast charge; MD-D24 rated IP65</li>
            <li>Also available: 25.6 V touchscreen MD-LW24-100 (2.56 kWh)</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">Portable Solar</span>
          <img src="${imgUrl("public/images/products/md-p-wheeled.png")}" alt="MD-P" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">Portable &amp; Wheeled Power Stations</div>
          <div class="prod-card__models">MD-P600 / P1200 / P3000 / P5000</div>
          <ul class="prod-card__list">
            <li>Pure sine wave 220 V / 50 Hz AC with built-in MPPT solar input</li>
            <li>Hand-carried 384–1,152 Wh; wheeled P3000 delivers 2,500 W AC</li>
            <li>MD-P5000 offers 5,120 Wh class capacity &amp; 3,500 W continuous AC</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="compliance-note">
      <strong>Engineering &amp; Compliance Note:</strong> English A4 datasheets are available for all series. Model-specific compliance references (CE, IEC 62619, UL 1973, UL 9540A, UN38.3, RoHS, MSDS) and inverter BMS protocol pinouts are confirmed per exact model, firmware, and target market.
    </div>
  </div>
  ${footerNum("11/12")}
</section>

<!-- ==================== P10: PRODUCTS PART 2 ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">PRODUCT PORTFOLIO · PART 02</div>
        <h2 class="sec-head__title">HV ESS, <span>Liquid-Cooled C&amp;I</span> &amp; Specialty Systems</h2>
      </div>
      <p class="sec-head__desc">Scaling from 15 kWh HV towers to 261 kWh outdoor liquid-cooled cabinets, plus subsea batteries, supercapacitors, and core cells.</p>
    </div>

    <div class="prod-grid-6">
      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">HV Home / Small C&amp;I</span>
          <img src="${imgUrl("public/images/products/md-hs-hv-stack.png")}" alt="MD-HS" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">HV Stack &amp; Rack Cluster Series</div>
          <div class="prod-card__models">MD-HS15–50 / MD-HR30–50</div>
          <ul class="prod-card__list">
            <li>153.6–512.0 V platform delivering 15.36–51.20 kWh nominal</li>
            <li>MD-HR IP54 rack clusters reach up to 51.2 kW DC at 100 A</li>
            <li>CAN / RS485 BMS interface with 6,000-cycle class design</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">Outdoor Air C&amp;I</span>
          <img src="${imgUrl("public/images/products/md-ca-air-ci.png")}" alt="MD-CA" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">Air-Cooled C&amp;I PV-BESS Cabinets</div>
          <div class="prod-card__models">MD-CA50-105 / MD-CA75-161</div>
          <ul class="prod-card__list">
            <li>50 kW AC / 105.47 kWh and 75 kW AC / 160.77 kWh options</li>
            <li>IP54 outdoor all-in-one cabinet, forced air cooling, 512 V DC</li>
            <li>Ideal for SME factories, farms, and commercial peak shaving</li>
          </ul>
        </div>
      </div>

      <div class="prod-card" style="border-color: var(--brand); box-shadow: 0 4px 14px rgba(2,132,199,0.12);">
        <div class="prod-card__media" style="background: #FFFFFF; border-bottom-color: #BAE6FD;">
          <span class="prod-card__badge" style="background: var(--brand-dark);">Flagship · Liquid C&amp;I</span>
          <img src="${imgUrl("public/images/products/md-cl-liquid-ci.png")}" alt="MD-CL" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">Liquid-Cooled C&amp;I BESS Cabinets</div>
          <div class="prod-card__models">MD-CL100-215 / MD-CL125-261</div>
          <ul class="prod-card__list">
            <li>100 kW / 215.04 kWh &amp; 125 kW / 261.25 kWh outdoor IP54 units</li>
            <li>Precision liquid thermal control; parallel scaling to MWh sites</li>
            <li>8,000-cycle reference on 314 Ah platform (verify by order)</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">Marine &amp; Subsea</span>
          <img src="${imgUrl("public/images/products/subsea-md-sub1493.png")}" alt="MD-SUB" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">Subsea Specialty Battery Packs</div>
          <div class="prod-card__models">MD-SUB1493 / SUB5740 / SUB295</div>
          <ul class="prod-card__list">
            <li>Engineered for AUVs, ROVs, ocean instruments &amp; subsea drives</li>
            <li>1.35 kWh pressure housing, 2.32 kWh conformal, 55.37 kWh 533mm</li>
            <li>Depth rating, wet-mate connectors &amp; test scope verified per project</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">High-Power Pulse</span>
          <img src="${imgUrl("public/images/products/supercap-48v-165f.png")}" alt="MD-SC48165" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">48V 165F EDLC Supercapacitor</div>
          <div class="prod-card__models">MD-SC48165 (IP65 Module)</div>
          <ul class="prod-card__list">
            <li>48 V DC · 165 F rated for 1,990 A one-second peak discharge</li>
            <li>Millisecond response for hybrid BESS frequency &amp; port cranes</li>
            <li>Joint review of pulse duty, thermal limits &amp; DC-DC interface</li>
          </ul>
        </div>
      </div>

      <div class="prod-card">
        <div class="prod-card__media">
          <span class="prod-card__badge">Core Cells</span>
          <img src="${imgUrl("public/images/products/cell-314ah-md-lfp314.png")}" alt="Core Cells" />
        </div>
        <div class="prod-card__body">
          <div class="prod-card__name">Prismatic LFP &amp; Cold UAV Cells</div>
          <div class="prod-card__models">MD-LFP100 / MD-LFP314 / MD-UAV35.5</div>
          <ul class="prod-card__list">
            <li>MD-LFP314 (3.2V 314Ah) &amp; high-rate MD-LFP100 (100Ah) cells</li>
            <li>MD-UAV35.5 pouch cell: 3.57V 35.5Ah, ≥320 Wh/kg class</li>
            <li>Cell-level −40°C discharge spec under defined test conditions</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="compliance-note">
      <strong>System Integration Support:</strong> For multi-cabinet C&amp;I parks, PV-diesel-BESS microgrids, and specialty packs, MIDUI engineers coordinate topology sizing, BMS protocol verification, and prototype testing directly with our joint manufacturing partners.
    </div>
  </div>
  ${footerNum("13/14")}
</section>

<!-- ==================== P11: DIVIDER 04 ==================== -->
${dividerPage("04", "Global", "Project Cases", "Overseas Deployment References", imgUrl("public/images/hero/hero-1.jpg"), "center")}

<!-- ==================== P12: OVERSEAS CASES PART 1 ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">GLOBAL DEPLOYMENT CASES · PART 01</div>
        <h2 class="sec-head__title">Overseas Liquid-Cooled <span>BESS Cases</span> (Europe &amp; Asia)</h2>
      </div>
      <p class="sec-head__desc">Proven liquid-cooled BESS deployments across European industrial parks, South Asian PV-diesel microgrids, and Eastern European communities.</p>
    </div>

    <div class="cases-grid-3">
      <div class="case-card">
        <div class="case-card__imgbox">
          <img src="${caseUrl("case_01_bulgaria.jpg")}" alt="Bulgaria 4.3MWh" />
          <span class="case-card__loc">Europe · Bulgaria</span>
          <span class="case-card__date">2025.07</span>
        </div>
        <div class="case-card__body">
          <div>
            <div class="case-card__title">4.3 MWh Industrial Park Peak-Shaving &amp; Backup</div>
            <table class="case-meta-table">
              <tr><td>Capacity</td><td>4.3 MWh (18 × 241 kWh outdoor liquid-cooled cabinets)</td></tr>
              <tr><td>Grid Tie</td><td>400 V low-voltage grid connection</td></tr>
              <tr><td>Scenario</td><td>Factory tariff arbitrage &amp; critical production backup</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">Modular multi-cabinet array tailored to EU industrial peak-valley tariff spreads while securing uninterrupted factory power.</div>
        </div>
      </div>

      <div class="case-card">
        <div class="case-card__imgbox">
          <img src="${caseUrl("case_02_bangladesh.jpg")}" alt="Bangladesh 1MW/2MWh" />
          <span class="case-card__loc">South Asia · Bangladesh</span>
          <span class="case-card__date">2023.11</span>
        </div>
        <div class="case-card__body">
          <div>
            <div class="case-card__title">1 MW / 2 MWh Factory PV-Diesel-BESS Microgrid</div>
            <table class="case-meta-table">
              <tr><td>Capacity</td><td>1 MW / 2 MWh containerized liquid-cooled BESS (1 unit)</td></tr>
              <tr><td>Grid Tie</td><td>400 V integration with rooftop PV &amp; diesel gensets</td></tr>
              <tr><td>Scenario</td><td>Industrial backup power &amp; diesel fuel reduction</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">Hybrid PV + BESS + diesel microgrid stabilizes weak-grid factory operations while cutting diesel consumption and emissions.</div>
        </div>
      </div>

      <div class="case-card">
        <div class="case-card__imgbox">
          <img src="${caseUrl("case_03_belarus.jpg")}" alt="Belarus 200kW/744kWh" />
          <span class="case-card__loc">E. Europe · Belarus</span>
          <span class="case-card__date">2023.11</span>
        </div>
        <div class="case-card__body">
          <div>
            <div class="case-card__title">200 kW / 744 kWh Residential Building PV-BESS</div>
            <table class="case-meta-table">
              <tr><td>Capacity</td><td>200 kW / 744 kWh outdoor liquid-cooled BESS</td></tr>
              <tr><td>Grid Tie</td><td>400 V connection paired with 150 kW solar PV</td></tr>
              <tr><td>Scenario</td><td>Residential building solar self-consumption &amp; supply</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">Engineered for cold Eastern European winters, maximizing on-site solar utilization for reliable multi-unit residential power.</div>
        </div>
      </div>
    </div>
  </div>
  ${footerNum("15/16")}
</section>

<!-- ==================== P13: OVERSEAS CASES PART 2 + CORE ADVANTAGES ==================== -->
<section class="page">
  ${headerBar(false)}
  <div class="content-pad">
    <div class="sec-head">
      <div>
        <div class="sec-head__kicker">GLOBAL DEPLOYMENT CASES · PART 02 &amp; SERVICE PROMISE</div>
        <h2 class="sec-head__title">Overseas BESS <span>Cases</span> (Africa &amp; Middle East) &amp; Assurance</h2>
      </div>
      <p class="sec-head__desc">Delivering dependable anti-loadshedding power in Africa and high-ambient MW-scale industrial PV-storage in the Middle East.</p>
    </div>

    <div class="cases-grid-2">
      <div class="case-wide">
        <div class="case-wide__img">
          <img src="${caseUrl("case_04_south_africa.jpg")}" alt="South Africa 500kW/964kWh" />
          <span class="case-card__loc">Africa · South Africa</span>
          <span class="case-card__date">2024.06</span>
        </div>
        <div class="case-wide__body">
          <div>
            <div class="case-card__title">500 kW / 964 kWh Community PV-BESS</div>
            <table class="case-meta-table">
              <tr><td>Capacity</td><td>500 kW / 964 kWh liquid-cooled BESS</td></tr>
              <tr><td>Grid Tie</td><td>400 V low-voltage grid tie</td></tr>
              <tr><td>Scenario</td><td>Residential complex solar storage &amp; outage backup</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">Directly addresses frequent grid outages, turning daytime solar into quiet, zero-emission 24/7 community power.</div>
        </div>
      </div>

      <div class="case-wide">
        <div class="case-wide__img">
          <img src="${caseUrl("case_05_yemen.jpg")}" alt="Yemen 1.5MW/3.6MWh" />
          <span class="case-card__loc">Middle East · Yemen</span>
          <span class="case-card__date">2025.09</span>
        </div>
        <div class="case-wide__body">
          <div>
            <div class="case-card__title">1.5 MW / 3.6 MWh Industrial PV-Storage</div>
            <table class="case-meta-table">
              <tr><td>Capacity</td><td>3 × 500 kW / 1.2 MWh paired with 1.1 MWp PV</td></tr>
              <tr><td>Grid Tie</td><td>400 V industrial distribution tie</td></tr>
              <tr><td>Scenario</td><td>Peak arbitrage, PV smoothing &amp; heavy-load backup</td></tr>
            </table>
          </div>
          <div class="case-card__highlight">Precision liquid cooling tames harsh Middle East heat, unlocking MW-scale solar absorption for continuous factory loads.</div>
        </div>
      </div>
    </div>

    <div class="hezhu-circles">
      <div class="hezhu-circles__lead">
        <h3>Storage Expertise.<br/>Manufacturing Depth.<br/><span>Built Around You.</span></h3>
        <p>Focused on every technical and compliance detail that protects your overseas delivery.</p>
      </div>
      <div class="circle-item">
        <div class="circle-badge">
          <strong>Tailored</strong>
          <span>Per Site</span>
        </div>
        <div class="circle-text">Site-specific sizing matched to local grids, tariffs, climate, and load profiles.</div>
      </div>
      <div class="circle-item">
        <div class="circle-badge">
          <strong>Layered</strong>
          <span>QC Audit</span>
        </div>
        <div class="circle-text">Milestone tests, aging records, and multi-party inspection traceability before dispatch.</div>
      </div>
      <div class="circle-item">
        <div class="circle-badge">
          <strong>On-Time</strong>
          <span>Delivery</span>
        </div>
        <div class="circle-text">Multi-base scheduling plus complete Class 9 export documentation for smooth clearance.</div>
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
    <div class="back-vision-cn">Harmony · Symbiosis · Moving Forward</div>
    <div class="back-vision-en">Powering a Resilient Zero-Carbon Future Together</div>
    <p class="back-vision-sub">In the global transition toward carbon neutrality, MIDUI ENERGY combines full-chain supply coordination with China's joint smart manufacturing strength—helping distributors, EPCs, and industry partners turn energy users into resilient green-power stakeholders.</p>
  </div>

  <div class="back-bottom">
    <div class="back-company">
      <h4>Midui Energy Technology Co., Ltd.</h4>
      <div class="en-name">MIDUI ENERGY · Glacier-Grade Energy Storage</div>
      <p>
        Address: Room 725, 7/F, Jianshe Building, No. 76 Dongting Road, TEDA, Tianjin, China<br/>
        Website: www.midui-energy.com<br/>
        Business Hours: Monday – Friday, 08:30 – 18:00 (GMT+8)
      </p>
    </div>

    <div class="back-contacts">
      <strong>Business &amp; Engineering Inquiries:</strong><br/>
      Vincent (Founder &amp; CEO)<br/>
      <span style="white-space:nowrap;">Tel / WhatsApp: +86-137-5279-1737 · vincent@midui-energy.com</span><br/>
      Adam Wang (Managing Director)<br/>
      <span style="white-space:nowrap;">Tel: +86-137-0208-4429 · adam@midui-energy.com</span>
    </div>

    <div class="back-qr">
      <div class="back-qr__box">
        <img src="${imgUrl("public/images/brand/qr-vincent-whatsapp.png")}" alt="Vincent WhatsApp QR" />
      </div>
      <span>Scan for WhatsApp</span>
    </div>
  </div>
</section>

</body>
</html>`;

const htmlPath = path.join(OUT_DIR, "midui-company-profile-en.html");
fs.writeFileSync(htmlPath, html, "utf8");
console.log("Wrote English HTML:", htmlPath, `(${(html.length / 1024).toFixed(1)} KB)`);
