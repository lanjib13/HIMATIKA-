"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import {
  getPublicDetail,
  type PublicCollectionKind,
  type PublicDetail,
} from "@/lib/api/public-content";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import Breadcrumb from "@/components/layout/Breadcrumb";
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  MapPinIcon,
} from "@/components/ui/Icons";

function formatEventDateFull(value?: string | null): string {
  if (!value) return "Akan diinformasikan";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatEventTimeRange(
  start?: string | null,
  end?: string | null,
): string {
  if (!start) return "Akan diinformasikan";
  const s = new Date(start);
  if (Number.isNaN(s.getTime())) return start;
  const startStr = s.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  if (end) {
    const e = new Date(end);
    if (!Number.isNaN(e.getTime())) {
      const endStr = e.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      return `${startStr} – ${endStr} WIB`;
    }
  }
  return `${startStr} WIB`;
}

function normalizeUrl(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function EventDetailView({ data }: { data: PublicDetail }) {
  const [copied, setCopied] = useState(false);
  const registrationHref = normalizeUrl(data.registrationUrl);

  async function handleCopyLink() {
    if (!registrationHref || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(registrationHref);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* abaikan bila browser tidak mengizinkan clipboard */
    }
  }

  return (
    <main className="public-interior public-detail-page public-event-detail">
      <Breadcrumb current={data.title} />

      <Link className="event-detail-back" href="/event">
        <ArrowLeftIcon className="h-3.5 w-3.5 shrink-0" />
        <span>Kembali ke semua event</span>
      </Link>

      <header className="event-detail-header">
        <span className="content-tag">{data.category}</span>
        <h1>{data.title}</h1>
        <div className="event-detail-quickmeta">
          <span>
            <CalendarIcon className="h-4 w-4 shrink-0" />
            {formatEventDateFull(data.date)}
          </span>
          <span>
            <ClockIcon className="h-4 w-4 shrink-0" />
            {formatEventTimeRange(data.date, data.endDate)}
          </span>
          {data.location && (
            <span>
              <MapPinIcon className="h-4 w-4 shrink-0" />
              {data.location}
            </span>
          )}
        </div>
      </header>

      <div className="event-detail-layout">
        {/* Kolom Kiri: Poster & Deskripsi Lengkap */}
        <article className="event-detail-main">
          {data.image ? (
            <div className="event-detail-cover">
              <Image
                alt={data.title}
                className="event-detail-cover-img"
                height={760}
                src={data.image}
                unoptimized
                width={1200}
              />
            </div>
          ) : (
            <div className="event-detail-cover-placeholder">
              <span aria-hidden="true">
                {data.title.slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}

          <section className="event-detail-body-card">
            <h2>Tentang Event</h2>
            {data.description ? (
              <div
                className="public-detail-body"
                dangerouslySetInnerHTML={{ __html: data.description }}
              />
            ) : (
              <p className="public-detail-body">
                Deskripsi lengkap event belum ditambahkan. Hubungi pengurus
                HIMATIKA untuk informasi lebih lanjut.
              </p>
            )}
          </section>
        </article>

        {/* Kolom Kanan: Sidebar Link Pendaftaran & Jadwal */}
        <aside className="event-detail-sidebar">
          {/* Panel Khusus Link Pendaftaran */}
          <div className="event-reg-card">
            <span className="event-reg-eyebrow">Pendaftaran Event</span>
            {registrationHref ? (
              <>
                <h2>Siap Bergabung?</h2>
                <p>
                  Daftarkan dirimu melalui formulir pendaftaran resmi event ini
                  sebelum kuota terpenuhi.
                </p>

                <a
                  className="event-reg-cta"
                  href={registrationHref}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <span>Daftar Sekarang</span>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
                </a>

                <div className="event-reg-linkbox">
                  <span className="event-reg-url" title={registrationHref}>
                    {registrationHref.replace(/^https?:\/\//i, "")}
                  </span>
                  <button
                    aria-label="Salin link pendaftaran"
                    className="event-reg-copy"
                    onClick={handleCopyLink}
                    type="button"
                  >
                    {copied ? (
                      <>
                        <CheckIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>Link Pendaftaran</h2>
                <p>
                  Link pendaftaran belum dicantumkan untuk event ini. Pantau
                  terus pembaruan terbaru atau tanyakan langsung ke pengurus
                  HIMATIKA.
                </p>
                <div className="event-reg-empty">
                  Link pendaftaran belum tersedia
                </div>
                <Link className="event-reg-secondary" href="/#aspirasi">
                  <span>Hubungi Pengurus</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </>
            )}
          </div>

          {/* Panel Ringkasan Jadwal & Lokasi */}
          <div className="event-info-card">
            <h3>Informasi Pelaksanaan</h3>
            <dl className="event-info-list">
              <div className="event-info-row">
                <span aria-hidden="true" className="event-info-icon">
                  <CalendarIcon className="h-4 w-4" />
                </span>
                <div>
                  <dt>Tanggal</dt>
                  <dd>{formatEventDateFull(data.date)}</dd>
                </div>
              </div>

              <div className="event-info-row">
                <span aria-hidden="true" className="event-info-icon">
                  <ClockIcon className="h-4 w-4" />
                </span>
                <div>
                  <dt>Waktu</dt>
                  <dd>{formatEventTimeRange(data.date, data.endDate)}</dd>
                </div>
              </div>

              <div className="event-info-row">
                <span aria-hidden="true" className="event-info-icon">
                  <MapPinIcon className="h-4 w-4" />
                </span>
                <div>
                  <dt>Tempat / Lokasi</dt>
                  <dd>{data.location?.trim() || "Akan diinformasikan"}</dd>
                </div>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function PublicDetailPage({
  kind,
  id,
}: {
  kind: PublicCollectionKind;
  id: number;
}) {
  const loadDetail = useCallback(() => getPublicDetail(kind, id), [id, kind]);
  const detail = useApiResource(loadDetail);

  if (!detail.data) {
    return (
      <main className="public-interior public-detail-page">
        <Breadcrumb />
        <ResourceStatus
          empty="Konten tidak tersedia."
          error={detail.error}
          loading={detail.loading}
        />
      </main>
    );
  }

  if (kind === "event") {
    return <EventDetailView data={detail.data} />;
  }

  return (
    <main className="public-interior public-detail-page">
      <Breadcrumb current={detail.data.title} />
      <article className="public-detail">
        <header className="public-detail-heading">
          <span className="content-tag">{detail.data.category}</span>
          {detail.data.date && (
            <time>{formatDate(detail.data.date)}</time>
          )}
          <h1>{detail.data.title}</h1>
        </header>
        {detail.data.image ? (
          <Image
            alt={detail.data.title}
            className="public-detail-image"
            height={720}
            src={detail.data.image}
            unoptimized
            width={1200}
          />
        ) : (
          <div className="public-detail-placeholder">
            <span aria-hidden="true">
              {detail.data.title.slice(0, 2).toUpperCase()}
            </span>
          </div>
        )}
        {detail.data.facts.length > 0 && (
          <dl className="public-detail-facts">
            {detail.data.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {detail.data.description && (
          <div
            className="public-detail-body"
            dangerouslySetInnerHTML={{ __html: detail.data.description }}
          />
        )}
      </article>
    </main>
  );
}
