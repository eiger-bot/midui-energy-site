import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { contentSlug, isContentDate, parseFrontmatter } from './content-source.mjs';
import type { FactoryCity } from '@/data/china-map';

const CONTENT_ROOT = path.resolve('./site-content');

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SiteGeoConfig {
  foundingLocation?: string;
  areaServed?: string[];
  knowsAbout?: string[];
  sameAs?: string[];
  lastUpdated?: string;
  faqs?: FaqItem[];
}

export interface TeamContactItem {
  role: string;
  roleFull: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email: string;
  wechatQr: string;
  whatsappQr?: string;
}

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
    ogImageAlt?: string;
  };
  contact: {
    email: string;
    secondaryEmail?: string;
    phone: string;
    secondaryPhone?: string;
    whatsapp: string;
    secondaryWhatsapp?: string;
    whatsappMessage: string;
    wechatId: string;
    wechatQrImage: string;
    teamContacts?: TeamContactItem[];
    address: string;
    streetAddress?: string;
    workingHours: string;
    googleMapsEmbedUrl: string;
    formEndpoint: string;
    web3formsAccessKey: string;
    secondaryWeb3formsAccessKey?: string;
  };
  analytics?: {
    gaMeasurementId?: string;
    enableSelfHosted?: boolean;
    collectEndpoint?: string;
    statsEndpoint?: string;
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
  geo?: SiteGeoConfig;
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
    secondaryCtaText: string;
    secondaryCtaLink: string;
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
      group: 'core-bess' | 'lto-cold' | 'supercap' | 'subsea-cells';
      metrics?: string[];
      badge: string;
      ctaText: string;
    }>;
  };
  companyOverview: {
    titlePrefix: string;
    titleHighlight: string;
    leftParagraph: string;
    rightParagraph: string;
    stats: Array<{ value: string; label: string }>;
  };
  applicationSection: {
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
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
  workshopGallery?: {
    titlePrefix: string;
    titleHighlight: string;
    subtitle: string;
    photos: Array<{
      src: string;
      alt: string;
      title: string;
      caption: string;
    }>;
  };
  whatWeDo: {
    titlePrefix: string;
    titleHighlight: string;
    pillars: Array<{ title: string; description: string }>;
  };
  certifications: Array<{ code: string; desc: string }>;
}

interface FactoryPhoto {
  src: string;
  alt: string;
  caption: string;
}

type FactoryCardId = 'tianjin' | 'guangdong' | 'shandong';

type FactoryMapNode<Id extends FactoryCity> = {
  id: Id;
  name: string;
  markerType: Id extends 'tianjin' ? 'red-star' : 'blue-node';
  mapLabel: Capitalize<Id>;
} & (Id extends FactoryCardId ? { cardId: Id } : { cardId?: never });

interface JointBase<Id extends FactoryCardId> {
  id: Id;
  name: string;
  regionBadge: string;
  location: string;
  capacity: string;
  introduction: string;
  summary: string;
  images: [FactoryPhoto, FactoryPhoto];
  products: { title: string; href: `/products/${string}/`; models: string }[];
}

export interface JointFactoriesContent {
  updatedDate: string;
  seoTitle: string;
  seoDescription: string;
  title: string;
  subtitle: string;
  networkTitle: string;
  networkIntro: string;
  metrics: { value: string; label: string }[];
  map: {
    title: string;
    description: string;
    inset: string;
    legend: { hub: string; nodes: string; routes: string };
  };
  mapNodes: [
    FactoryMapNode<'tianjin'>,
    FactoryMapNode<'shandong'>,
    FactoryMapNode<'henan'>,
    FactoryMapNode<'anhui'>,
    FactoryMapNode<'guangdong'>,
  ];
  productsTitle: string;
  detailsLink: string;
  bases: [JointBase<'tianjin'>, JointBase<'guangdong'>, JointBase<'shandong'>];
  coordination: {
    title: string;
    steps: { title: string; text: string }[];
    prompt: string;
    contact: string;
    downloads: string;
  };
}

export interface ProductCertification {
  name: string;
  issuedBy: string;
  identification?: string;
}

export interface ProductItem {
  slug: string;
  updatedDate?: string;
  datasheetUrl?: string;
  datasheetLabel?: string;
  relatedProductSlugs?: string[];
  relatedArticleSlugs?: string[];
  relatedCaseSlugs?: string[];
  showCalculatorLink?: boolean;
  manufacturerName?: string;
  order: number;
  category: string;
  categoryLabel: string;
  model: string;
  h1?: string;
  chemistry?: string;
  productTypeLabel?: string;
  // Strings declare standards. Object entries must come from verified certificates.
  certifications?: Array<string | ProductCertification>;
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
  faqs?: FaqItem[];
}

export interface CaseItem {
  slug: string;
  updatedDate?: string;
  evidenceType?: 'verified-deployment' | 'representative-application' | 'engineering-target';
  order: number;
  title: string;
  shortTitle: string;
  location: string;
  image: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  solution: string;
  resultsHeading?: string;
  results: string[];
  relatedProductSlug?: string;
}

export interface BlogPost {
  slug: string;
  seoTitle?: string;
  title: string;
  date: string;
  updatedDate: string;
  category: string;
  author: string;
  image: string;
  imageAlt: string;
  excerpt: string;
  keyTakeaways: string[];
  rawMarkdown: string;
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

export function getJointFactoriesContent(): JointFactoriesContent {
  return readJson<JointFactoriesContent>('joint-factories.json');
}

export function getAllProducts(): ProductItem[] {
  const dir = path.join(CONTENT_ROOT, 'products');
  if (!fs.existsSync(dir)) return [];
  const priority = new Map(getSiteConfig().productCategories.map(({ slug }, index) => [slug, index]));
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const product = readJson<Omit<ProductItem, 'slug'> & { slug?: string }>(`products/${file}`);
      return { ...product, slug: contentSlug(product.slug, path.basename(file, '.json')) };
    })
    .sort((a, b) =>
      (priority.get(a.category) ?? priority.size) - (priority.get(b.category) ?? priority.size)
      || (a.order ?? 99) - (b.order ?? 99)
    );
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

// The product JSON owns these links. Reuse them for return links and machine-readable listings.
export function productsForCase(products: ProductItem[], item: CaseItem) {
  return products.filter((product) =>
    product.slug === item.relatedProductSlug || product.relatedCaseSlugs?.includes(item.slug)
  );
}

export function productsForArticle(products: ProductItem[], post: BlogPost) {
  return products.filter((product) => product.relatedArticleSlugs?.includes(post.slug));
}

export function resolveRelated<T extends { slug: string }>(items: T[], slugs: string[] = []): T[] {
  return slugs.map((slug) => {
    const match = items.find((item) => item.slug === slug);
    if (!match) throw new Error(`Unknown related content slug: ${slug}`);
    return match;
  });
}

export function getAllBlogPosts(): BlogPost[] {
  const dir = path.join(CONTENT_ROOT, 'blog');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf-8');
      const { data, lists, body } = parseFrontmatter(raw);
      const slug = contentSlug(data.slug, path.basename(file, '.md'));
      const html = marked.parse(body, { async: false }) as string;
      const date = data.date;
      if (!isContentDate(date) || (data.updatedDate && !isContentDate(data.updatedDate))) {
        throw new Error(`Check publication and update dates in blog/${file}`);
      }
      return {
        slug,
        title: data.title || slug,
        seoTitle: data.seoTitle,
        date,
        updatedDate: data.updatedDate || date,
        category: data.category || 'Insights',
        author: data.author || 'Engineering Team',
        image: data.image || '/images/banners/banner-forest-cta.jpg',
        imageAlt: data.imageAlt || data.title || slug,
        excerpt: data.excerpt || '',
        keyTakeaways: lists.takeaways || [],
        rawMarkdown: body,
        html,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
