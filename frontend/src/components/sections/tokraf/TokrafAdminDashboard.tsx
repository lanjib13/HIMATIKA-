"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { useTokrafDemoStore } from "./demo-store";

export default function TokrafAdminDashboard() {
  const { data, ready, error } = useTokrafDemoStore();
  const published =
    data?.products.filter((product) => product.status === "terbit").length ?? 0;
  const variantsCount =
    data?.products.reduce((acc, product) => acc + product.variants.length, 0) ??
    0;

  const cards = [
    {
      key: "produk",
      label: "Produk",
      value: data?.products.length ?? 0,
      href: "/dashboard/tokraf/produk",
    },
    {
      key: "terbit",
      label: "Produk terbit",
      value: published,
      href: "/dashboard/tokraf/produk",
      accent: true,
    },
    {
      key: "kategori",
      label: "Kategori",
      value: data?.categories.length ?? 0,
      href: "/dashboard/tokraf/kategori",
    },
    {
      key: "varian",
      label: "Varian & harga",
      value: variantsCount,
      href: "/dashboard/tokraf/varian",
    },
    {
      key: "pesanan",
      label: "Pesanan",
      value: null,
      href: "/dashboard/tokraf/pesanan",
    },
    {
      key: "profil",
      label: "Profil toko",
      value: null,
      href: "/dashboard/tokraf/profil",
    },
  ];

  return (
    <section className="tokraf-admin-page">
      <header className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">TOKRAF · EKRAF HIMATIKA</span>
          <h1>Kelola toko kreatif</h1>
          <p>Ringkasan katalog, kategori, harga, dan profil toko.</p>
        </div>
      </header>

      {error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}

      <div className="dashboard-section-title">
        <div>
          <h2>Ringkasan data</h2>
          <p>Jumlah data terbaru dari toko TOKRAF.</p>
        </div>
        <span>{ready ? "DATA TOKRAF" : "Memuat…"}</span>
      </div>

      <div className="dashboard-stat-grid">
        {cards.map((card, index) => (
          <Link
            className={`dashboard-stat-card${card.accent ? " is-highlight" : ""}`}
            href={card.href}
            key={card.key}
          >
            <span className="dashboard-stat-index">
              {String(index + 1).padStart(2, "0")}
            </span>
            <strong>{!ready ? "—" : (card.value ?? "—")}</strong>
            <span>{card.label}</span>
            <span aria-hidden="true" className="dashboard-stat-arrow">
              <ArrowUpRightIcon className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
