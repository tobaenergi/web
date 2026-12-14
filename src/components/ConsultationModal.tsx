import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { waLink } from '../constants';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ConsultationModal({ isOpen, onClose }: ConsultationModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const previouslyFocusedRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previouslyFocusedRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Fokus awal ke field pertama.
    const t = window.setTimeout(() => firstFieldRef.current?.focus(), 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      // Focus trap sederhana: Tab tidak boleh keluar dari dialog.
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocusedRef.current instanceof HTMLElement) {
        previouslyFocusedRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="consultation-modal-title"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl relative"
          >
            <div className="absolute top-4 right-4">
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup formulir konsultasi"
                className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-6">
              <h3 id="consultation-modal-title" className="text-2xl font-bold text-gray-900 border-b border-toba-light/20 pb-4 inline-block">Konsultasi Gratis</h3>
              <p className="mt-2 text-sm text-gray-600">Isi formulir di bawah ini untuk terhubung dengan pakar energi kami via WhatsApp.</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const name = formData.get('name');
              const phone = formData.get('phone');
              const message = formData.get('message');

              const rawText = `Halo Toba Energi,\n\nNama saya ${name} (${phone}).\n\n${message}`;
              window.open(waLink(rawText), '_blank', 'noopener,noreferrer');
              onClose();
            }}>
              <div className="space-y-5">
                <div>
                  <label htmlFor="consultation-name" className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                  <input
                    ref={firstFieldRef}
                    type="text"
                    id="consultation-name"
                    name="name"
                    autoComplete="name"
                    required
                    className="block w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-toba-dark focus:bg-white focus:outline-none focus:ring-1 focus:ring-toba-dark transition-colors"
                    placeholder="Masukkan nama Anda"
                  />
                </div>

                <div>
                  <label htmlFor="consultation-phone" className="block text-sm font-medium text-gray-700 mb-1">Nomor WhatsApp</label>
                  <input
                    type="tel"
                    id="consultation-phone"
                    name="phone"
                    autoComplete="tel"
                    inputMode="tel"
                    pattern="[0-9+\\s\\-]{9,16}"
                    title="Masukkan nomor WhatsApp yang valid, contoh 08123456789"
                    required
                    className="block w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-toba-dark focus:bg-white focus:outline-none focus:ring-1 focus:ring-toba-dark transition-colors"
                    placeholder="Contoh: 08123456789"
                  />
                </div>

                <div>
                  <label htmlFor="consultation-message" className="block text-sm font-medium text-gray-700 mb-1">Pesan / Pertanyaan</label>
                  <textarea
                    id="consultation-message"
                    name="message"
                    rows={3}
                    required
                    className="block w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-toba-dark focus:bg-white focus:outline-none focus:ring-1 focus:ring-toba-dark transition-colors resize-none"
                    placeholder="Ceritakan kebutuhan energi Anda..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="mt-2 w-full flex items-center justify-center gap-2 rounded-full bg-toba-dark px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-toba-light hover:-translate-y-0.5 hover:shadow-md"
                >
                  Kirim via WhatsApp
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
