import type { APIRoute } from 'astro';
import {
  getAboutContent,
  getAllBlogPosts,
  getAllCases,
  getAllProducts,
  getSiteConfig,
  productsForArticle,
  productsForCase,
} from '@/lib/content';
import {
  CATEGORY_COMPARISON_MATRIX,
  PRODUCT_PORTFOLIO,
  buildProductFaqs,
  extractProductQuickFacts,
  getBaseUrl,
  getProductCertifications,
  getProductClassification,
  getContentLastUpdated,
} from '@/lib/geo';

export const GET: APIRoute = () => {
  const site = getSiteConfig();
  const about = getAboutContent();
  const products = getAllProducts();
  const cases = getAllCases();
  const posts = getAllBlogPosts();
  const baseUrl = getBaseUrl(site);
  const updated = getContentLastUpdated(site, products, cases, posts);

  const payload = {
    schemaVersion: '1.2',
    downloadsUrl: `${baseUrl}/downloads/`,
    engineeringPages: [{ model: 'MD-CL125-261', url: `${baseUrl}/products/md-cl125-261/`, series: 'md-cl-liquid-ci' }],
    contentUpdatedAt: updated,
    productPortfolio: `${products.length} product lines covering ${PRODUCT_PORTFOLIO}.`,
    caseCoverage: 'Representative engineering schemes and engineering targets. See evidenceType and resultsHeading for each case.',
    organization: {
      brandName: site.brandName,
      companyFullName: site.companyFullName,
      tagline: site.tagline,
      website: `${baseUrl}/`,
      llmsTxt: `${baseUrl}/llms.txt`,
      llmsFullTxt: `${baseUrl}/llms-full.txt`,
      email: site.contact.email,
      secondaryEmail: site.contact.secondaryEmail,
      phone: site.contact.phone,
      address: site.contact.address,
      areaServed: site.geo?.areaServed || ['Global'],
      knowsAbout: site.geo?.knowsAbout || [],
      sameAs: site.geo?.sameAs ?? [],
      standardsToVerify: about.certifications,
      certifications: [],
    },
    categories: site.productCategories.map((c) => ({
      ...c,
      url: `${baseUrl}/products/${c.slug}/`,
    })),
    comparisonMatrix: CATEGORY_COMPARISON_MATRIX,
    products: products.map((p) => ({
      slug: p.slug,
      model: p.model,
      category: p.category,
      categoryLabel: p.categoryLabel,
      ...getProductClassification(p),
      updatedDate: p.updatedDate,
      suppliedBy: site.brandName,
      datasheetUrl: p.datasheetUrl ? `${baseUrl}${p.datasheetUrl}` : null,
      ...(p.manufacturerName?.trim() ? { manufacturerName: p.manufacturerName.trim() } : {}),
      standardsToVerify: getProductCertifications(p),
      certifications: (p.certifications ?? []).filter((entry) => typeof entry === 'object' && entry?.name && entry.issuedBy),
      relatedProductSlugs: p.relatedProductSlugs ?? [],
      relatedArticleSlugs: p.relatedArticleSlugs ?? [],
      relatedCaseSlugs: p.relatedCaseSlugs ?? [],
      showCalculatorLink: p.showCalculatorLink ?? false,
      url: `${baseUrl}/products/${p.slug}/`,
      image: `${baseUrl}${p.image}`,
      shortTagline: p.shortTagline,
      quickFacts: extractProductQuickFacts(p),
      highlights: p.highlights,
      variants: p.variants || null,
      parameters: p.parameters,
      notes: p.notes || null,
      faqs: buildProductFaqs(p, site),
    })),
    cases: cases.map((c) => ({
      slug: c.slug,
      title: c.title,
      location: c.location,
      url: `${baseUrl}/cases/#${c.slug}`,
      summary: c.summary,
      challenge: c.challenge,
      solution: c.solution,
      updatedDate: c.updatedDate,
      evidenceType: c.evidenceType,
      resultsHeading: c.resultsHeading,
      results: c.results,
      relatedProductSlugs: productsForCase(products, c).map((product) => product.slug),
      relatedProductUrl: c.relatedProductSlug ? `${baseUrl}/products/${c.relatedProductSlug}/` : null,
    })),
    faqs: site.geo?.faqs || [],
    insights: posts.map((post) => ({
      slug: post.slug,
      title: post.title,
      relatedProductSlugs: productsForArticle(products, post).map((product) => product.slug),
      url: `${baseUrl}/insights/${post.slug}/`,
      category: post.category,
      author: post.author,
      datePublished: post.date,
      dateModified: post.updatedDate,
      excerpt: post.excerpt,
      keyTakeaways: post.keyTakeaways,
    })),
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
