import type { APIRoute } from 'astro';
import {
  getAboutContent,
  getAllBlogPosts,
  getAllCases,
  getAllProducts,
  getSiteConfig,
} from '@/lib/content';
import {
  CATEGORY_COMPARISON_MATRIX,
  PRODUCT_PORTFOLIO,
  buildProductFaqs,
  extractProductQuickFacts,
  getBaseUrl,
  getProductCertifications,
  getProductClassification,
  getSiteLastUpdated,
} from '@/lib/geo';

export const GET: APIRoute = () => {
  const site = getSiteConfig();
  const about = getAboutContent();
  const products = getAllProducts();
  const cases = getAllCases();
  const posts = getAllBlogPosts();
  const baseUrl = getBaseUrl(site);
  const updated = getSiteLastUpdated(site);

  const payload = {
    schemaVersion: '1.0',
    ...(updated ? { generatedAt: updated } : {}),
    productPortfolio: `${products.length} product lines covering ${PRODUCT_PORTFOLIO}.`,
    caseCoverage: 'Representative B2B deployment profiles',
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
      certifications: about.certifications,
    },
    categories: site.productCategories.map((c) => ({
      ...c,
      url: `${baseUrl}/products/?category=${c.slug}`,
    })),
    comparisonMatrix: CATEGORY_COMPARISON_MATRIX,
    products: products.map((p) => ({
      slug: p.slug,
      model: p.model,
      category: p.category,
      categoryLabel: p.categoryLabel,
      ...getProductClassification(p),
      certifications: getProductCertifications(p),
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
      results: c.results,
      relatedProductUrl: c.relatedProductSlug ? `${baseUrl}/products/${c.relatedProductSlug}/` : null,
    })),
    faqs: site.geo?.faqs || [],
    insights: posts.map((post) => ({
      slug: post.slug,
      title: post.title,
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
