import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

const siteConfigPath = path.resolve('./site-content/site.json');
const siteConfig = JSON.parse(fs.readFileSync(siteConfigPath, 'utf-8'));

export default defineConfig({
  site: siteConfig.siteUrl || 'https://example.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin'),
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date(),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
