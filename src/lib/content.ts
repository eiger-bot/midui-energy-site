import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const CONTENT_ROOT = path.resolve('./site-content');

export interface SiteConfig {
  siteUrl: string;
  brandName: string;
  companyFullName: string;
  tagline: string;
  logoLight: string;
  logoDark: string;
  favicon: string;
  defaultSeo: {
    title: string;
    description: string;
    keywords: string;
    ogImage: string;
  };
  contact: {
    email: string;
    secondaryEmail?: string;
    phone: string;
    whatsapp: string;
    whatsappMessage: string;
    wechatId: string;
    wechatQrImage: string;
    address: string;
    workingHours: string;
    googleMapsEmbedUrl: string;
    formEndpoint: string;
    web3formsAccessKey: string;
  };
  productCategories: Array<{
    slug: string;
    name: string;
    shortName: string;
    description: string;
  }>;
  footer: {
    aboutText: string;
    certifications: string[];
    copyright: string;
  };
}

export interface HomeContent {
  heroSlides: Array<{
    eyebrow: string;
    title: string;
    subtitle: string;
    image: string;
    imageAlt: string;
    ctaText: string;
    ctaLink: string;
  }>;
  featuredSection: {
    titlePrefix: string;
    titleHighlight: string;
    intro: string;
    cards: Array<{
      title: string;
      description: string;
      image: string;
      imageAlt: string;
      link: string;
    }>;
  };
  companyOverview: {
    titlePrefix: string;
    titleHighlight: string;
    leftParagraph: string;
    rightParagraph: string;
    stats: Array<{ value: string; label: string }>;
  };
  midCta: {
    title: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
    image: string;
    imageAlt: string;
  };
  applicationSection: {
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
  };
  sustainability: {
    title: string;
    description: string;
    ctaText: string;
    ctaLink: string;
    image: string;
    imageAlt: string;
  };
  insightsSection: {
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
  };
}

export interface AboutContent {
  seoTitle: string;
  seoDescription: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerImage: string;
  whoWeAre: {
    titlePrefix: string;
    titleHighlight: string;
    paragraphs: string[];
    factoryImage: string;
    factoryImageAlt: string;
  };
  whatWeDo: {
    titlePrefix: string;
    titleHighlight: string;
    pillars: Array<{ title: string; description: string }>;
  };
  certifications: Array<{ code: string; desc: string }>;
}

export interface ProductItem {
  slug: string;
  order: number;
  category: string;
  categoryLabel: string;
  model: string;
  shortTagline: string;
  image: string;
  imageAlt: string;
  imageCaption?: string;
  seoTitle: string;
  seoDescription: string;
  highlights: string[];
  variants?: {
    headers: string[];
    rows: string[][];
  };
  parameters: Array<{ label: string; value: string }>;
  notes?: string;
}

export interface CaseItem {
  slug: string;
  order: number;
  title: string;
  shortTitle: string;
  location: string;
  image: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  solution: string;
  results: string[];
  relatedProductSlug?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  category: string;
  author: string;
  image: string;
  imageAlt: string;
  excerpt: string;
  html: string;
}

function readJson<T>(relativePath: string): T {
  const fullPath = path.join(CONTENT_ROOT, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as T;
}

export function getSiteConfig(): SiteConfig {
  return readJson<SiteConfig>('site.json');
}

export function getHomeContent(): HomeContent {
  return readJson<HomeContent>('home.json');
}

export function getAboutContent(): AboutContent {
  return readJson<AboutContent>('about.json');
}

export function getAllProducts(): ProductItem[] {
  const dir = path.join(CONTENT_ROOT, 'products');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8')) as ProductItem)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export function getAllCases(): CaseItem[] {
  const dir = path.join(CONTENT_ROOT, 'cases');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8')) as CaseItem)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    data[key] = val;
  }
  return { data, body: match[2].trim() };
}

export function getAllBlogPosts(): BlogPost[] {
  const dir = path.join(CONTENT_ROOT, 'blog');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf-8');
      const { data, body } = parseFrontmatter(raw);
      const slug = data.slug || file.replace(/\.md$/, '');
      const html = marked.parse(body, { async: false }) as string;
      return {
        slug,
        title: data.title || slug,
        date: data.date || '2026-01-01',
        category: data.category || 'Insights',
        author: data.author || 'Engineering Team',
        image: data.image || '/images/banners/banner-forest-cta.jpg',
        imageAlt: data.imageAlt || data.title || slug,
        excerpt: data.excerpt || '',
        html,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
