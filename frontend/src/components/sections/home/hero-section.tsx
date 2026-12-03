"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getHeroSlides, type HeroSlide } from "@/lib/api/queries";
import { useReveal } from "@/hooks/use-reveal";

const SLIDE_INTERVAL_MS = 6000;

const FALLBACK_HEADLINE = (
  <>
    Pusat Inovasi
    <br />
    &amp; Kolaborasi
    <br />
    Mahasiswa Informatika
  </>
);

const FALLBACK_DESCRIPTION =
  "Wadah bagi mahasiswa Informatika untuk berkarya, berkolaborasi, dan bertumbuh melalui program kerja, pelatihan, serta kompetisi yang berdampak.";

export default function HeroSection({
}: Record<string, never> = {}) {
  const copyRef = useReveal<HTMLDivElement>();

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let mounted = true;
    getHeroSlides(10)
      .then((data) => {
        if (!mounted) return;
        setSlides(data);
        setActive(0);
      })
      .catch(() => {
        /* biarkan fallback konten statis jika API gagal */
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const advance = useCallback(() => {
    setActive((prev) => (prev + 1) % Math.max(slides.length, 1));
  }, [slides.length]);

  // Auto-slide hanya berjalan bila ada lebih dari 1 slide.
  useEffect(() => {
    if (slides.length <= 1) return;
    timerRef.current = setInterval(advance, SLIDE_INTERVAL_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [slides.length, advance]);

  const current = slides[active] ?? null;
  const backgroundImage = current?.gambar;

  return (
    <section aria-labelledby="hero-title" className="hero" id="beranda">
      <div
        aria-hidden="true"
        className="hero-bg"
        style={
          backgroundImage
            ? { backgroundImage: `url("${backgroundImage}")` }
            : undefined
        }
      />

      {/* Overlay konten (title/deskripsi) yang ikut berganti tiap slide */}
      <div ref={copyRef} className="hero-copy reveal">
        <p className="eyebrow-pill">Himpunan Mahasiswa Informatika</p>

        <h1 id="hero-title">
          {current?.judul ? (
            current.judul
          ) : !loading ? (
            FALLBACK_HEADLINE
          ) : (
            "Himpunan Mahasiswa Informatika"
          )}
        </h1>

        <p className="hero-description">
          {current?.deskripsi_singkat
            ? current.deskripsi_singkat
            : !loading
              ? FALLBACK_DESCRIPTION
              : "Memuat…"}
        </p>

        <div className="hero-actions">
          <a className="button button-primary" href="#program-kerja">
            Eksplorasi Proker <span aria-hidden="true">→</span>
          </a>
        </div>

        {/* Indicator slide (muncul jika lebih dari satu slide) */}
        {slides.length > 1 && (
          <div className="hero-slide-dots" role="tablist" aria-label="Pilih slide">
            {slides.map((slide, index) => (
              <button
                aria-label={`Tampilkan slide ${index + 1}`}
                aria-selected={index === active}
                className={index === active ? "is-active" : ""}
                key={slide.id_hero_slide}
                onClick={() => setActive(index)}
                role="tab"
                type="button"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
