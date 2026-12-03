"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { getBerita } from "@/lib/api/queries";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CalendarIcon,
} from "@/components/ui/Icons";

function stripHtml(html?: string | null): string {
  if (!html) return "Konten berita belum tersedia.";
  const cleaned = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || "Konten berita belum tersedia.";
}

export default function NewsSection() {
  const loadNews = useCallback(() => getBerita(100), []);
  const news = useApiResource(loadNews);
  const items = news.data?.slice(0, 3) ?? [];
  const hasMore = (news.data?.length ?? 0) > 3;

  return (
    <section
      aria-labelledby="news-title"
      className="news-section"
      id="informasi"
    >
      <div className="section-heading">
        <div>
          <h2 id="news-title">Berita HIMATIKA</h2>
        </div>
      </div>

      {news.data?.length ? (
        <div className="news-editorial-grid">
          {items.map((item) => (
            <Link
              className="news-editorial-card group"
              href={`/berita/${item.slug}`}
              key={item.id_berita}
            >
              <div className="news-editorial-media">
                {item.gambar_sampul ? (
                  <Image
                    alt={item.judul ?? "Berita HIMATIKA"}
                    className="news-editorial-img"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    src={item.gambar_sampul}
                    unoptimized
                  />
                ) : (
                  <div className="news-editorial-placeholder">
                    <span aria-hidden="true">
                      {(item.judul ?? "BH").slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
                <span className="news-editorial-tag">
                  {item.kategori ?? "Berita"}
                </span>
              </div>

              <div className="news-editorial-body">
                {item.tanggal && (
                  <time className="news-editorial-date" dateTime={item.tanggal}>
                    <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{formatDate(item.tanggal)}</span>
                  </time>
                )}

                <h3 className="news-editorial-title">
                  {item.judul ?? "Berita HIMATIKA"}
                </h3>

                <p className="news-editorial-excerpt">{stripHtml(item.isi)}</p>

                <span className="news-editorial-cta">
                  <span>Baca selengkapnya</span>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <ResourceStatus
          empty="Belum ada berita yang terbit."
          error={news.error}
          loading={news.loading}
        />
      )}

      {hasMore && (
        <div className="section-all-actions">
          <Link className="section-all-button" href="/berita">
            <span>Lihat semua berita</span>
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      )}
    </section>
  );
}
