"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { getBerita } from "@/lib/api/queries";
import { ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import { ArrowRightIcon } from "@/components/ui/Icons";
import {
  estimateReadMinutes,
  formatNewsDate,
  inferNewsTopic,
  stripNewsHtml,
} from "@/lib/news/editorial";

export default function NewsSection() {
  const loadNews = useCallback(() => getBerita(100), []);
  const news = useApiResource(loadNews);
  const allItems = news.data ?? [];
  const featured = allItems[0] ?? null;
  const secondaryItems = allItems.slice(1, 4);
  const hasMore = allItems.length > 1;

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

      {featured ? (
        <div className="news-home-editorial">
          {/* Berita Utama (Featured Split) */}
          <Link className="news-portal-hero group" href={`/berita/${featured.slug}`}>
            <div className="news-portal-hero-media">
              {featured.gambar_sampul ? (
                <Image
                  alt={featured.judul ?? "Berita utama HIMATIKA"}
                  className="news-portal-img"
                  fill
                  sizes="(max-width: 900px) 100vw, 48vw"
                  src={featured.gambar_sampul}
                  unoptimized
                />
              ) : (
                <div className="news-editorial-placeholder">
                  <span aria-hidden="true">
                    {(featured.judul ?? "BH").slice(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            <div className="news-portal-hero-body">
              <span className="news-portal-topic">{inferNewsTopic(featured)}</span>
              <h3 className="news-portal-hero-title">
                {featured.judul ?? "Berita HIMATIKA"}
              </h3>
              <p className="news-portal-excerpt">{stripNewsHtml(featured.isi)}</p>
              <p className="news-portal-meta">
                Diterbitkan oleh <strong>HIMATIKA UNU Yogyakarta</strong>,{" "}
                {formatNewsDate(featured.tanggal)} | Durasi:{" "}
                {estimateReadMinutes(featured.isi)} Menit
              </p>
            </div>
          </Link>

          {/* 3 Kolom Berita Pilihan dengan Garis Pemisah */}
          {secondaryItems.length > 0 && (
            <div className="news-portal-subgrid">
              {secondaryItems.map((item) => (
                <Link
                  className="news-portal-subcard group"
                  href={`/berita/${item.slug}`}
                  key={item.id_berita}
                >
                  <span className="news-portal-topic">{inferNewsTopic(item)}</span>
                  <h3 className="news-portal-subcard-title">
                    {item.judul ?? "Berita HIMATIKA"}
                  </h3>
                  <p className="news-portal-meta">
                    Diterbitkan oleh <strong>HIMATIKA UNU Yogyakarta</strong>,{" "}
                    {formatNewsDate(item.tanggal)} | Durasi:{" "}
                    {estimateReadMinutes(item.isi)} Menit
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : (
        <ResourceStatus
          empty="Belum ada berita yang terbit."
          error={news.error}
          loading={news.loading}
          variant="news"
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
