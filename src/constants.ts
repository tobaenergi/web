/**
 * Satu-satunya sumber kebenaran untuk identitas & kontak perusahaan.
 * Ubah di sini — semua halaman, schema JSON-LD, dan footer ikut berubah.
 */
export const SITE_NAME = 'PT Toba Energi Nusajaya';
export const SITE_SHORT_SUFFIX = 'Toba Energi Nusajaya';
export const DOMAIN = 'https://tobaenergi.com';
export const LOGO_URL = `${DOMAIN}/images/logo.png`;

/** Nomor WhatsApp dalam format internasional tanpa "+" (untuk wa.me). */
export const WA_NUMBER = '6285370716686';
export const PHONE_DISPLAY = '+62 853 7071 6686';
/** Format telepon untuk schema JSON-LD. */
export const PHONE_SCHEMA = '+62-853-7071-6686';
export const EMAIL = 'info@tobaenergi.com';

export const ADDRESS_SHORT =
  'Jl. Raya Kertamaya No. 1, Kertamaya, Bogor Selatan, Kota Bogor, Jawa Barat';
export const ADDRESS_STREET = 'Jl. Raya Kertamaya No. 1, Kertamaya';
export const ADDRESS_LOCALITY = 'Bogor Selatan, Kota Bogor';
export const ADDRESS_REGION = 'Jawa Barat';

export const INSTAGRAM_URL = 'https://www.instagram.com/tobaenergi/';
export const LINKEDIN_URL = 'https://www.linkedin.com/company/toba-energi/';
export const SOCIAL_LINKS = [INSTAGRAM_URL, LINKEDIN_URL];

/** Bangun URL WhatsApp, opsional dengan pesan yang sudah terisi. */
export function waLink(message?: string): string {
  const base = `https://wa.me/${WA_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
