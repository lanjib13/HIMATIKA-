"use client";

import Link from "next/link";
import { useCallback } from "react";
import { getEvents } from "@/lib/api/queries";
import { ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import { ArrowRightIcon } from "@/components/ui/Icons";
import EventPosterCard from "@/components/sections/public/EventPosterCard";

export default function EventsSection() {
  const loadEvents = useCallback(() => getEvents(100), []);
  const events = useApiResource(loadEvents);
  const items = events.data?.slice(0, 4) ?? [];
  const hasMore = (events.data?.length ?? 0) > 4;

  return (
    <section
      aria-labelledby="events-title"
      className="news-section"
      id="event"
    >
      <div className="section-heading">
        <div>
          <h2 id="events-title">Event &amp; Kegiatan</h2>
        </div>
      </div>

      {events.data?.length ? (
        <div className="event-poster-grid">
          {items.map((item) => (
            <EventPosterCard
              description={item.deskripsi}
              href={`/event/${item.slug}`}
              image={item.gambar_sampul}
              key={item.id_event}
              location={item.lokasi}
              startTime={item.waktu_mulai}
              title={item.judul ?? "Event HIMATIKA"}
            />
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
            <span>Lihat semua event</span>
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      )}
    </section>
  );
}
