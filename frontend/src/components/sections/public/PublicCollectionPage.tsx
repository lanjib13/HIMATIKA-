"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import {
  getPublicCollection,
  type PublicCollectionKind,
} from "@/lib/api/public-content";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import EventPosterCard from "./EventPosterCard";

const collectionInfo: Record<
  PublicCollectionKind,
  { eyebrow: string; title: string; description: string }
> = {
  proker: {
    eyebrow: "Dari gagasan menjadi aksi",
    title: "Program kerja.",
    description: "Program dan kegiatan yang dijalankan oleh HIMATIKA.",
  },
  berita: {
    eyebrow: "Cerita dan kabar terbaru",
    title: "Berita HIMATIKA.",
    description: "Informasi dan kabar terbaru dari HIMATIKA.",
  },
  event: {
    eyebrow: "Agenda HIMATIKA",
    title: "Event dan kegiatan.",
    description: "Jelajahi acara dan kegiatan yang dipublikasikan HIMATIKA.",
  },
  galeri: {
    eyebrow: "Momen HIMATIKA",
    title: "Cerita dalam gambar.",
    description: "Dokumentasi kegiatan dan kebersamaan HIMATIKA.",
  },
  prestasi: {
    eyebrow: "Pencapaian",
    title: "Karya yang berdampak.",
    description: "Apresiasi untuk pencapaian dan prestasi HIMATIKA.",
  },
};

export default function PublicCollectionPage({
  kind,
}: {
  kind: PublicCollectionKind;
}) {
  const loadCollection = useCallback(() => getPublicCollection(kind), [kind]);
  const collection = useApiResource(loadCollection);
  const info = collectionInfo[kind];

  return (
    <main className="public-interior">
      <Breadcrumb />
      <PageHeader {...info} />
      {collection.data?.length ? (
        kind === "event" ? (
          <div className="event-poster-grid">
            {collection.data
              .filter((item) => item.id > 0)
              .map((item) => (
                <EventPosterCard
                  description={item.description}
                  href={item.href}
                  image={item.image}
                  key={`${kind}-${item.id}`}
                  location={item.meta}
                  startTime={item.date}
                  title={item.title}
                />
              ))}
          </div>
        ) : (
          <div className="public-collection-grid">
            {collection.data.filter((item) => item.id > 0).map((item) => (
              <Link
                className="public-collection-card glass-card"
                href={item.href}
                key={`${kind}-${item.id}`}
              >
                <div className="public-collection-media">
                  {item.image ? (
                    <Image
                      alt={item.title}
                      className="public-collection-image"
                      height={420}
                      src={item.image}
                      unoptimized
                      width={680}
                    />
                  ) : (
                    <span className="public-collection-monogram" aria-hidden="true">
                      {item.title.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  {item.category && (
                    <span className="content-tag">{item.category}</span>
                  )}
                </div>
                <div className="public-collection-card-content">
                  {item.date && (
                    <time className="public-collection-date">{formatDate(item.date)}</time>
                  )}
                  <h2>{item.title}</h2>
                  {item.meta && <p className="public-card-meta">{item.meta}</p>}
                  {item.description && (
                    <p className="public-card-description">{item.description}</p>
                  )}
                  <span className="public-card-link">
                    <span>Baca selengkapnya</span>
                    <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : (
        <ResourceStatus
          empty="Belum ada konten yang dipublikasikan."
          error={collection.error}
          loading={collection.loading}
        />
      )}
    </main>
  );
}
