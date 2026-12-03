"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentType, type SVGProps } from "react";
import {
  ArrowUpRightIcon,
  AwardIcon,
  CalendarIcon,
  ImageIcon,
  LayersIcon,
  MessageSquareIcon,
  NewspaperIcon,
  RocketIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "@/components/ui/Icons";
import { AdminApiError, getDashboardSummary } from "@/lib/api/admin";
import type { paths } from "@/lib/api/schema";

type Summary = NonNullable<
  paths["/dashboard/summary"]["get"]["responses"][200]["content"]["application/json"]["data"]
>;

type IconComp = ComponentType<SVGProps<SVGSVGElement>>;

const cards: {
  key: keyof Summary;
  label: string;
  href: string;
  Icon: IconComp;
  accent?: boolean;
}[] = [
  { key: "total_anggota", label: "Total Anggota", href: "/dashboard/anggota", Icon: UsersIcon },
  { key: "total_divisi", label: "Divisi Aktif", href: "/dashboard/divisi", Icon: LayersIcon },
  { key: "total_proker", label: "Program Kerja", href: "/dashboard/proker", Icon: RocketIcon },
  { key: "total_berita", label: "Berita & Publikasi", href: "/dashboard/berita", Icon: NewspaperIcon },
  { key: "total_galeri", label: "Foto Galeri", href: "/dashboard/galeri", Icon: ImageIcon },
  { key: "total_prestasi", label: "Prestasi", href: "/dashboard/prestasi", Icon: AwardIcon },
  {
    key: "aspirasi_baru",
    label: "Aspirasi Baru",
    href: "/dashboard/aspirasi",
    Icon: MessageSquareIcon,
    accent: true,
  },
];

const QUICK_SHORTCUTS: { label: string; desc: string; href: string; Icon: IconComp }[] = [
  { label: "Kelola anggota", desc: "Filter divisi & perbarui data pengurus", href: "/dashboard/anggota", Icon: UsersIcon },
  { label: "Buat event baru", desc: "Atur jadwal, lokasi & link pendaftaran", href: "/dashboard/event", Icon: CalendarIcon },
  { label: "Terbitkan berita", desc: "Bagikan kabar terbaru HIMATIKA", href: "/dashboard/berita", Icon: NewspaperIcon },
  { label: "Tinjau aspirasi", desc: "Baca & perbarui status pesan masuk", href: "/dashboard/aspirasi", Icon: MessageSquareIcon },
  { label: "Kelola TOKRAF", desc: "Produk, varian & daftar harga", href: "/dashboard/tokraf", Icon: ShoppingBagIcon },
];

export default function DashboardOverview({ adminName }: { adminName: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  useEffect(() => {
    let active = true;
    void getDashboardSummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof AdminApiError
            ? loadError.message
            : loadError instanceof Error
              ? loadError.message
              : "Ringkasan dashboard gagal dimuat.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <div className="dashboard-welcome">
        <div>
          <span className="admin-eyebrow">OVERVIEW · {todayLabel.toUpperCase()}</span>
          <h1>Selamat datang, {adminName}.</h1>
          <p>
            Pantau ringkasan konten, kelola anggota per divisi, dan tindak
            lanjuti aspirasi mahasiswa dengan cepat.
          </p>
        </div>
        <span aria-hidden="true" className="dashboard-welcome-mark">
          H
        </span>
      </div>

      {error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}

      <div className="dashboard-section-title">
        <div>
          <h2>Ringkasan data</h2>
          <p>Statistik terbaru langsung dari layanan HIMATIKA.</p>
        </div>
        <span className="dashboard-live-pill">
          {loading ? "Memuat…" : "DATA API AKTIF"}
        </span>
      </div>

      <div className="dashboard-stat-grid">
        {cards.map(({ key, label, href, Icon, accent }) => (
          <Link
            className={`dashboard-stat-card${accent ? " is-highlight" : ""}`}
            href={href}
            key={key}
          >
            <span aria-hidden="true" className="dashboard-stat-icon">
              <Icon className="h-4 w-4" />
            </span>
            <strong>{loading ? "—" : (summary?.[key] ?? 0)}</strong>
            <span className="dashboard-stat-label">{label}</span>
            <span aria-hidden="true" className="dashboard-stat-arrow">
              <ArrowUpRightIcon className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>

      <div className="dashboard-shortcuts">
        <div className="dashboard-shortcuts-head">
          <span className="admin-eyebrow">AKSI CEPAT</span>
          <h2>Mulai kelola konten.</h2>
          <p>
            Pilih modul yang sering digunakan untuk memperbarui informasi
            website atau meninjau pesan terbaru.
          </p>
        </div>
        <div className="dashboard-shortcut-grid">
          {QUICK_SHORTCUTS.map(({ label, desc, href, Icon }) => (
            <Link className="dashboard-shortcut-tile" href={href} key={href}>
              <span aria-hidden="true" className="dashboard-shortcut-icon">
                <Icon className="h-4 w-4" />
              </span>
              <span className="dashboard-shortcut-copy">
                <strong>{label}</strong>
                <small>{desc}</small>
              </span>
              <ArrowUpRightIcon className="h-4 w-4 shrink-0 dashboard-shortcut-arrow" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
