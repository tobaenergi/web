# Toba Energi Nusajaya — Situs Perusahaan

Situs company profile **PT Toba Energi Nusajaya** (jasa instalasi panel surya / PLTS): halaman Beranda, Layanan, Portfolio, Tentang Kami, dan Blog edukasi.

- **Stack:** React 19 + TypeScript + Vite 6 + Tailwind CSS 4 + React Router 7
- **Hosting:** Netlify (terhubung ke repo GitHub ini) — domain `https://tobaenergi.com`
- **Tanpa backend & tanpa environment variable.** Semua konten bersifat statis; form konsultasi meneruskan pesan ke WhatsApp.

## Menjalankan secara lokal

Prasyarat: Node.js 20+

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build produksi

```bash
npm run build      # tsc --noEmit → vite build → scripts/prerender.mjs
npm run preview    # uji hasil build secara lokal
```

Hasil build berada di `dist/`. Selain bundle SPA, `scripts/prerender.mjs` membuat salinan `index.html` per rute (termasuk per artikel blog) dengan `<title>`, meta description, canonical, dan Open Graph yang benar — agar pratinjau tautan di WhatsApp/media sosial dan crawler non-JS menampilkan metadata yang tepat per halaman.

## Deployment (Netlify)

Pengaturan berada di `netlify.toml` (build command `npm run build`, publish `dist`, Node 20) sehingga konfigurasi di dashboard Netlify tidak perlu diubah lagi. SPA fallback ditangani redirect `/* → /index.html` (200); halaman hasil prerender tetap tersaji langsung dari file statisnya.

> Catatan: pastikan TIDAK ada environment variable `GEMINI_API_KEY` yang aktif di dashboard Netlify — kunci tersebut tidak dibutuhkan situs ini dan tidak boleh pernah masuk ke bundle browser.

## Struktur

```
src/
  constants.ts          identitas & kontak perusahaan (sumber tunggal)
  App.tsx               navbar, footer, routing, error boundary
  components/SEO.tsx    meta tag + JSON-LD per halaman
  components/ConsultationModal.tsx
  data/blogPosts.ts     konten blog
  pages/                Home, Layanan, Portfolio, TentangKami, Blog, BlogPost, NotFound
scripts/prerender.mjs   meta prerender per rute setelah build
public/                 robots.txt, sitemap.xml, llms.txt, _redirects, images/
```

## Kontak

- Web: https://tobaenergi.com
- Email: info@tobaenergi.com
- WhatsApp: +62 853 7071 6686
