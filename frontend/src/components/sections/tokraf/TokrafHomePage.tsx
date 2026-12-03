"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import {
  useTokrafStore,
  formatRupiah,
  getCategoryName,
} from "@/components/sections/tokraf/demo-store";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { ProductMonogram } from "@/components/sections/tokraf/tokraf-subnav";
import KalkulatorNotaCard from "@/components/sections/tokraf/KalkulatorNotaCard";

export default function TokrafHomePage() {
  const { products, categories, profile } = useTokrafStore();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === "terbit"),
    [products]
  );

  const visibleProducts = useMemo(() => {
    if (selectedCategory === "all") return publishedProducts;
    const match = categories.find(
      (c) =>
        c.slug === selectedCategory ||
        String(c.id_kategori) === selectedCategory
    );
    if (!match) return publishedProducts;
    return publishedProducts.filter(
      (p) => p.id_kategori === match.id_kategori
    );
  }, [publishedProducts, selectedCategory, categories]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF7EC] pt-8 pb-24">
      {/* Ambient Dust Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-24 h-80 w-80 rounded-full bg-[#FF6467]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-96 -left-24 h-80 w-80 rounded-full bg-[#630100]/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <Breadcrumb />

        {/* Header Compact */}
        <div className="mb-6">
          <span className="type-eyebrow inline-flex items-center rounded-full bg-[#630100]/10 px-3.5 py-1 text-[#630100]">
            Ekonomi Kreatif HIMATIKA
          </span>
          <h1 className="type-h1 font-display mt-3 tracking-wide text-[#630100] uppercase">
            {profile.nama_toko || "TOKRAF - TOKO KREATIF HIMATIKA"}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-neutral-600 sm:text-sm">
            {profile.deskripsi ||
              "Katalog merchandise resmi dan kalkulator estimasi nota pesanan terpadu untuk korsa, kaos, souvenir, dan kebutuhan cetak organisasi."}
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          {/* Left: 2/3 — Filters + Product Grid */}
          <div className="lg:col-span-2">
            {/* Category Filter Pills */}
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="filter"
                size="pill"
                active={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
              >
                Semua Produk ({publishedProducts.length})
              </Button>

              {categories.map((cat) => {
                const isActive =
                  selectedCategory === String(cat.id_kategori) ||
                  selectedCategory === cat.slug;

                return (
                  <Button
                    key={cat.id_kategori}
                    type="button"
                    variant="filter"
                    size="pill"
                    active={isActive}
                    onClick={() => setSelectedCategory(String(cat.id_kategori))}
                  >
                    {cat.nama}
                  </Button>
                );
              })}
            </div>

            {/* Product Grid */}
            {visibleProducts.length === 0 ? (
              <div className="glass-card mx-auto mt-8 max-w-md p-8 text-center">
                <p className="font-display text-xl tracking-wide text-[#630100]">
                  PRODUK TIDAK DITEMUKAN
                </p>
                <p className="mt-2 text-xs text-neutral-500">
                  Coba pilih kategori lain.
                </p>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="mt-5"
                  onClick={() => setSelectedCategory("all")}
                >
                  Tampilkan Semua Produk
                </Button>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {visibleProducts.map((product) => {
                  const startingPrice =
                    product.price_tiers.length > 0
                      ? Math.min(...product.price_tiers.map((t) => t.unit_price))
                      : 0;

                  const minQty =
                    product.price_tiers.length > 0
                      ? Math.min(...product.price_tiers.map((t) => t.min_quantity))
                      : 1;

                  const categoryName = getCategoryName(product);

                  return (
                    <article
                      key={product.id_produk}
                      className="glass-card flex flex-col p-4 transition-transform duration-300 hover:-translate-y-1"
                    >
                      <Link href={`/tokraf/produk/${product.slug}`}>
                        <ProductMonogram
                          nama={product.nama}
                          kategori={categoryName}
                          aspectClass="aspect-[4/3]"
                        />
                      </Link>

                      <div className="mt-4 flex flex-1 flex-col px-1 pb-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#630100]/10 px-3 py-0.5 text-[11px] font-semibold text-[#630100]">
                            {categoryName}
                          </span>
                          <span className="text-[11px] font-medium text-neutral-500">
                            Min. {minQty} pcs
                          </span>
                        </div>

                        <h2 className="type-h3 font-display mt-2.5 tracking-wide text-neutral-900 uppercase">
                          <Link
                            href={`/tokraf/produk/${product.slug}`}
                            className="transition-colors hover:text-[#630100]"
                          >
                            {product.nama}
                          </Link>
                        </h2>

                        <p className="mt-1 text-xs font-bold text-[#630100] sm:text-sm">
                          Mulai {formatRupiah(startingPrice)}
                        </p>

                        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-neutral-500">
                          {product.deskripsi}
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <Button
                            href={`/tokraf/produk/${product.slug}`}
                            variant="outline"
                            size="xs"
                          >
                            Detail Varian
                          </Button>
                          <Button href="#kalkulator" variant="primary" size="xs">
                            Hitung Harga
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="mt-8 text-center">
              <Link
                href="/tokraf/katalog"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#630100] transition-all hover:gap-2.5"
              >
                <span>Lihat Semua Katalog</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Right: 1/3 — Calculator Card */}
          <div id="kalkulator" className="scroll-mt-24 lg:col-span-1">
            <KalkulatorNotaCard />
          </div>
        </div>
      </div>
    </div>
  );
}
