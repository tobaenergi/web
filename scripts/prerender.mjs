/**
 * Prerender meta per-rute untuk SPA di Netlify.
 *
 * Mengapa: situs ini CSR, jadi scraper (WhatsApp/Facebook/LinkedIn) dan
 * crawler non-JS hanya membaca meta statis di index.html. Script ini
 * berjalan SETELAH `vite build`, lalu membuat salinan index.html per rute
 * dengan <title>, description, canonical, dan OG yang benar, serta
 * menerapkan meta Beranda langsung ke dist/index.html. Konten halaman
 * tetap di-render React di browser seperti biasa.
 *
 * Sumber data TUNGGAL (tidak ada salinan manual di file ini):
 *  - src/data/pageMeta.ts   → meta halaman statis
 *  - src/data/blogPosts.ts  → meta artikel (slug/title/metaDescription/image)
 *  - src/constants.ts       → DOMAIN & suffix nama situs
 * File-file TS tersebut dimuat apa adanya dengan bantuan esbuild
 * (dependensi dev langsung), di-transpile ke ESM lalu diimpor.
 * Bila data tidak lengkap/duplikat, build GAGAL keras — bukan diam-diam.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const templatePath = join(dist, 'index.html');

if (!existsSync(templatePath)) {
  console.error('[prerender] dist/index.html tidak ditemukan — jalankan vite build dulu.');
  process.exit(1);
}

async function loadTsModule(relativePath) {
  const source = readFileSync(join(root, relativePath), 'utf8');
  const { code } = transformSync(source, { loader: 'ts', format: 'esm' });
  const url = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
  return import(url);
}

const { PAGE_META } = await loadTsModule('src/data/pageMeta.ts');
const { blogPosts } = await loadTsModule('src/data/blogPosts.ts');
const { DOMAIN, SITE_SHORT_SUFFIX: SUFFIX } = await loadTsModule('src/constants.ts');

const template = readFileSync(templatePath, 'utf8');

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Cerminkan logika judul SEO.tsx: buang suffix lama, lalu tambahkan sekali. */
function fullTitleOf(title) {
  const clean = String(title).replace(new RegExp(`\\s*\\|\\s*${SUFFIX}\\s*$`), '').trim();
  return clean ? `${clean} | ${SUFFIX}` : `Toba Energi Nusajaya`;
}

function withMeta(html, { title, description, keywords, canonicalPath, ogImage, ogType = 'website' }) {
  const fullTitle = fullTitleOf(title);
  const canonical = `${DOMAIN}${canonicalPath}`;
  const image = ogImage.startsWith('http') ? ogImage : `${DOMAIN}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`;
  let out = html.replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(fullTitle)}</title>`);

  const setMeta = (attr, key, content) => {
    const tag = `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;
    const re = new RegExp(`<meta\\s+${attr}="${key}"[^>]*>`);
    out = re.test(out) ? out.replace(re, tag) : out.replace('</head>', `    ${tag}\n  </head>`);
  };
  setMeta('name', 'description', description);
  if (keywords) setMeta('name', 'keywords', keywords);
  setMeta('property', 'og:title', fullTitle);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonical);
  setMeta('property', 'og:type', ogType);
  setMeta('property', 'og:image', image);
  setMeta('name', 'twitter:title', fullTitle);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', image);

  const canonicalTag = `<link rel="canonical" href="${escapeHtml(canonical)}" />`;
  out = /<link rel="canonical"[^>]*>/.test(out)
    ? out.replace(/<link rel="canonical"[^>]*>/, canonicalTag)
    : out.replace('</head>', `    ${canonicalTag}\n  </head>`);
  return out;
}

// ---- Validasi sumber data: gagal keras bila tidak lengkap ----
const errors = [];
const pageRoutes = Object.entries(PAGE_META).map(([path, meta]) => ({ path, ...meta }));
if (!PAGE_META['/']) errors.push('PAGE_META tidak memiliki rute "/"');
for (const r of pageRoutes) {
  if (!r.title?.trim()) errors.push(`PAGE_META ${r.path}: title kosong`);
  if (!r.description?.trim()) errors.push(`PAGE_META ${r.path}: description kosong`);
}

const seenSlugs = new Set();
const blogRoutes = blogPosts.map((post) => {
  if (!post.slug?.trim()) errors.push('blogPost tanpa slug');
  if (seenSlugs.has(post.slug)) errors.push(`slug blog duplikat: ${post.slug}`);
  seenSlugs.add(post.slug);
  if (!post.title?.trim()) errors.push(`blogPost ${post.slug}: title kosong`);
  if (!post.metaDescription?.trim()) errors.push(`blogPost ${post.slug}: metaDescription kosong`);
  return {
    path: `/blog/${post.slug}`,
    title: post.title,
    description: post.metaDescription,
    keywords: post.keywords,
    ogImage: post.image || '/images/logo.png',
    ogType: 'article',
  };
});

if (errors.length > 0) {
  console.error('[prerender] Data meta tidak valid, build dibatalkan:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

// ---- Tulis halaman ----
let homeWritten = false;
let count = 0;
for (const route of pageRoutes) {
  const html = withMeta(template, route);
  if (route.path === '/') {
    writeFileSync(templatePath, html);
    homeWritten = true;
    continue;
  }
  const dir = join(dist, route.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  count += 1;
}
for (const route of blogRoutes) {
  const html = withMeta(template, route);
  const dir = join(dist, route.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  count += 1;
}
if (!homeWritten) {
  console.error('[prerender] Meta Beranda tidak diterapkan.');
  process.exit(1);
}

// ---- Sitemap digenerate dari sumber yang sama (menimpa salinan public/) ----
const SITEMAP_HINTS = {
  '/': { changefreq: 'weekly', priority: '1.0' },
  '/layanan': { changefreq: 'monthly', priority: '0.9' },
  '/portfolio': { changefreq: 'weekly', priority: '0.8' },
  '/tentang-kami': { changefreq: 'monthly', priority: '0.8' },
  '/blog': { changefreq: 'weekly', priority: '0.9' },
};
const today = new Date().toISOString().slice(0, 10);
const urlEntry = (path, lastmod) => {
  const hint = SITEMAP_HINTS[path] ?? { changefreq: 'monthly', priority: '0.8' };
  return `  <url>\n    <loc>${DOMAIN}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${hint.changefreq}</changefreq>\n    <priority>${hint.priority}</priority>\n  </url>`;
};
const sitemapEntries = [
  ...pageRoutes.map((r) => urlEntry(r.path, today)),
  ...blogPosts.map((p) => urlEntry(`/blog/${p.slug}`, p.publishedDate || today)),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n')}\n</urlset>\n`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
console.log(
  `[prerender] OK: meta Beranda diterapkan + ${count} rute dibuat (${pageRoutes.length - 1} halaman statis, ${blogRoutes.length} artikel).`
);
