"use client";

import { useEffect, useRef } from "react";

type RevealOptions = {
  /** Proporsi elemen yang terlihat sebelum animasi jalan. Default 0.15. */
  threshold?: number;
  /** Delay (ms) sebelum animasi jalan. */
  delay?: number;
};

/**
 * Menambahkan class `reveal-in` saat elemen masuk viewport (scroll reveal).
 * Elemen harus sudah punya class `reveal` di markup awal.
 */
export function useReveal<T extends HTMLElement>(options: RevealOptions = {}) {
  const { threshold = 0.15, delay = 0 } = options;
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            timer = setTimeout(() => {
              target.classList.add("reveal-in");
            }, delay);
            observer.unobserve(target);
          }
        });
      },
      { threshold },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [threshold, delay]);

  return ref;
}
