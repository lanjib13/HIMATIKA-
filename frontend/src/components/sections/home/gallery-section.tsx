"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { getGaleri } from "@/lib/api/queries";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";

export default function GallerySection() {
  const loadGallery = useCallback(() => getGaleri(100), []);
  const gallery = useApiResource(loadGallery);
  const items = gallery.data?.slice(0, 3) ?? [];
  const hasMore = (gallery.data?.length ?? 0) > 3;

  return (
    <section
      aria-labelledby="gallery-title"
      className="gallery-section"
      id="galeri"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Galeri</p>
          <h2 id="gallery-title">Galeri HIMATIKA</h2>
        </div>
      </div>
      {gallery.data?.length ? (
        <div className="gallery-grid">
          {items.map((photo) => (
            <Link
              className="gallery-card"
              href={`/galeri/${photo.id_galeri}`}
              key={photo.id_galeri}
            >
              {photo.gambar && (
                <Image
                  alt={photo.judul ?? "Foto kegiatan HIMATIKA"}
                  className="gallery-image"
                  height={420}
                  src={photo.gambar}
                  unoptimized
                  width={640}
                />
              )}
              <h3>{photo.judul ?? "Kegiatan HIMATIKA"}</h3>
              {photo.tanggal_kegiatan && (
                <time dateTime={photo.tanggal_kegiatan}>
                  {formatDate(photo.tanggal_kegiatan)}
                </time>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <ResourceStatus
          empty="Belum ada foto galeri yang tersedia."
          error={gallery.error}
          loading={gallery.loading}
        />
      )}
      {hasMore && (
        <div className="section-all-actions">
          <Link className="section-all-button" href="/galeri">
            Lihat semua galeri
          </Link>
        </div>
      )}
    </section>
  );
}
