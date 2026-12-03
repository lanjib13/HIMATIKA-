"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { getEvents } from "@/lib/api/queries";
import { ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";

function formatEventDate(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatEventTime(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MetaIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
    >
      <path d={path} />
    </svg>
  );
}

const ICON_PLACE = "M12 21s-6-5.1-6-10a6 6 0 1 1 12 0c0 4.9-6 10-6 10zm0-6.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";
const ICON_CALENDAR = "M8 2v4M16 2v4M3 9h18M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z";
const ICON_CLOCK = "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z";

export default function EventsSection() {
  const loadEvents = useCallback(() => getEvents(100), []);
  const events = useApiResource(loadEvents);
  const items = events.data?.slice(0, 3) ?? [];
  const hasMore = (events.data?.length ?? 0) > 3;

  return (
    <section
      aria-labelledby="events-title"
      className="news-section"
      id="event"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Event</p>
          <h2 id="events-title">Event & Kegiatan</h2>
        </div>
      </div>
      {events.data?.length ? (
        <div className="news-grid">
          {items.map((item) => (
            <Link
              className="news-card news-card--media"
              href={`/event/${item.slug}`}
              key={item.id_event}
            >
              {item.gambar_sampul ? (
                <Image
                  alt={item.judul ?? "Event HIMATIKA"}
                  className="news-image"
                  height={420}
                  src={item.gambar_sampul}
                  unoptimized
                  width={640}
                />
              ) : (
                <div className="news-placeholder">
                  <span aria-hidden="true">
                    {(item.judul ?? "E").slice(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="news-card-media-body">
                <span className="content-tag">event</span>
                <h3>{item.judul ?? "Event HIMATIKA"}</h3>
                <p className="news-card-desc">
                  {item.deskripsi ?? "Informasi event belum tersedia."}
                </p>
                <div className="event-meta">
                  {item.lokasi && (
                    <span className="event-meta-item">
                      <MetaIcon path={ICON_PLACE} />
                      <span>{item.lokasi}</span>
                    </span>
                  )}
                  <span className="event-meta-item">
                    <MetaIcon path={ICON_CALENDAR} />
                    <span>{formatEventDate(item.waktu_mulai)}</span>
                  </span>
                  <span className="event-meta-item">
                    <MetaIcon path={ICON_CLOCK} />
                    <span>{formatEventTime(item.waktu_mulai)}</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <ResourceStatus
          empty="Belum ada event yang terbit."
          error={events.error}
          loading={events.loading}
        />
      )}
      {hasMore && (
        <div className="section-all-actions">
          <Link className="section-all-button" href="/event">
            Lihat semua event
          </Link>
        </div>
      )}
    </section>
  );
}
