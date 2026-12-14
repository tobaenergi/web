import React, { useState, useEffect, Suspense, lazy, Component, type ReactNode } from 'react';
import { Phone, MapPin, Mail, Instagram, Linkedin, Menu, X } from 'lucide-react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import {
  ADDRESS_SHORT,
  EMAIL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  PHONE_DISPLAY,
  waLink,
} from './constants';

import Home from './pages/Home';
const Layanan = lazy(() => import('./pages/Layanan'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const TentangKami = lazy(() => import('./pages/TentangKami'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const NotFound = lazy(() => import('./pages/NotFound'));

const NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/layanan', label: 'Layanan', end: false },
  { to: '/portfolio', label: 'Portfolio', end: false },
  { to: '/tentang-kami', label: 'Tentang Kami', end: false },
  { to: '/blog', label: 'Blog & Edukasi', end: false },
] as const;

/** Link footer "Layanan PLTS" menunjuk ke kartu/bagian yang bersangkutan di /layanan. */
const FOOTER_SERVICE_LINKS = [
  { to: '/layanan#sistem-on-grid', label: 'PLTS On-Grid' },
  { to: '/layanan#sistem-off-grid', label: 'PLTS Off-Grid' },
  { to: '/layanan#sistem-hybrid', label: 'PLTS Hybrid' },
  { to: '/layanan#konsultasi', label: 'Konsultasi & Perencanaan' },
] as const;

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = hash.slice(1);
    const findTarget = () => document.getElementById(id);
    const immediate = findTarget();
    if (immediate) {
      immediate.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    // Halaman tujuan bisa masih lazy-loading: tunggu elemennya muncul
    // (maks. 3 detik), baru gulir. Kegagalan akhir → kembali ke atas.
    let done = false;
    const tryScroll = () => {
      const el = findTarget();
      if (el && !done) {
        done = true;
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        observer.disconnect();
      }
    };
    const observer = new MutationObserver(tryScroll);
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = window.setTimeout(() => {
      if (!done) {
        done = true;
        observer.disconnect();
        window.scrollTo(0, 0);
      }
    }, 3000);
    return () => {
      done = true;
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [pathname, hash]);

  return null;
}

/** Jaring pengaman: bila sebuah halaman gagal render, tampilkan pesan ramah — bukan layar kosong. */
class ErrorBoundary extends Component<
  { children: ReactNode; resetKey?: string },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { resetKey?: string }): void {
    // Navigasi ke rute lain memulihkan halaman dari keadaan error.
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  componentDidCatch(error: unknown): void {
    console.error('[App] Render error:', error);
  }
  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <section className="mx-auto max-w-2xl px-6 py-32 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Terjadi kendala teknis</h1>
          <p className="mt-4 text-gray-600">
            Maaf, halaman ini gagal dimuat. Silakan muat ulang atau kembali ke beranda.
          </p>
          <a
            href="/"
            className="mt-8 inline-flex rounded-full bg-toba-dark px-6 py-3 text-sm font-semibold text-white hover:bg-toba-light"
          >
            Kembali ke Beranda
          </a>
        </section>
      );
    }
    return this.props.children;
  }
}

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // Tutup menu mobile setiap pindah halaman.
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const desktopLink = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors relative group ${isActive ? 'text-toba-dark' : 'text-gray-500 hover:text-toba-dark'}`;
  const underline = (active: boolean) =>
    `absolute -bottom-1 left-0 w-full h-[2px] transition-transform origin-left duration-300 ${active ? 'scale-x-100 bg-toba-dark' : 'scale-x-0 bg-toba-light group-hover:scale-x-100'}`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        <div className="flex items-center">
          <Link to="/" className="flex items-center" aria-label="Toba Energi Nusajaya — Beranda">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="cursor-pointer"
            >
              <picture>
                <source srcSet="/images/logo.webp" type="image/webp" />
                <img
                  src="/images/logo.png"
                  alt="Logo PT Toba Energi Nusajaya - Jasa Pasang Panel Surya"
                  width={182}
                  height={40}
                  className="h-10 w-auto object-contain transition-shadow hover:drop-shadow-lg"
                />
              </picture>
            </motion.div>
          </Link>
        </div>

        {/* Navigation Desktop */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Navigasi utama">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={desktopLink}>
              {({ isActive }) => (
                <>
                  {link.label}
                  <span className={underline(isActive)} />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Action Desktop */}
        <div className="flex items-center gap-4">
          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center justify-center rounded-full bg-toba-dark px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-toba-light hover:-translate-y-0.5 hover:shadow-lg md:flex gap-2"
          >
            <Phone className="h-4 w-4" />
            Hubungi Kami
          </a>
          <button
            className="md:hidden text-toba-dark p-2 -mr-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-gray-100 bg-white"
          >
            <nav className="flex flex-col space-y-4 px-6 py-6 pb-8" aria-label="Navigasi mobile">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `text-base font-medium ${isActive ? 'text-toba-dark' : 'text-gray-600'}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="pt-4 mt-2 border-t border-gray-50">
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center rounded-full bg-toba-dark px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-toba-light gap-2"
                >
                  <Phone className="h-4 w-4" />
                  Hubungi Kami
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-toba-dark pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-4 lg:gap-8">
          {/* Brand & Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
               <span className="text-2xl font-bold tracking-tight text-white">PT. Toba Energi Nusajaya</span>
            </div>
            <p className="text-white/80 text-sm leading-relaxed mb-8 text-pretty">
              Membumikan transisi energi nusantara. Kami berkomitmen memberikan solusi panel surya yang andal, jujur, dan mudah diakses untuk masa depan bersinar.
            </p>
            <div className="flex gap-4">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-toba-light hover:text-toba-dark transition-colors" aria-label="Instagram Toba Energi">
                <Instagram className="h-4 w-4" />
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-toba-light hover:text-toba-dark transition-colors" aria-label="LinkedIn Toba Energi">
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-white font-semibold mb-6">Perusahaan</h3>
            <ul className="space-y-4">
              <li><Link to="/tentang-kami" className="text-white/70 hover:text-white hover:translate-x-1 transition-all duration-200 text-sm block">Tentang Kami</Link></li>
              <li><Link to="/portfolio" className="text-white/70 hover:text-white hover:translate-x-1 transition-all duration-200 text-sm block">Portfolio Proyek</Link></li>
              <li><Link to="/blog" className="text-white/70 hover:text-white hover:translate-x-1 transition-all duration-200 text-sm block">Blog & Artikel</Link></li>
              <li><Link to="/layanan" className="text-white/70 hover:text-white hover:translate-x-1 transition-all duration-200 text-sm block">Paket Layanan</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-6">Layanan PLTS</h3>
            <ul className="space-y-4">
              {FOOTER_SERVICE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-white/70 hover:text-white hover:translate-x-1 transition-all duration-200 text-sm block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-6">Kantor & Kontak</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-4">
                <MapPin className="h-5 w-5 text-toba-accent shrink-0 mt-0.5" />
                <span className="text-white/70 text-sm leading-relaxed">{ADDRESS_SHORT}</span>
              </li>
              <li className="flex items-center gap-4">
                <Phone className="h-5 w-5 text-toba-accent shrink-0" />
                <a href={waLink()} target="_blank" rel="noopener noreferrer" className="text-white/70 text-sm hover:text-white transition-colors">{PHONE_DISPLAY}</a>
              </li>
              <li className="flex items-center gap-4">
                <Mail className="h-5 w-5 text-toba-accent shrink-0" />
                <a href={`mailto:${EMAIL}`} className="text-white/70 text-sm hover:text-white transition-colors">{EMAIL}</a>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-20 border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/80 text-sm text-center md:text-left">
            &copy; {new Date().getFullYear()} PT Toba Energi Nusajaya. Hak Cipta Dilindungi.
          </p>
          <div className="flex gap-6">
            <Link to="/tentang-kami" className="text-white/80 hover:text-white text-sm transition-colors">Tentang Kami</Link>
            <Link to="/layanan" className="text-white/80 hover:text-white text-sm transition-colors">Layanan PLTS</Link>
            <Link to="/blog" className="text-white/80 hover:text-white text-sm transition-colors">Blog Edukasi</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Site() {
  const { pathname } = useLocation();
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white selection:bg-toba-light/20 selection:text-toba-dark">
        <Navbar />
        <main>
          <ErrorBoundary resetKey={pathname}>
            <Suspense fallback={<div className="min-h-[50vh] bg-white flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-toba-dark border-t-transparent animate-spin" /></div>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/layanan" element={<Layanan />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/tentang-kami" element={<TentangKami />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Site />
    </BrowserRouter>
  );
}
