"use client";

import Link from "next/link";
import { useCallback } from "react";
import { getBerita } from "@/lib/api/queries";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";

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
          <p className="eyebrow">Berita</p>
          <h2 id="news-title">Berita HIMATIKA</h2>
        </div>
      </div>
      {news.data?.length ? (
        <div className="news-grid">
          {items.map((item) => (
            <Link
              className="news-card"
              href={`/berita/${item.slug}`}
              key={item.id_berita}
            >
              <span className="content-tag">{item.kategori ?? "berita"}</span>
              <h3>{item.judul ?? "Berita HIMATIKA"}</h3>
              {item.tanggal && (
                <time dateTime={item.tanggal}>{formatDate(item.tanggal)}</time>
              )}
              <p>{item.isi ?? "Konten berita belum tersedia."}</p>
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
            Lihat semua berita
          </Link>
        </div>
      )}
    </section>
  );
}
