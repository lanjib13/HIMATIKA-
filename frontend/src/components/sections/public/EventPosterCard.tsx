"use client";

import Image from "next/image";
import Link from "next/link";

export interface EventPosterCardProps {
  href: string;
  title: string;
  image?: string | null;
  location?: string | null;
  description?: string | null;
  startTime?: string | null;
}

function parseEventParts(value?: string | null) {
  if (!value) {
    return { month: "EVT", day: "—", weekday: "TBA", time: "TBA" };
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return { month: "EVT", day: "—", weekday: "TBA", time: "TBA" };
  }

  const month = d
    .toLocaleDateString("id-ID", { month: "short" })
    .replace(".", "")
    .toUpperCase();
  const day = String(d.getDate());
  const weekday = d
    .toLocaleDateString("id-ID", { weekday: "short" })
    .replace(".", "")
    .toUpperCase();
  const time = d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return { month, day, weekday, time };
}

export default function EventPosterCard({
  href,
  title,
  image,
  location,
  description,
  startTime,
}: EventPosterCardProps) {
  const { month, day, weekday, time } = parseEventParts(startTime);

  return (
    <Link className="event-poster-card group" href={href}>
      {image ? (
        <Image
          alt={title}
          className="event-poster-img"
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          src={image}
          unoptimized
        />
      ) : (
        <div className="event-poster-placeholder">
          <span aria-hidden="true">{title.slice(0, 2).toUpperCase()}</span>
        </div>
      )}

      {/* Gradasi warna maroon dari bawah ke atas seperti referensi */}
      <div aria-hidden="true" className="event-poster-scrim" />

      <div className="event-poster-content">
        <h3 className="event-poster-title">{title}</h3>

        <div className="event-poster-footer">
          {/* Badge Kalender Mini */}
          <div aria-hidden="true" className="event-cal-badge">
            <span className="event-cal-month">{month}</span>
            <span className="event-cal-day">{day}</span>
            <span className="event-cal-weekday">{weekday}</span>
          </div>

          {/* Lokasi & Ringkasan */}
          <div className="event-poster-loc">
            <p className="event-poster-place">
              {location?.trim() || "Sekretariat HIMATIKA"}
            </p>
            <p className="event-poster-sub">
              {description?.trim() || "Agenda kegiatan HIMATIKA"}
            </p>
          </div>

          {/* Jam & Zona Waktu */}
          <div className="event-poster-time">
            <span>{time}</span>
            <small>WIB</small>
          </div>
        </div>
      </div>
    </Link>
  );
}
