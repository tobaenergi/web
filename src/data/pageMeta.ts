/**
 * Sumber tunggal meta SEO untuk halaman statis.
 *
 * Dipakai oleh:
 *  - komponen <SEO> di tiap halaman (runtime)
 *  - scripts/prerender.mjs (meta statis per rute untuk crawler/scraper)
 *
 * Jangan salin nilai-nilai ini ke tempat lain — ubah di sini saja.
 * Judul ditulis TANPA suffix " | Toba Energi Nusajaya";
 * suffix ditambahkan oleh SEO.tsx / prerender secara konsisten.
 */
export interface PageMeta {
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
}

const LOGO = '/images/logo.png';

export const PAGE_META: Record<string, PageMeta> = {
  '/': {
    title: 'Jasa Pasang Panel Surya Bogor & Jabodetabek | Solusi PLTS Hemat Listrik',
    description:
      'PT Toba Energi Nusajaya menyediakan jasa instalasi panel surya (PLTS) end-to-end terpercaya untuk rumah, bisnis, dan industri di Bogor, Jabodetabek, dan seluruh Indonesia. Garansi 25+ tahun, teknisi tersertifikasi.',
    keywords:
      'jasa pasang panel surya bogor, pasang panel surya jabodetabek, plts atap rumah, jasa instalasi solar panel, biaya pasang solar cell jakarta, kontraktor plts indonesia, toba energi',
    ogImage: LOGO,
  },
  '/layanan': {
    title: 'Layanan Pemasangan PLTS End-to-End | On-Grid, Off-Grid & Hybrid',
    description:
      'Layanan pemasangan panel surya lengkap dari PT Toba Energi Nusajaya: konsultasi, instalasi teknisi bersertifikat ESDM, perizinan SLO PLN, hingga garansi performa 25+ tahun.',
    keywords:
      'layanan pasang panel surya, plts on grid bogor, plts hybrid jakarta, perizinan slo pln panel surya, kontraktor solar panel bekasi, toba energi layanan',
    ogImage: LOGO,
  },
  '/portfolio': {
    title: 'Portofolio Proyek Instalasi Panel Surya',
    description:
      'Dokumentasi proyek instalasi PLTS atap oleh PT Toba Energi Nusajaya di Bekasi, Rancamaya Bogor, Tanjung Priok Jakarta, Sentul, dan kawasan lainnya.',
    keywords:
      'portofolio plts, proyek panel surya bekasi, instalasi plts rancamaya bogor, proyek solar cell jakarta, hasil pasang plts sentul, toba energi portofolio',
    ogImage: LOGO,
  },
  '/tentang-kami': {
    title: 'Tentang Kami | Profil Perusahaan',
    description:
      'Profil PT Toba Energi Nusajaya, pelopor solusi instalasi PLTS atap dan transisi energi terbarukan di Indonesia sejak 2016. Berpengalaman di daerah 3T hingga kawasan residensial & industri Jabodetabek.',
    keywords:
      'tentang toba energi, pt toba energi nusajaya, profil perusahaan plts, kontraktor solar panel indonesia, legalitas toba energi',
    ogImage: LOGO,
  },
  '/blog': {
    title: 'Pusat Edukasi & Artikel Panel Surya',
    description:
      'Panduan lengkap pemasangan panel surya (PLTS atap), cara kerja sistem on-grid & hybrid, regulasi perizinan PLN, dan simulasi penghematan listrik dari PT Toba Energi Nusajaya.',
    keywords:
      'artikel panel surya, panduan plts atap, edukasi energi terbarukan, hemat listrik pln, toba energi blog',
    ogImage: LOGO,
  },
};
