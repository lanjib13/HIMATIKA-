"use client";

import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getHeroSlides, type HeroSlide } from "@/lib/api/queries";
import { useHeroParallax } from "@/hooks/use-parallax";
import { useReveal } from "@/hooks/use-reveal";

const SLIDE_INTERVAL_MS = 5000;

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

export default function HeroSection({}: Record<string, never> = {}) {
  const heroRef = useHeroParallax<HTMLElement>();
  const copyRef = useReveal<HTMLDivElement>();

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);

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

  // Ganti slide otomatis setiap 5 detik; reset timer tiap kali slide berubah (termasuk klik manual).
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setTimeout(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [active, slides.length]);

  const current = slides[active] ?? null;

  return (
    <section
      aria-labelledby="hero-title"
      className="hero"
      id="beranda"
      ref={heroRef}
    >
      {/* Stack latar belakang dengan efek paralaks + crossfade mulus antar slide */}
      <div aria-hidden="true" className="hero-bg-stack">
        {slides.length > 0 ? (
          slides.map((slide, index) => (
            <div
              className={`hero-bg hero-bg-layer${index === active ? " is-active" : ""}`}
              key={slide.id_hero_slide ?? index}
              style={
                slide.gambar
                  ? { backgroundImage: `url("${slide.gambar}")` }
                  : undefined
              }
            />
          ))
        ) : (
          <div className="hero-bg hero-bg-layer is-active" />
        )}
        <div className="hero-bg-overlay" />
      </div>

      {/* Overlay konten (title/deskripsi) yang ikut berganti halus tiap 5 detik */}
      <div className="hero-copy reveal" ref={copyRef}>
        <div
          className="hero-copy-inner"
          key={current?.id_hero_slide ?? "fallback"}
        >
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
        </div>

        <div className="hero-actions">
          <a className="button button-primary" href="#program-kerja">
            Eksplorasi Proker
            <ArrowRightIcon className="h-[18px] w-[18px] shrink-0" />
          </a>
        </div>

        {/* Indicator slide dengan progress bar 5 detik */}
        {slides.length > 1 && (
          <div
            aria-label="Pilih slide"
            className="hero-slide-dots"
            role="tablist"
          >
            {slides.map((slide, index) => (
              <button
                aria-label={`Tampilkan slide ${index + 1}`}
                aria-selected={index === active}
                className={index === active ? "is-active" : ""}
                key={slide.id_hero_slide ?? index}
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
