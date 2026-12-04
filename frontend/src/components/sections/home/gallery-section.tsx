"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useMemo } from "react";
import { getGaleri, type Galeri } from "@/lib/api/queries";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import { useSectionParallax } from "@/hooks/use-parallax";
import { ArrowRightIcon } from "@/components/ui/Icons";

/**
 * Mengisi satu baris strip agar selalu cukup panjang melampaui layar lebar
 * untuk loop geser otomatis yang mulus tanpa patahan.
 */
function expandRow(items: Galeri[], minCount = 8): Galeri[] {
  if (!items.length) return [];
  const result: Galeri[] = [];
  while (result.length < minCount) {
    result.push(...items);
  }
  return result;
}

function GalleryTile({ photo }: { photo: Galeri }) {
  return (
    <Link
      className="gallery-tile group"
      href={`/galeri/${photo.id_galeri}`}
    >
      {photo.gambar ? (
        <Image
          alt={photo.judul ?? "Foto kegiatan HIMATIKA"}
          className="gallery-tile-img"
          fill
          sizes="(max-width: 640px) 130px, (max-width: 1024px) 160px, 185px"
          src={photo.gambar}
          unoptimized
        />
      ) : (
        <div className="gallery-tile-placeholder">
          <span>{(photo.judul ?? "GL").slice(0, 2).toUpperCase()}</span>
        </div>
      )}
      <div className="gallery-tile-overlay">
        <span className="gallery-tile-title">
          {photo.judul ?? "Kegiatan HIMATIKA"}
        </span>
        {photo.tanggal_kegiatan && (
          <time
            className="gallery-tile-date"
            dateTime={photo.tanggal_kegiatan}
          >
            {formatDate(photo.tanggal_kegiatan)}
          </time>
        )}
      </div>
    </Link>
  );
}

export default function GallerySection() {
  const wallParallaxRef = useSectionParallax<HTMLDivElement>(16);
  const loadGallery = useCallback(() => getGaleri(100), []);
  const gallery = useApiResource(loadGallery);

  const { topRow, bottomRow } = useMemo(() => {
    const list = gallery.data ?? [];
    if (list.length === 0) {
      return { topRow: [] as Galeri[], bottomRow: [] as Galeri[] };
    }

    if (list.length >= 6) {
      const top = list.filter((_, idx) => idx % 2 === 0);
      const bottom = list.filter((_, idx) => idx % 2 === 1);
      return {
        topRow: expandRow(top, 8),
        bottomRow: expandRow(bottom, 8),
      };
    }

    const shift = Math.max(1, Math.ceil(list.length / 2));
    const shifted = [...list.slice(shift), ...list.slice(0, shift)];
    return {
      topRow: expandRow(list, 8),
      bottomRow: expandRow(shifted, 8),
    };
  }, [gallery.data]);

  const count = gallery.data?.length ?? 0;

  return (
    <section
      aria-labelledby="gallery-title"
      className="gallery-section gallery-section--strip"
      id="galeri"
    >
      <div className="gallery-strip-container">
        <div className="section-heading">
          <div>
            <h2 id="gallery-title">Galeri HIMATIKA</h2>
          </div>
        </div>
      </div>

      {count > 0 ? (
        <div
          aria-label="Koleksi foto kegiatan HIMATIKA"
          className="gallery-wall parallax-layer"
          ref={wallParallaxRef}
        >
          {/* Baris Atas: Geser otomatis ke kiri */}
          <div className="gallery-marquee-row">
            <div
              className="gallery-marquee-track gallery-marquee-track--left"
              style={{ animationDuration: `${Math.max(60, Math.round(topRow.length * 6))}s` }}
            >
              <div className="gallery-marquee-group">
                {topRow.map((photo, idx) => (
                  <GalleryTile
                    key={`top-a-${photo.id_galeri}-${idx}`}
                    photo={photo}
                  />
                ))}
              </div>
              <div aria-hidden="true" className="gallery-marquee-group">
                {topRow.map((photo, idx) => (
                  <GalleryTile
                    key={`top-b-${photo.id_galeri}-${idx}`}
                    photo={photo}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Baris Bawah: Geser otomatis ke kanan */}
          <div className="gallery-marquee-row">
            <div
              className="gallery-marquee-track gallery-marquee-track--right"
              style={{ animationDuration: `${Math.max(68, Math.round(bottomRow.length * 6.8))}s` }}
            >
              <div className="gallery-marquee-group">
                {bottomRow.map((photo, idx) => (
                  <GalleryTile
                    key={`bot-a-${photo.id_galeri}-${idx}`}
                    photo={photo}
                  />
                ))}
              </div>
              <div aria-hidden="true" className="gallery-marquee-group">
                {bottomRow.map((photo, idx) => (
                  <GalleryTile
                    key={`bot-b-${photo.id_galeri}-${idx}`}
                    photo={photo}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="gallery-strip-container">
          <ResourceStatus
            empty="Belum ada foto galeri yang tersedia."
            error={gallery.error}
            loading={gallery.loading}
            variant="gallery"
          />
        </div>
      )}

      {/* {count > 0 && (
        <div className="gallery-strip-container">
          <div className="section-all-actions">
            <Link className="section-all-button" href="/galeri">
              <span>Lihat semua galeri</span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      )} */}
    </section>
  );
}
