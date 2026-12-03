"use client";

import Link from "next/link";
import { useReveal } from "@/hooks/use-reveal";
import Button from "@/components/ui/Button";
import {
  formatRupiah,
  TokrafDemoStore,
  useTokrafDemoStore,
} from "../tokraf/demo-store";

/** Urutan produk yang dianggap paling banyak dilihat/dipesan (paling populer). */
const POPULAR_SLUGS = [
  "t-shirt",
  "korsa-work-shirt",
  "polo-shirt",
  "lanyard",
];

function StoreGridContent() {
  const { data, ready } = useTokrafDemoStore();
  const published =
    data?.products.filter((item) => item.status === "terbit") ?? [];

  if (!ready) return null;

  const ranked = [...published].sort((a, b) => {
    const ia = POPULAR_SLUGS.indexOf(a.slug);
    const ib = POPULAR_SLUGS.indexOf(b.slug);
    const ra = ia === -1 ? Infinity : ia;
    const rb = ib === -1 ? Infinity : ib;
    return ra - rb;
  });

  const featured = ranked.slice(0, 4);

  return (
    <>
      {featured.map((product) => {
        const startingPrice = Math.min(
          ...product.price_tiers.map((tier) => tier.unit_price),
        );
        return (
          <Link
            className="store-product-card glass-card"
            href={`/tokraf/produk/${product.slug}`}
            key={product.id_produk}
          >
            <span aria-hidden="true" className="store-product-art">
              {product.nama.slice(0, 2).toUpperCase()}
            </span>
            <span className="store-product-name">{product.nama}</span>
            <strong>{formatRupiah(startingPrice)}</strong>
          </Link>
        );
      })}
    </>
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
          <p className="eyebrow">TOKRAF Store</p>
          <h2 id="tokraf-store-title">Custom Produk Sesuai Keinginanmu</h2>
          <p className="tokraf-store-subtitle">
            Dari kaos, korsa, seragam, hingga merchandise unik — semua produk bisa
            dikustomisasi sesuai kebutuhanmu.
          </p>
        </div>

        <TokrafDemoStore>
          <div className="tokraf-store-grid">
            <StoreGridContent />
          </div>
        </TokrafDemoStore>

        <div className="tokraf-store-action">
          <Button href="/tokraf" variant="primary" size="wide">
            Selengkapnya <span aria-hidden="true">↗</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
