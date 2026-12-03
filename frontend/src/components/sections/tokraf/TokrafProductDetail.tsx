"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Button from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import {
  useTokrafStore,
  formatRupiah,
  getUnitPrice,
  getCategoryName,
} from "@/components/sections/tokraf/demo-store";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { ProductMonogram } from "@/components/sections/tokraf/tokraf-subnav";

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";

  const { products } = useTokrafStore();

  const product = useMemo(
    () =>
      products.find((p) => p.slug === slug && p.status === "terbit") ??
      products.find((p) => p.slug === slug),
    [products, slug]
  );

  const minQuantity = useMemo(() => {
    if (!product || product.price_tiers.length === 0) return 1;
    return Math.min(...product.price_tiers.map((t) => t.min_quantity));
  }, [product]);

  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (!product) return;
    setQuantity(minQuantity);

    const defaults: Record<string, string> = {};
    product.variants.forEach((variant) => {
      if (variant.required && variant.options.length > 0) {
        defaults[variant.name] = variant.options[0].value;
      } else {
        defaults[variant.name] = "";
      }
    });
    setSelectedOptions(defaults);
  }, [product, minQuantity]);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FFF7EC] pt-8 pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Breadcrumb current="Produk Tidak Ditemukan" />
          <div className="glass-card mx-auto max-w-lg p-10 text-center">
            <h1 className="type-h2 font-display text-[#630100] uppercase">
              Produk Tidak Ditemukan
            </h1>
            <p className="mt-2 text-xs text-neutral-600 sm:text-sm">
              Produk yang Anda cari mungkin sudah tidak tersedia atau tautannya
              berubah.
            </p>
            <Button
              href="/tokraf/katalog"
              variant="primary"
              size="lg"
              className="mt-6"
            >
              Kembali ke Katalog
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const startingPrice =
    product.price_tiers.length > 0
      ? Math.min(...product.price_tiers.map((t) => t.unit_price))
      : 0;

  const highestBasePrice =
    product.price_tiers.length > 0
      ? Math.max(...product.price_tiers.map((t) => t.unit_price))
      : 0;

  const unitPrice =
    getUnitPrice(product, quantity, selectedOptions) ?? 0;
  const subtotal = unitPrice * quantity;

  const calculatorParams = new URLSearchParams({
    produk: product.slug,
    qty: String(quantity),
  });
  Object.entries(selectedOptions).forEach(([k, v]) => {
    if (v) calculatorParams.set(`var_${k}`, v);
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF7EC] pt-8 pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-24 h-80 w-80 rounded-full bg-[#FF6467]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <Breadcrumb current={product.nama} />

        {/* Title Header */}
        <div className="mb-8">
          <span className="type-eyebrow text-[#630100]">
            Spesifikasi &amp; Simulasi Harga
          </span>
          <h1 className="type-h1 font-display mt-1 tracking-wide text-[#630100] uppercase">
            Detail Produk &mdash; {product.nama}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-neutral-600 sm:text-sm">
            {product.deskripsi}
          </p>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left: Monogram Visual Preview & Highlights */}
          <div className="space-y-5 lg:col-span-5">
            <div className="glass-card p-4">
              {product.foto ? (
                <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-[#630100]/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={product.nama}
                    className="h-full w-full object-cover"
                    src={product.foto}
                  />
                </div>
              ) : (
                <ProductMonogram
                  nama={product.nama}
                  kategori={product.kategori?.nama ?? "TOKRAF"}
                  aspectClass="aspect-square"
                  sizeClass="text-6xl sm:text-7xl"
                />
              )}
            </div>

            {/* Category & Starting Price Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#630100]/10 px-3.5 py-1 text-xs font-semibold text-[#630100]">
                {getCategoryName(product)}
              </span>
              <span className="rounded-full border border-[#630100]/20 bg-white/75 px-3.5 py-1 text-xs font-semibold text-neutral-700">
                Minimum Order {minQuantity} Pcs
              </span>
            </div>

            <p className="text-xs font-semibold text-neutral-700 sm:text-sm">
              Harga Estimasi Base:{" "}
              <span className="font-bold text-[#630100]">
                {startingPrice === highestBasePrice
                  ? `${formatRupiah(startingPrice)} / pcs`
                  : `${formatRupiah(startingPrice)} – ${formatRupiah(highestBasePrice)} / pcs`}
              </span>
            </p>

            {/* Info Card */}
            <div className="glass-card p-5">
              <h2 className="type-h3 font-display tracking-wide text-[#630100] uppercase">
                Informasi Produksi &amp; Layanan
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-neutral-600">
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#630100]" />
                  <span>
                    Konsultasi mockup desain &amp; penempatan logo gratis
                    sebelum produksi.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#630100]" />
                  <span>
                    Harga otomatis menyesuaikan tier kuantitas pesanan.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#630100]" />
                  <span>
                    Pengambilan pesanan dapat dilakukan langsung di Sekretariat
                    HIMATIKA.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Variant Configurator & Calculator CTA */}
          <div className="glass-card p-6 sm:p-8 lg:col-span-7">
            <h2 className="type-h2 font-display tracking-wide text-[#630100] uppercase">
              Konfigurasi Varian &amp; Jumlah Pesanan
            </h2>

            <div className="mt-6 space-y-6">
              {product.variants.map((variant, vIdx) => (
                <div key={variant.name}>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-neutral-800 sm:text-sm">
                      {vIdx + 1}. {variant.name}
                    </label>
                    <span className="text-[11px] text-neutral-400">
                      {variant.required ? "Wajib dipilih" : "Opsional"}
                    </span>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {!variant.required && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedOptions((prev) => ({
                            ...prev,
                            [variant.name]: "",
                          }))
                        }
                        className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 text-left text-xs transition ${
                          !selectedOptions[variant.name]
                            ? "border-[#630100] bg-[#630100]/10 font-semibold text-[#630100]"
                            : "border-[#630100]/15 bg-white/75 text-neutral-600 hover:border-[#630100]/40"
                        }`}
                      >
                        <span>Standar (Tanpa Tambahan)</span>
                        <span>Rp 0</span>
                      </button>
                    )}

                    {variant.options.map((opt) => {
                      const isSelected =
                        selectedOptions[variant.name] === opt.value;

                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setSelectedOptions((prev) => ({
                              ...prev,
                              [variant.name]: opt.value,
                            }))
                          }
                          className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-4 py-3 text-left text-xs transition ${
                            isSelected
                              ? "border-[#630100] bg-[#630100]/10 font-semibold text-[#630100] ring-1 ring-[#630100]/30"
                              : "border-[#630100]/15 bg-white/75 text-neutral-700 hover:border-[#630100]/40"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                isSelected
                                  ? "border-[#630100]"
                                  : "border-neutral-400"
                              }`}
                            >
                              {isSelected && (
                                <span className="h-2 w-2 rounded-full bg-[#630100]" />
                              )}
                            </span>
                            <span>{opt.label}</span>
                          </span>

                          <span className="shrink-0 font-semibold text-[#630100]">
                            {opt.price_adjustment === 0
                              ? "Termasuk"
                              : opt.price_adjustment > 0
                              ? `+${formatRupiah(opt.price_adjustment)}`
                              : formatRupiah(opt.price_adjustment)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Jumlah Pesanan */}
              <div>
                <label
                  htmlFor="detail-qty"
                  className="block text-xs font-bold text-neutral-800 sm:text-sm"
                >
                  {product.variants.length + 1}. Jumlah Pesanan (Pcs)
                </label>

                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-full border border-[#630100]/20 bg-white/85 px-2 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((prev) => Math.max(minQuantity, prev - 1))
                      }
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-[#630100] hover:bg-[#630100]/10"
                    >
                      &minus;
                    </button>
                    <input
                      id="detail-qty"
                      type="number"
                      min={minQuantity}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(
                          Math.max(minQuantity, Number(e.target.value) || minQuantity)
                        )
                      }
                      className="w-16 bg-transparent text-center text-sm font-bold text-neutral-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => prev + 1)}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-[#630100] hover:bg-[#630100]/10"
                    >
                      +
                    </button>
                  </div>

                  {/* Quick Tier Shortcuts */}
                  <div className="flex flex-wrap gap-1.5">
                    {product.price_tiers.map((tier) => (
                      <button
                        key={tier.min_quantity}
                        type="button"
                        onClick={() => setQuantity(tier.min_quantity)}
                        className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                          quantity >= tier.min_quantity &&
                          (!tier.max_quantity || quantity <= tier.max_quantity)
                            ? "bg-[#630100] text-white"
                            : "bg-white/75 text-neutral-600 hover:bg-[#630100]/10 hover:text-[#630100]"
                        }`}
                      >
                        {tier.max_quantity
                          ? `${tier.min_quantity}–${tier.max_quantity} pcs`
                          : `≥ ${tier.min_quantity} pcs`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Price Summary Box */}
              <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#630100]/15 bg-[#630100]/5 p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs text-neutral-500">Harga per Pcs:</p>
                  <p className="font-display text-2xl tracking-wide text-[#630100]">
                    {formatRupiah(unitPrice)}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs text-neutral-500">
                    Total Subtotal ({quantity} Pcs):
                  </p>
                  <p className="font-display text-3xl tracking-wide text-[#630100]">
                    {formatRupiah(subtotal)}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-1">
                <Button
                  href={`/tokraf/kalkulator?${calculatorParams.toString()}`}
                  variant="primary"
                  size="xl"
                  className="w-full shadow-lg shadow-[#630100]/20"
                >
                  <span>+ Masukkan ke Kalkulator Nota</span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Matriks Pricelist & Daftar Harga Lengkap */}
        <section className="mt-14">
          <h2 className="type-h2 font-display tracking-wide text-[#630100] uppercase">
            Matriks Pricelist &amp; Daftar Harga Bertingkat
          </h2>

          <div className="glass-card mt-5 overflow-hidden p-6 sm:p-8">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#630100]/15 text-[#630100]">
                    <th className="pb-3 font-bold">Tier Kuantitas</th>
                    <th className="pb-3 font-bold">Harga Dasar / Pcs</th>
                    <th className="pb-3 font-bold">
                      Estimasi Varian Terpilih / Pcs
                    </th>
                    <th className="pb-3 font-bold">Status Tier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#630100]/10">
                  {product.price_tiers.map((tier) => {
                    const isCurrentTier =
                      quantity >= tier.min_quantity &&
                      (!tier.max_quantity || quantity <= tier.max_quantity);
                    const tierConfiguredUnit =
                      getUnitPrice(
                        product,
                        tier.min_quantity,
                        selectedOptions
                      ) ?? 0;

                    return (
                      <tr
                        key={tier.min_quantity}
                        className={
                          isCurrentTier ? "bg-[#630100]/5 font-semibold" : ""
                        }
                      >
                        <td className="py-3.5 text-[#630100]">
                          {tier.max_quantity
                            ? `${tier.min_quantity} – ${tier.max_quantity} Pcs`
                            : `> ${tier.min_quantity - 1} Pcs`}
                        </td>
                        <td className="py-3.5 text-neutral-800">
                          {formatRupiah(tier.unit_price)}
                        </td>
                        <td className="py-3.5 font-semibold text-[#630100]">
                          {formatRupiah(tierConfiguredUnit)}
                        </td>
                        <td className="py-3.5">
                          {isCurrentTier ? (
                            <span className="rounded-full bg-[#630100] px-3 py-0.5 text-[11px] font-medium text-white">
                              Aktif ({quantity} pcs)
                            </span>
                          ) : (
                            <span className="text-neutral-400">&mdash;</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 rounded-lg border border-[#630100]/15 bg-[#FFF7EC]/90 px-4 py-3 text-xs font-medium text-[#630100]">
              * Untuk pemesanan jumlah besar / kebutuhan kepanitiaan khusus,
              hubungi Admin WA TOKRAF untuk penawaran paket.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function TokrafProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFF7EC] p-8 text-center text-sm text-neutral-600">
          Memuat produk TOKRAF...
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
