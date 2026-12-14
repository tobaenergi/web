import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { SEO } from '../components/SEO';

export default function NotFound({ canonicalPath = '/404' }: { canonicalPath?: string }) {
  return (
    <>
      <SEO
        title="Halaman Tidak Ditemukan"
        description="Halaman yang Anda cari tidak tersedia di situs PT Toba Energi Nusajaya."
        canonicalPath={canonicalPath}
        noindex
      />
      <section className="mx-auto flex max-w-2xl flex-col items-center px-6 py-32 text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-toba-accent text-toba-dark">
          <Compass className="h-8 w-8" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-widest text-toba-light">404</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-900">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-4 text-gray-600">
          Tautan yang Anda buka mungkin sudah berpindah atau tidak pernah ada.
          Silakan kembali ke beranda atau jelajahi layanan kami.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-toba-dark px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-toba-light"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
          </Link>
          <Link
            to="/layanan"
            className="inline-flex items-center gap-2 rounded-full border border-toba-dark px-6 py-3 text-sm font-semibold text-toba-dark transition-colors hover:bg-toba-accent"
          >
            Lihat Layanan
          </Link>
        </div>
      </section>
    </>
  );
}
