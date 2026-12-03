"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useReveal } from "@/hooks/use-reveal";
import Button from "@/components/ui/Button";
import {
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  ShoppingCartIcon,
  StarIcon,
} from "@/components/ui/Icons";
import {
  formatRupiah,
  TokrafDemoStore,
  useTokrafDemoStore,
} from "../tokraf/demo-store";

/** Urutan produk yang dianggap paling populer. */
const POPULAR_SLUGS = [
  "t-shirt",
  "korsa-work-shirt",
  "polo-shirt",
  "lanyard",
  "hoodie",
];

const SLOT_BADGES: Record<number, string> = {
  [-2]: "NEW",
  [-1]: "TRENDING",
  [0]: "BEST SELLER",
  [1]: "POPULAR",
  [2]: "CUSTOM",
};

function StoreSpotlightContent() {
  const { data, ready } = useTokrafDemoStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({});

  const ranked = useMemo(() => {
    const published =
      data?.products.filter((item) => item.status === "terbit") ?? [];
    return [...published].sort((a, b) => {
      const ia = POPULAR_SLUGS.indexOf(a.slug);
      const ib = POPULAR_SLUGS.indexOf(b.slug);
      const ra = ia === -1 ? Infinity : ia;
      const rb = ib === -1 ? Infinity : ib;
      return ra - rb;
    });
  }, [data?.products]);

  if (!ready || ranked.length === 0) return null;

  const total = ranked.length;
  const centerIdx = ((activeIndex % total) + total) % total;

  // Tentukan slot relatif yang ditampilkan (5 kartu jika >= 5 produk, 3 kartu jika >= 3, dst.)
  const offsets =
    total >= 5
      ? [-2, -1, 0, 1, 2]
      : total >= 3
        ? [-1, 0, 1]
        : total === 2
          ? [0, 1]
          : [0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const toggleLike = (id: number) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="tokraf-spotlight-wrap">
      {total > 1 && (
        <button
          aria-label="Produk sebelumnya"
          className="tokraf-spotlight-nav tokraf-spotlight-nav--prev"
          onClick={handlePrev}
          type="button"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
      )}

      <div className="tokraf-spotlight-row">
        {offsets.map((offset) => {
          const itemIdx = (centerIdx + offset + total) % total;
          const product = ranked[itemIdx];
          const isCenter = offset === 0;
          const abs = Math.abs(offset);
          const startingPrice = product.price_tiers.length
            ? Math.min(...product.price_tiers.map((tier) => tier.unit_price))
            : 0;
          const minOrder = product.price_tiers.length
            ? Math.min(...product.price_tiers.map((tier) => tier.min_quantity))
            : 1;
          const variantCount = product.variants.length;
          const badge = SLOT_BADGES[offset] ?? "POPULAR";
          const isLiked = Boolean(likedIds[product.id_produk]);
          const href = `/tokraf/produk/${product.slug}`;

          const tierClass = isCenter
            ? "is-center"
            : abs === 1
              ? "is-near"
              : "is-far";

          return (
            <article
              className={`tokraf-spot-card ${tierClass}`}
              key={`${product.id_produk}-${offset}`}
              onClick={() => {
                if (!isCenter) setActiveIndex(itemIdx);
              }}
            >
              {/* Baris Atas: Badge & Favorit */}
              <div className="tokraf-spot-top">
                <span className="tokraf-spot-badge">{badge}</span>
                <button
                  aria-label={`Simpan ${product.nama}`}
                  aria-pressed={isLiked}
                  className={`tokraf-spot-heart${isLiked ? " is-liked" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(product.id_produk);
                  }}
                  type="button"
                >
                  <HeartIcon
                    className="h-4 w-4"
                    fill={isLiked ? "currentColor" : "none"}
                  />
                </button>
              </div>

              {/* Area Visual Produk */}
              <Link
                className="tokraf-spot-media"
                href={href}
                onClick={(e) => {
                  if (!isCenter) {
                    e.preventDefault();
                    setActiveIndex(itemIdx);
                  }
                }}
              >
                {product.foto ? (
                  <Image
                    alt={product.nama}
                    className="tokraf-spot-img"
                    fill
                    sizes="(max-width: 640px) 85vw, (max-width: 1024px) 36vw, 24vw"
                    src={product.foto}
                    unoptimized
                  />
                ) : (
                  <span aria-hidden="true" className="tokraf-spot-monogram">
                    {product.nama.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </Link>

              {/* Indikator 3 titik dekoratif di bawah visual */}
              <div aria-hidden="true" className="tokraf-spot-dots">
                <span className={isCenter ? "is-active" : ""} />
                <span className={!isCenter && abs === 1 ? "is-active" : ""} />
                <span className={abs === 2 ? "is-active" : ""} />
              </div>

              {/* Nama, Deskripsi & Meta */}
              <div className="tokraf-spot-body">
                <h3 className="tokraf-spot-title">
                  {isCenter ? (
                    <Link href={href}>{product.nama}</Link>
                  ) : (
                    product.nama
                  )}
                </h3>

                <p className="tokraf-spot-desc">
                  {product.deskripsi?.trim() ||
                    "Merchandise custom berkualitas tinggi dari TOKRAF HIMATIKA."}
                </p>

                <div className="tokraf-spot-meta">
                  <StarIcon
                    className="h-3.5 w-3.5 shrink-0 text-[#D99B26]"
                    fill="#D99B26"
                  />
                  <span>
                    Min. {minOrder} pcs
                    {variantCount > 0 ? ` (${variantCount} varian)` : ""}
                  </span>
                </div>
              </div>

              {/* Footer: Harga & Tombol Aksi */}
              <div className="tokraf-spot-footer">
                <strong className="tokraf-spot-price">
                  {formatRupiah(startingPrice)}
                </strong>

                {isCenter ? (
                  <Link className="tokraf-spot-cta" href={href}>
                    <ShoppingCartIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Pesan</span>
                  </Link>
                ) : (
                  <Link
                    aria-label={`Lihat ${product.nama}`}
                    className="tokraf-spot-cart-btn"
                    href={href}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ShoppingCartIcon className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {total > 1 && (
        <button
          aria-label="Produk berikutnya"
          className="tokraf-spotlight-nav tokraf-spotlight-nav--next"
          onClick={handleNext}
          type="button"
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

export default function TokrafStoreSection() {
  const ref = useReveal<HTMLDivElement>();

  return (
    <section
      aria-labelledby="tokraf-store-title"
      className="tokraf-store-section"
      id="tokraf-store"
    >
      <div ref={ref} className="tokraf-store-layout reveal">
        <div className="tokraf-store-heading">
          <h2 id="tokraf-store-title">Custom Produk Sesuai Keinginanmu</h2>
          <p className="tokraf-store-subtitle">
            Dari kaos, korsa, seragam, hingga merchandise unik — semua produk
            bisa dikustomisasi sesuai kebutuhanmu.
          </p>
        </div>

        <TokrafDemoStore>
          <StoreSpotlightContent />
        </TokrafDemoStore>

        <div className="tokraf-store-action">
          <Button href="/tokraf" variant="primary" size="wide">
            <span>Selengkapnya</span>
            <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
          </Button>
        </div>
      </div>
    </section>
  );
}
