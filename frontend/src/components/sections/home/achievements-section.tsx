"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { getPrestasi } from "@/lib/api/queries";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import { useSectionParallax } from "@/hooks/use-parallax";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  AwardIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/components/ui/Icons";

export default function AchievementsSection() {
  const showcaseParallaxRef = useSectionParallax<HTMLDivElement>(22);
  const loadAchievements = useCallback(() => getPrestasi(100), []);
  const achievements = useApiResource(loadAchievements);
  const items = achievements.data ?? [];
  const total = items.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const current = items[safeIndex] ?? null;

  const handlePrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const primaryMeta =
    current?.penyelenggara || current?.tingkat || "HIMATIKA";
  const secondaryParts = [
    current?.penyelenggara ? current.tingkat : null,
    formatDate(current?.tanggal),
  ].filter(Boolean);
  const secondaryMeta =
    secondaryParts.join(" · ") || "Prestasi Mahasiswa Informatika";

  return (
    <section
      aria-labelledby="achievement-title"
      className="achievement-section"
      id="prestasi"
    >
      <div className="section-heading">
        <div>
          <h2 id="achievement-title">Prestasi HIMATIKA</h2>
        </div>
      </div>

      {current ? (
        <div
          className="achievement-showcase-wrap parallax-layer"
          ref={showcaseParallaxRef}
        >
          <div className="achievement-showcase">
            {/* Aksen geometris halus di latar belakang banner */}
            <svg
              aria-hidden="true"
              className="achievement-showcase-bg"
              preserveAspectRatio="none"
              viewBox="0 0 1200 460"
            >
              <polygon
                fill="rgba(255, 255, 255, 0.045)"
                points="0,90 190,230 0,380"
              />
              <polygon
                fill="rgba(255, 255, 255, 0.04)"
                points="1200,70 1010,255 1200,410"
              />
              <polygon
                fill="rgba(255, 255, 255, 0.03)"
                points="1060,210 1200,140 1200,320"
              />
            </svg>

            <div
              className="achievement-showcase-grid"
              key={current.id_prestasi ?? safeIndex}
            >
              {/* Kolom Kiri: Foto / Visual Prestasi */}
              <div className="achievement-showcase-media">
                {current.foto ? (
                  <div className="achievement-showcase-frame">
                    <Image
                      alt={current.nama_prestasi ?? "Prestasi HIMATIKA"}
                      className="achievement-showcase-img"
                      fill
                      sizes="(max-width: 1024px) 100vw, 440px"
                      src={current.foto}
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="achievement-showcase-placeholder">
                    <AwardIcon className="h-14 w-14 text-white/75" />
                    <span>HIMATIKA</span>
                  </div>
                )}
              </div>

              {/* Kolom Kanan: Judul, Deskripsi, Garis Pemisah & Atribusi */}
              <div className="achievement-showcase-copy">
                {current.tingkat && (
                  <span className="achievement-showcase-badge">
                    {current.tingkat}
                  </span>
                )}

                <h3 className="achievement-showcase-title">
                  {current.nama_prestasi ?? "Prestasi HIMATIKA"}
                </h3>

                <p className="achievement-showcase-desc">
                  {current.deskripsi?.trim() ||
                    `Pencapaian membanggakan mahasiswa Informatika dalam ajang ${current.nama_prestasi ?? "kompetisi"} yang diselenggarakan oleh ${current.penyelenggara ?? "HIMATIKA"}.`}
                </p>

                <div className="achievement-showcase-divider" />

                <div className="achievement-showcase-footer">
                  <div className="achievement-showcase-meta">
                    <strong>{primaryMeta}</strong>
                    <span>{secondaryMeta}</span>
                  </div>

                  {current.id_prestasi != null && (
                    <Link
                      className="achievement-showcase-link"
                      href={`/prestasi/${current.id_prestasi}`}
                    >
                      <span>Lihat detail</span>
                      <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tombol Navigasi Kiri & Kanan */}
          {total > 1 && (
            <>
              <button
                aria-label="Prestasi sebelumnya"
                className="achievement-nav-btn achievement-nav-btn--prev"
                onClick={handlePrev}
                type="button"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <button
                aria-label="Prestasi berikutnya"
                className="achievement-nav-btn achievement-nav-btn--next"
                onClick={handleNext}
                type="button"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Indikator Slide */}
          {total > 1 && (
            <div
              aria-label="Pilih slide prestasi"
              className="achievement-dots"
              role="tablist"
            >
              {items.map((item, idx) => (
                <button
                  aria-label={`Tampilkan prestasi ${idx + 1}: ${item.nama_prestasi ?? "Prestasi"}`}
                  aria-selected={idx === safeIndex}
                  className={`achievement-dot${idx === safeIndex ? " is-active" : ""}`}
                  key={item.id_prestasi ?? idx}
                  onClick={() => setActiveIndex(idx)}
                  role="tab"
                  type="button"
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <ResourceStatus
          empty="Belum ada prestasi yang ditambahkan."
          error={achievements.error}
          loading={achievements.loading}
          variant="showcase"
        />
      )}

      {total > 1 && (
        <div className="section-all-actions">
          <Link className="section-all-button" href="/prestasi">
            <span>Lihat semua prestasi</span>
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      )}
    </section>
  );
}
