"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";
import {
  useTokrafStore,
  formatRupiah,
  getCategoryName,
} from "@/components/sections/tokraf/demo-store";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { ProductMonogram } from "@/components/sections/tokraf/tokraf-subnav";

function KatalogContent() {
  const { products, categories } = useTokrafStore();
  const searchParams = useSearchParams();

  const initialCategory = searchParams.get("kategori") ?? "all";
  const [selectedCategory, setSelectedCategory] =
    useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === "terbit"),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return publishedProducts.filter((product) => {
      const categoryName = getCategoryName(product);
      const matchCategory =
        selectedCategory === "all" ||
        String(product.id_kategori) === selectedCategory ||
        categoryName.toLowerCase() === selectedCategory.toLowerCase() ||
        categories.some(
          (c) =>
            c.slug === selectedCategory &&
            (c.id_kategori === product.id_kategori ||
              c.nama.toLowerCase() === categoryName.toLowerCase())
        );

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        product.nama.toLowerCase().includes(q) ||
        (product.deskripsi ?? "").toLowerCase().includes(q) ||
        categoryName.toLowerCase().includes(q);

      return matchCategory && matchSearch;
    });
  }, [publishedProducts, selectedCategory, searchQuery, categories]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF7EC] pt-8 pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -left-24 h-72 w-72 rounded-full bg-[#FF6467]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <Breadcrumb current="Katalog" />

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="type-eyebrow text-[#630100]">
              Merchandise &amp; Produksi
            </span>
            <h1 className="type-h1 font-display mt-1 tracking-wide text-[#630100] uppercase">
              Katalog Produk TOKRAF
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-neutral-600 sm:text-sm">
              Pilih item untuk melihat spesifikasi varian, harga bertingkat
              berdasarkan kuantitas, atau langsung masukkan ke nota estimasi.
            </p>
          </div>

          {/* Search Pill */}
          <div className="glass-search-pill flex w-full items-center gap-2 px-4 py-2 lg:max-w-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-4 w-4 shrink-0 text-[#630100]"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari korsa, kaos, mug, banner..."
              className="w-full bg-transparent text-xs text-neutral-800 placeholder:text-neutral-400 focus:outline-none sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-semibold text-[#630100] hover:bg-[#630100]/10"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5">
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
        {filteredProducts.length === 0 ? (
          <div className="glass-card mx-auto mt-10 max-w-md p-8 text-center">
            <p className="font-display text-xl tracking-wide text-[#630100]">
              PRODUK TIDAK DITEMUKAN
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              Coba ubah kata kunci pencarian atau pilih kategori lain.
            </p>
            <Button
              type="button"
              variant="primary"
              size="md"
              className="mt-5"
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
            >
              Tampilkan Semua Produk
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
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

                    <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <Button
                        href={`/tokraf/kalkulator?produk=${product.slug}`}
                        variant="primary"
                        size="sm"
                      >
                        + Tambah ke Nota
                      </Button>
                      <Button
                        href={`/tokraf/produk/${product.slug}`}
                        variant="outline"
                        size="sm"
                      >
                        Detail Varian
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TokrafKatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFF7EC] p-8 text-center text-sm text-neutral-600">
          Memuat katalog TOKRAF...
        </div>
      }
    >
      <KatalogContent />
    </Suspense>
  );
}
