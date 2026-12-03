"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import {
  useTokrafStore,
  formatRupiah,
  getUnitPrice,
  getCategoryName,
} from "@/components/sections/tokraf/demo-store";
import { formatWhatsAppNumber } from "@/components/sections/tokraf/tokraf-subnav";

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

export default function KalkulatorNotaCard({
  initialSlug,
}: {
  initialSlug?: string;
}) {
  const { products, profile } = useTokrafStore();

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === "terbit"),
    [products]
  );

  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug ?? ""
  );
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

  // Initialize product selection
  useEffect(() => {
    if (publishedProducts.length === 0) return;
    const target =
      publishedProducts.find((p) => p.slug === selectedSlug) ??
      publishedProducts[0];

    if (selectedSlug && target.slug === selectedSlug) return;

    setSelectedSlug(target.slug);

    const minQty =
      target.price_tiers.length > 0
        ? Math.min(...target.price_tiers.map((t) => t.min_quantity))
        : 1;
    setQuantity(minQty);

    const defaults: Record<string, string> = {};
    target.variants.forEach((v) => {
      defaults[v.name] =
        v.required && v.options.length > 0 ? v.options[0].value : "";
    });
    setSelectedOptions(defaults);
  }, [publishedProducts, selectedSlug]);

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
    <div className="glass-card flex flex-col p-5 sm:p-6 lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm tracking-wide text-[#630100] uppercase">
          Kalkulator Nota
        </h3>
        <span className="rounded-full bg-[#630100]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#630100]">
          {orderId}
        </span>
      </div>

      <form onSubmit={handleAddToNota} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="homecalc-product"
            className="block text-xs font-bold text-neutral-800"
          >
            Pilih Produk
          </label>
          <select
            id="homecalc-product"
            value={activeProduct?.slug ?? ""}
            onChange={(e) => handleSelectProduct(e.target.value)}
            className="mt-1.5 w-full cursor-pointer rounded-full border border-[#630100]/20 bg-white/85 px-4 py-2.5 text-xs font-semibold text-neutral-900 focus:border-[#630100] focus:outline-none"
          >
            {publishedProducts.map((prod) => (
              <option key={prod.id_produk} value={prod.slug}>
                {prod.nama} ({getCategoryName(prod)})
              </option>
            ))}
          </select>
        </div>

        {activeProduct && activeProduct.variants.length > 0 && (
          <div className="space-y-3">
            {activeProduct.variants.map((variant) => (
              <div key={variant.name}>
                <label
                  htmlFor={`homecalc-var-${variant.name}`}
                  className="block text-xs font-bold text-neutral-800"
                >
                  {variant.name}{" "}
                  <span className="font-normal text-neutral-400">
                    ({variant.required ? "Wajib" : "Opsional"})
                  </span>
                </label>
                <select
                  id={`homecalc-var-${variant.name}`}
                  value={selectedOptions[variant.name] ?? ""}
                  onChange={(e) =>
                    setSelectedOptions((prev) => ({
                      ...prev,
                      [variant.name]: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full cursor-pointer rounded-full border border-[#630100]/20 bg-white/85 px-4 py-2.5 text-xs font-medium text-neutral-800 focus:border-[#630100] focus:outline-none"
                >
                  {!variant.required && <option value="">Standar (Rp 0)</option>}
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

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="homecalc-qty"
              className="text-xs font-bold text-neutral-800"
            >
              Jumlah (Pcs)
            </label>
            <span className="text-[11px] font-medium text-neutral-500">
              Min. {minQuantity} pcs
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-[#630100]/20 bg-white/85 px-2 py-1">
              <button
                type="button"
                onClick={() =>
                  setQuantity((prev) => Math.max(minQuantity, prev - 1))
                }
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-[#630100] hover:bg-[#630100]/10"
              >
                &minus;
              </button>
              <input
                id="homecalc-qty"
                type="number"
                min={minQuantity}
                value={quantity}
                onChange={(e) =>
                  setQuantity(
                    Math.max(minQuantity, Number(e.target.value) || minQuantity)
                  )
                }
                className="w-14 bg-transparent text-center text-sm font-bold text-neutral-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuantity((prev) => prev + 1)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-[#630100] hover:bg-[#630100]/10"
              >
                +
              </button>
            </div>
            <span className="text-xs text-neutral-600">
              <strong className="font-bold text-[#630100]">
                {formatRupiah(currentUnitPrice)}
              </strong>{" "}
              /pcs
            </span>
          </div>

          <div className="mt-2 text-right">
            <span className="text-[11px] text-neutral-500">Subtotal:</span>{" "}
            <span className="font-display text-lg text-[#630100]">
              {formatRupiah(currentSubtotal)}
            </span>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full shadow-sm shadow-[#630100]/20"
        >
          + Tambah Produk ke Nota
        </Button>
      </form>

      {/* Ringkasan Item */}
      <div className="mt-5 rounded-[18px] border border-[#630100]/10 bg-white/75 p-4">
        <p className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
          Ringkasan Item Pesanan
        </p>

        {notaItems.length === 0 ? (
          <p className="mt-2 text-xs text-neutral-600">
            Belum ada item ditambahkan. Pilih produk dan tekan "Tambah Produk ke
            Nota".
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-[#630100]/10">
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
                    {formatRupiah(item.subtotal)}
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
                    className="h-3.5 w-3.5"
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

      {/* Total */}
      <div className="mt-4 flex items-center justify-between border-b border-[#630100]/10 pb-4">
        <span className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
          Total Estimasi:
        </span>
        <span className="font-display text-2xl tracking-wide text-[#630100]">
          {formatRupiah(totalNota)}
        </span>
      </div>

      {/* Input Pelanggan */}
      <div className="mt-4 space-y-3">
        <input
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Nama Pemesan / Organisasi"
          className="w-full rounded-full border border-[#630100]/15 bg-white/85 px-4 py-2.5 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-[#630100] focus:outline-none"
        />
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Catatan Tambahan (Ukuran, Sablon, Logo, Deadline)"
          className="w-full resize-none rounded-[18px] border border-[#630100]/15 bg-white/85 px-4 py-2.5 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-[#630100] focus:outline-none"
        />
      </div>

      <Button
        href={whatsappUrl}
        variant="primary"
        size="tall"
        className="mt-4 w-full shadow-lg shadow-[#630100]/20"
      >
        <span>Pesan via WhatsApp (Kirim Nota &amp; ID)</span>
      </Button>

      <p className="mt-2.5 text-center text-[11px] leading-relaxed text-neutral-400">
        Nota &amp; Order ID ({orderId}) otomatis terformat saat membuka WhatsApp
        Admin. Harga bersifat estimasi &amp; dikonfirmasi admin.
      </p>
    </div>
  );
}
