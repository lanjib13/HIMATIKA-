"use client";

import { useEffect, useRef } from "react";

/**
 * Menggerakkan latar belakang & konten hero secara paralaks saat halaman di-scroll.
 * Menulis langsung ke CSS custom properties (tanpa React re-render) agar mulus 60fps+.
 */
export function useHeroParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const height = Math.max(rect.height, 1);
      // Progres scroll dari 0 (paling atas) ke 1 (hero selesai terlewati)
      const scrolled = Math.max(0, -rect.top);
      const progress = Math.min(scrolled / height, 1.25);

      el.style.setProperty("--hero-bg-y", `${(scrolled * 0.38).toFixed(1)}px`);
      el.style.setProperty("--hero-copy-y", `${(scrolled * 0.16).toFixed(1)}px`);
      el.style.setProperty(
        "--hero-copy-opacity",
        String(Math.max(0.15, 1 - progress * 0.95).toFixed(3)),
      );
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return ref;
}

/**
 * Efek kedalaman paralaks lembut untuk elemen section saat melintasi viewport.
 * `range` menentukan maksimum pergeseran vertikal (px) dari tengah layar.
 */
export function useSectionParallax<T extends HTMLElement>(range = 24) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // -1 (di bawah layar) -> 0 (tengah layar) -> +1 (di atas layar)
      const center = rect.top + rect.height / 2;
      const normalized = Math.max(-1, Math.min(1, (vh / 2 - center) / vh));
      const offset = normalized * range;

      el.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [range]);

  return ref;
}
