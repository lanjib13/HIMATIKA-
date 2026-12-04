"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { getBerita } from "@/lib/api/queries";
import { useApiResource } from "@/hooks/use-api-resource";
import { ResourceStatus } from "@/components/ui/ResourceStatus";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { XIcon } from "@/components/ui/Icons";
import {
  estimateReadMinutes,
  formatNewsDate,
  inferNewsTopic,
  NEWS_TOPICS,
  stripNewsHtml,
  type NewsTopic,
} from "@/lib/news/editorial";

export default function NewsPortalPage() {
  const loadNews = useCallback(() => getBerita(100), []);
  const news = useApiResource(loadNews);
  const [search, setSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<NewsTopic>("Semua Topik");

  const articles = useMemo(() => news.data ?? [], [news.data]);

  const featured = articles[0] ?? null;
  const popularRow = useMemo(() => articles.slice(1, 4), [articles]);

  const filteredLatest = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((item) => {
      const topic = inferNewsTopic(item);
      if (selectedTopic !== "Semua Topik" && topic !== selectedTopic) {
        return false;
      }
      if (!q) return true;
      const haystack = `${item.judul ?? ""} ${topic} ${stripNewsHtml(item.isi)}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, search, selectedTopic]);

  const showPopularSection = !search.trim() && selectedTopic === "Semua Topik" && featured !== null;

  return (
    <main className="public-interior news-portal-page">
      <Breadcrumb />

      {/* Search Bar */}
      <div className="news-portal-search-wrap">
        <div className="news-portal-search">
          <svg
            aria-hidden="true"
            className="news-portal-search-icon"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            aria-label="Cari berita HIMATIKA"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari berdasarkan judul, topik, atau konten berita..."
            type="search"
            value={search}
          />
          {search && (
            <button
              aria-label="Bersihkan pencarian"
              className="news-portal-search-clear"
              onClick={() => setSearch("")}
              type="button"
            >
              <XIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {articles.length === 0 ? (
        <ResourceStatus
          empty="Belum ada berita yang dipublikasikan."
          error={news.error}
          loading={news.loading}
          variant="news"
        />
      ) : (
        <>
          {/* Berita Populer */}
          {showPopularSection && featured && (
            <section aria-labelledby="popular-news-heading" className="news-portal-popular">
              <h1 className="news-portal-section-title" id="popular-news-heading">
                Berita Populer
              </h1>

              {/* Featured Split Card */}
              <Link className="news-portal-hero group" href={`/berita/${featured.slug}`}>
                <div className="news-portal-hero-media">
                  {featured.gambar_sampul ? (
                    <Image
                      alt={featured.judul ?? "Berita utama HIMATIKA"}
                      className="news-portal-img"
                      fill
                      priority
                      sizes="(max-width: 900px) 100vw, 52vw"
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
                  <h2 className="news-portal-hero-title">
                    {featured.judul ?? "Berita HIMATIKA"}
                  </h2>
                  <p className="news-portal-excerpt">{stripNewsHtml(featured.isi)}</p>
                  <p className="news-portal-meta">
                    Diterbitkan oleh <strong>HIMATIKA UNU Yogyakarta</strong>,{" "}
                    {formatNewsDate(featured.tanggal)} | Durasi:{" "}
                    {estimateReadMinutes(featured.isi)} Menit
                  </p>
                </div>
              </Link>

              {/* 3-Column Strip with Hairline Dividers */}
              {popularRow.length > 0 && (
                <div className="news-portal-subgrid">
                  {popularRow.map((item) => (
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
            </section>
          )}

          {/* Berita Terbaru + Topik Sidebar */}
          <section aria-labelledby="latest-news-heading" className="news-portal-main">
            <div className="news-portal-latest-col">
              <div className="news-portal-latest-head">
                <h2 className="news-portal-section-title" id="latest-news-heading">
                  {selectedTopic === "Semua Topik" && !search.trim()
                    ? "Berita Terbaru"
                    : selectedTopic !== "Semua Topik"
                      ? selectedTopic
                      : `Hasil pencarian "${search.trim()}"`}
                </h2>
                {(selectedTopic !== "Semua Topik" || search.trim()) && (
                  <button
                    className="news-portal-reset-btn"
                    onClick={() => {
                      setSearch("");
                      setSelectedTopic("Semua Topik");
                    }}
                    type="button"
                  >
                    Tampilkan semua
                  </button>
                )}
              </div>

              {filteredLatest.length === 0 ? (
                <p className="news-portal-empty">
                  Tidak ada berita yang cocok dengan pencarian atau topik yang dipilih.
                </p>
              ) : (
                <div className="news-portal-list">
                  {filteredLatest.map((item) => (
                    <Link
                      className="news-portal-list-item group"
                      href={`/berita/${item.slug}`}
                      key={`latest-${item.id_berita}`}
                    >
                      <div className="news-portal-list-media">
                        {item.gambar_sampul ? (
                          <Image
                            alt={item.judul ?? "Berita HIMATIKA"}
                            className="news-portal-img"
                            fill
                            sizes="(max-width: 720px) 100vw, 280px"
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
                      </div>

                      <div className="news-portal-list-body">
                        <span className="news-portal-topic">{inferNewsTopic(item)}</span>
                        <h3 className="news-portal-list-title">
                          {item.judul ?? "Berita HIMATIKA"}
                        </h3>
                        <p className="news-portal-excerpt news-portal-excerpt--list">
                          {stripNewsHtml(item.isi)}
                        </p>
                        <p className="news-portal-meta">
                          Diterbitkan oleh <strong>HIMATIKA UNU Yogyakarta</strong>,{" "}
                          {formatNewsDate(item.tanggal)} | Durasi:{" "}
                          {estimateReadMinutes(item.isi)} Menit
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <aside aria-label="Filter topik berita" className="news-portal-sidebar">
              <h2 className="news-portal-section-title">Topik</h2>
              <nav className="news-portal-topic-nav">
                {NEWS_TOPICS.map((topic) => {
                  const active = selectedTopic === topic;
                  return (
                    <button
                      aria-current={active ? "true" : undefined}
                      className={`news-portal-topic-btn${active ? " is-active" : ""}`}
                      key={topic}
                      onClick={() => setSelectedTopic(topic)}
                      type="button"
                    >
                      {topic}
                    </button>
                  );
                })}
              </nav>
            </aside>
          </section>
        </>
      )}
    </main>
  );
}
