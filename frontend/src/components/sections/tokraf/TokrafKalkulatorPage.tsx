"use client";

import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";
import {
  useTokrafStore,
  formatRupiah,
  getUnitPrice,
  getCategoryName,
} from "@/components/sections/tokraf/demo-store";
import Breadcrumb from "@/components/layout/Breadcrumb";
import {
  ProductMonogram,
  formatWhatsAppNumber,
} from "@/components/sections/tokraf/tokraf-subnav";

interface NotaItem {
  id: string;
  id_produk: number;
  nama: string;
  kategori: string;
  quantity: number;
  selectedOptions: Record<string, string>;
  variantSummary: string;
  unitPrice: number;
  subtotal: number;
}

function KalkulatorContent() {
  const { products, profile } = useTokrafStore();
  const searchParams = useSearchParams();

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === "terbit"),
    [products]
  );

  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [quantity, setQuantity] = useState<number>(1);
  const [notaItems, setNotaItems] = useState<NotaItem[]>([]);
  const [customerName, setCustomerName] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [orderId, setOrderId] = useState<string>("#TKRF-2026-8941");

  useEffect(() => {
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    setOrderId(`#TKRF-2026-${randomCode}`);
  }, []);

  // Initialize selected product from query param or first published product
  useEffect(() => {
    if (publishedProducts.length === 0) return;

    const querySlug = searchParams.get("produk");
    const target =
      publishedProducts.find((p) => p.slug === querySlug) ??
      publishedProducts[0];

    setSelectedSlug(target.slug);

    const minQty =
      target.price_tiers.length > 0
        ? Math.min(...target.price_tiers.map((t) => t.min_quantity))
        : 1;
    const queryQty = Number(searchParams.get("qty"));
    setQuantity(queryQty >= minQty ? queryQty : minQty);

    const initOpts: Record<string, string> = {};
    target.variants.forEach((v) => {
      const fromQuery = searchParams.get(`var_${v.name}`);
      if (fromQuery && v.options.some((o) => o.value === fromQuery)) {
        initOpts[v.name] = fromQuery;
      } else if (v.required && v.options.length > 0) {
        initOpts[v.name] = v.options[0].value;
      } else {
        initOpts[v.name] = "";
      }
    });
    setSelectedOptions(initOpts);
  }, [publishedProducts, searchParams]);

  const activeProduct = useMemo(
    () =>
      publishedProducts.find((p) => p.slug === selectedSlug) ??
      publishedProducts[0],
    [publishedProducts, selectedSlug]
  );

  function handleSelectProduct(slug: string) {
    setSelectedSlug(slug);
    const prod = publishedProducts.find((p) => p.slug === slug);
    if (!prod) return;

    const minQty =
      prod.price_tiers.length > 0
        ? Math.min(...prod.price_tiers.map((t) => t.min_quantity))
        : 1;
    setQuantity(minQty);

    const defaults: Record<string, string> = {};
    prod.variants.forEach((v) => {
      defaults[v.name] =
        v.required && v.options.length > 0 ? v.options[0].value : "";
    });
    setSelectedOptions(defaults);
  }

  const minQuantity = useMemo(() => {
    if (!activeProduct || activeProduct.price_tiers.length === 0) return 1;
    return Math.min(...activeProduct.price_tiers.map((t) => t.min_quantity));
  }, [activeProduct]);

  const currentUnitPrice = activeProduct
    ? (getUnitPrice(activeProduct, quantity, selectedOptions) ?? 0)
    : 0;
  const currentSubtotal = currentUnitPrice * quantity;

  function buildVariantSummary(): string {
    if (!activeProduct) return "";
    return activeProduct.variants
      .map((v) => {
        const val = selectedOptions[v.name];
        const opt = v.options.find((o) => o.value === val);
        return opt ? `${v.name}: ${opt.label}` : null;
      })
      .filter(Boolean)
      .join(" | ");
  }

  function handleAddToNota(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeProduct) return;

    const variantSummary = buildVariantSummary();
    const newItem: NotaItem = {
      id: `${activeProduct.id_produk}-${Date.now()}`,
      id_produk: activeProduct.id_produk,
      nama: activeProduct.nama,
      kategori: getCategoryName(activeProduct),
      quantity,
      selectedOptions: { ...selectedOptions },
      variantSummary,
      unitPrice: currentUnitPrice,
      subtotal: currentSubtotal,
    };

    setNotaItems((prev) => [...prev, newItem]);
  }

  function handleRemoveNotaItem(id: string) {
    setNotaItems((prev) => prev.filter((item) => item.id !== id));
  }

  const totalNota = useMemo(() => {
    if (notaItems.length === 0) return currentSubtotal;
    return notaItems.reduce((acc, item) => acc + item.subtotal, 0);
  }, [notaItems, currentSubtotal]);

  const whatsappUrl = useMemo(() => {
    const itemsToSend: NotaItem[] =
      notaItems.length > 0
        ? notaItems
        : activeProduct
        ? [
            {
              id: "preview",
              id_produk: activeProduct.id_produk,
              nama: activeProduct.nama,
              kategori: getCategoryName(activeProduct),
              quantity,
              selectedOptions,
              variantSummary: buildVariantSummary(),
              unitPrice: currentUnitPrice,
              subtotal: currentSubtotal,
            },
          ]
        : [];

    const itemLines = itemsToSend
      .map(
        (item, index) =>
          `${index + 1}. ${item.quantity}x ${item.nama}${
            item.variantSummary ? ` (${item.variantSummary})` : ""
          } — ${formatRupiah(item.unitPrice)}/pcs = ${formatRupiah(item.subtotal)}`
      )
      .join("\n");

    const message = [
      `Halo Admin ${profile.nama_toko || "TOKRAF HIMATIKA"}, saya ingin mengirim Nota Estimasi Pesanan:`,
      `Order ID: ${orderId}`,
      customerName.trim() ? `Pemesan / Organisasi: ${customerName.trim()}` : null,
      "",
      "Rincian Item:",
      itemLines,
      "",
      `Total Estimasi: ${formatRupiah(totalNota)}`,
      notes.trim() ? `Catatan Tambahan: ${notes.trim()}` : null,
    ]
      .filter((line) => line !== null)
      .join("\n");

    return `https://wa.me/${formatWhatsAppNumber(profile.whatsapp_number)}?text=${encodeURIComponent(message)}`;
  }, [
    notaItems,
    activeProduct,
    quantity,
    selectedOptions,
    currentUnitPrice,
    currentSubtotal,
    profile.nama_toko,
    profile.whatsapp_number,
    orderId,
    customerName,
    totalNota,
    notes,
  ]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF7EC] pt-8 pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 right-0 h-80 w-80 rounded-full bg-[#FF6467]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <Breadcrumb current="Kalkulator Nota" />

        {/* Header */}
        <div className="mb-8">
          <span className="type-eyebrow text-[#630100]">
            Simulasi Harga Bertingkat
          </span>
          <h1 className="type-h1 font-display mt-1 tracking-wide text-[#630100] uppercase">
            Kalkulator Nota Estimasi Pesanan
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-neutral-600 sm:text-sm">
            Pilih produk, atur varian serta jumlah pesanan untuk melihat
            penyesuaian harga grosir secara otomatis, lalu kirim nota ke
            WhatsApp Admin TOKRAF.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left: Product, Variant & Tier Configurator */}
          <form
            onSubmit={handleAddToNota}
            className="glass-card space-y-6 p-6 sm:p-8 lg:col-span-7"
          >
            {/* Pilih Produk */}
            <div>
              <label
                htmlFor="calc-product"
                className="block text-xs font-bold text-neutral-800 sm:text-sm"
              >
                Pilih Produk
              </label>
              <select
                id="calc-product"
                value={activeProduct?.slug ?? ""}
                onChange={(e) => handleSelectProduct(e.target.value)}
                className="mt-2 w-full cursor-pointer rounded-full border border-[#630100]/20 bg-white/85 px-4 py-3 text-xs font-semibold text-neutral-900 focus:border-[#630100] focus:outline-none sm:text-sm"
              >
                {publishedProducts.map((prod) => (
                  <option key={prod.id_produk} value={prod.slug}>
                    {prod.nama} ({getCategoryName(prod)})
                  </option>
                ))}
              </select>
            </div>

            {/* Active Product Preview Mini Card */}
            {activeProduct && (
              <div className="flex flex-col items-start gap-4 rounded-[18px] border border-[#630100]/10 bg-white/60 p-4 sm:flex-row sm:items-center">
                <div className="w-20 shrink-0">
                  <ProductMonogram
                    nama={activeProduct.nama}
                    aspectClass="aspect-square"
                    sizeClass="text-2xl"
                  />
                </div>
                <div className="flex-1">
                  <span className="rounded-full bg-[#630100]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#630100]">
                    {getCategoryName(activeProduct)}
                  </span>
                  <h2 className="type-h3 font-display mt-1 text-neutral-900 uppercase">
                    {activeProduct.nama}
                  </h2>
                  <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">
                    {activeProduct.deskripsi}
                  </p>
                </div>
              </div>
            )}

            {/* Dynamic Variants */}
            {activeProduct && activeProduct.variants.length > 0 && (
              <div className="space-y-4">
                {activeProduct.variants.map((variant) => (
                  <div key={variant.name}>
                    <label
                      htmlFor={`calc-var-${variant.name}`}
                      className="block text-xs font-bold text-neutral-800"
                    >
                      {variant.name}{" "}
                      <span className="font-normal text-neutral-400">
                        ({variant.required ? "Wajib" : "Opsional"})
                      </span>
                    </label>
                    <select
                      id={`calc-var-${variant.name}`}
                      value={selectedOptions[variant.name] ?? ""}
                      onChange={(e) =>
                        setSelectedOptions((prev) => ({
                          ...prev,
                          [variant.name]: e.target.value,
                        }))
                      }
                      className="mt-1.5 w-full cursor-pointer rounded-full border border-[#630100]/20 bg-white/85 px-4 py-3 text-xs font-medium text-neutral-800 focus:border-[#630100] focus:outline-none sm:text-sm"
                    >
                      {!variant.required && (
                        <option value="">Standar (Rp 0)</option>
                      )}
                      {variant.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}{" "}
                          {opt.price_adjustment === 0
                            ? "(Termasuk)"
                            : opt.price_adjustment > 0
                            ? `(+${formatRupiah(opt.price_adjustment)})`
                            : `(${formatRupiah(opt.price_adjustment)})`}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity & Tier Breakdown */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="calc-qty"
                  className="text-xs font-bold text-neutral-800 sm:text-sm"
                >
                  Jumlah (Pcs)
                </label>
                <span className="text-[11px] font-medium text-neutral-500">
                  Min. order: {minQuantity} pcs
                </span>
              </div>

              <div className="mt-2 flex items-center gap-3">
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
                    id="calc-qty"
                    type="number"
                    min={minQuantity}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.max(minQuantity, Number(e.target.value) || minQuantity)
                      )
                    }
                    className="w-20 bg-transparent text-center text-sm font-bold text-neutral-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => prev + 1)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-[#630100] hover:bg-[#630100]/10"
                  >
                    +
                  </button>
                </div>

                <div className="text-xs text-neutral-600">
                  Harga satuan aktif:{" "}
                  <strong className="font-bold text-[#630100]">
                    {formatRupiah(currentUnitPrice)}
                  </strong>
                </div>
              </div>

              {/* Tier Pills */}
              {activeProduct && activeProduct.price_tiers.length > 0 && (
                <div className="mt-4">
                  <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                    Skema Harga Bertingkat:
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {activeProduct.price_tiers.map((tier) => {
                      const isActiveTier =
                        quantity >= tier.min_quantity &&
                        (!tier.max_quantity || quantity <= tier.max_quantity);
                      const tierPrice =
                        getUnitPrice(
                          activeProduct,
                          tier.min_quantity,
                          selectedOptions
                        ) ?? 0;

                      return (
                        <button
                          key={tier.min_quantity}
                          type="button"
                          onClick={() => setQuantity(tier.min_quantity)}
                          className={`cursor-pointer rounded-2xl border p-3 text-left transition ${
                            isActiveTier
                              ? "border-[#630100] bg-[#630100]/10 ring-1 ring-[#630100]/25"
                              : "border-[#630100]/15 bg-white/70 hover:border-[#630100]/40"
                          }`}
                        >
                          <span className="block text-[11px] font-semibold text-neutral-600">
                            {tier.max_quantity
                              ? `${tier.min_quantity} – ${tier.max_quantity} pcs`
                              : `≥ ${tier.min_quantity} pcs`}
                          </span>
                          <span className="font-display mt-0.5 block text-lg text-[#630100]">
                            {formatRupiah(tierPrice)}
                            <span className="font-sans text-[10px] font-normal text-neutral-500">
                              /pcs
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Subtotal & Add to Nota Button */}
            <div className="flex flex-col justify-between gap-4 border-t border-[#630100]/10 pt-5 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs text-neutral-500">
                  Subtotal Item Ini:
                </span>
                <p className="font-display text-2xl text-[#630100]">
                  {formatRupiah(currentSubtotal)}
                </p>
              </div>

              <Button
                type="submit"
                variant="fill-white"
                size="lg-responsive"
              >
                + Masukkan ke Nota
              </Button>
            </div>
          </form>

          {/* Right: Sticky Nota Estimasi Pesanan */}
          <aside className="glass-card p-6 sm:p-7 lg:sticky lg:top-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="type-h2 font-display tracking-wide text-[#630100] uppercase">
                Nota Estimasi Pesanan
              </h2>
              <span className="rounded-full bg-[#630100]/10 px-3 py-1 text-[11px] font-bold text-[#630100]">
                ID: {orderId}
              </span>
            </div>

            {/* Ringkasan Item Pesanan */}
            <div className="mt-5 rounded-[18px] border border-[#630100]/10 bg-white/75 p-4">
              <p className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                Ringkasan Item Pesanan
              </p>

              {notaItems.length === 0 ? (
                <div className="mt-2.5 text-xs text-neutral-600">
                  {activeProduct ? (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-neutral-900">
                          {quantity}x {activeProduct.nama}
                        </p>
                        {buildVariantSummary() && (
                          <p className="mt-0.5 text-[11px] text-neutral-500">
                            {buildVariantSummary()}
                          </p>
                        )}
                        <p className="mt-1 font-semibold text-[#630100]">
                          Estimasi: {formatRupiah(currentSubtotal)}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#FFF7EC] px-2.5 py-0.5 text-[10px] font-medium text-[#630100]">
                        Draft
                      </span>
                    </div>
                  ) : (
                    <p>Belum ada item dipilih.</p>
                  )}
                </div>
              ) : (
                <ul className="mt-3 divide-y divide-[#630100]/10">
                  {notaItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="text-xs">
                        <p className="font-semibold text-neutral-900">
                          {item.quantity}x {item.nama}
                        </p>
                        {item.variantSummary && (
                          <p className="mt-0.5 text-[11px] text-neutral-500">
                            {item.variantSummary}
                          </p>
                        )}
                        <p className="mt-0.5 font-semibold text-[#630100]">
                          Subtotal: {formatRupiah(item.subtotal)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveNotaItem(item.id)}
                        aria-label={`Hapus ${item.nama}`}
                        className="cursor-pointer rounded-full p-1.5 text-neutral-400 transition hover:bg-[#FF6467]/15 hover:text-[#630100]"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          className="h-4 w-4"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Total Estimasi */}
            <div className="mt-5 flex items-center justify-between border-b border-[#630100]/10 pb-4">
              <span className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
                Total Estimasi:
              </span>
              <span className="font-display text-3xl tracking-wide text-[#630100]">
                {formatRupiah(totalNota)}
              </span>
            </div>

            {/* Customer Inputs */}
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="nota-customer" className="sr-only">
                  Nama Pemesan / Organisasi
                </label>
                <input
                  id="nota-customer"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama Pemesan / Organisasi"
                  className="w-full rounded-full border border-[#630100]/15 bg-white/85 px-4 py-2.5 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-[#630100] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="nota-notes" className="sr-only">
                  Catatan Tambahan
                </label>
                <textarea
                  id="nota-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan Tambahan (Ukuran, Sablon, Logo, Deadline)"
                  className="w-full resize-none rounded-[18px] border border-[#630100]/15 bg-white/85 px-4 py-2.5 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-[#630100] focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            {/* WhatsApp Submit */}
            <Button
              href={whatsappUrl}
              variant="primary"
              size="xl"
              className="mt-5 w-full shadow-lg shadow-[#630100]/20"
            >
              <span>Pesan via WhatsApp (Kirim Nota &amp; ID)</span>
            </Button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-neutral-400">
              Nota &amp; Order ID ({orderId}) akan otomatis terformat saat
              membuka WhatsApp Admin.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function TokrafKalkulatorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFF7EC] p-8 text-center text-sm text-neutral-600">
          Memuat kalkulator nota TOKRAF...
        </div>
      }
    >
      <KalkulatorContent />
    </Suspense>
  );
}
