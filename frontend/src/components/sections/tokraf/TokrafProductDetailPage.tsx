"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeftIcon } from "@/components/ui/Icons";
import { useTokrafDemoStore, formatRupiah } from "./demo-store";
import { ProductMonogram } from "./tokraf-subnav";
import type { TokrafProductInput } from "@/lib/api/tokraf";
import { EditAction, DeleteAction } from "../admin/admin-action-buttons";

type OptionDraft = {
  value: string;
  label: string;
  price_adjustment: string;
};

type VariantDraft = {
  name: string;
  required: boolean;
  options: OptionDraft[];
};

type TierDraft = {
  min_quantity: string;
  max_quantity: string;
  unit_price: string;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

function emptyOption(): OptionDraft {
  return { value: "", label: "", price_adjustment: "0" };
}

function emptyVariant(): VariantDraft {
  return { name: "", required: true, options: [emptyOption()] };
}

function emptyTier(): TierDraft {
  return { min_quantity: "", max_quantity: "", unit_price: "" };
}

function variantFromDraft(draft: VariantDraft) {
  return {
    name: draft.name.trim(),
    required: draft.required,
    options: draft.options
      .map((option) => ({
        value: (option.value.trim() || slugify(option.label)).slice(0, 100),
        label: option.label.trim(),
        price_adjustment: Number(option.price_adjustment) || 0,
      }))
      .filter((option) => option.label),
  };
}

function tierFromDraft(draft: TierDraft) {
  return {
    min_quantity: Number(draft.min_quantity),
    max_quantity:
      draft.max_quantity.trim() === "" ? null : Number(draft.max_quantity),
    unit_price: Number(draft.unit_price),
  };
}

function variantToDraft(variant: {
  name: string;
  required: boolean;
  options: { value: string; label: string; price_adjustment: number }[];
}): VariantDraft {
  return {
    name: variant.name,
    required: variant.required,
    options: variant.options.map((option) => ({
      value: option.value,
      label: option.label,
      price_adjustment: String(option.price_adjustment),
    })),
  };
}

function tierToDraft(tier: {
  min_quantity: number;
  max_quantity?: number | null;
  unit_price: number;
}): TierDraft {
  return {
    min_quantity: String(tier.min_quantity),
    max_quantity: tier.max_quantity == null ? "" : String(tier.max_quantity),
    unit_price: String(tier.unit_price),
  };
}

export default function TokrafProductDetailPage() {
  const { data, ready, error: storageError, updateProduct } = useTokrafDemoStore();
  const paramsId = useParams<{ id: string }>();
  const id = Number(paramsId?.id ?? 0);

  const product = useMemo(
    () => data?.products.find((item) => item.id_produk === id),
    [data, id],
  );

  const [variantEditor, setVariantEditor] = useState<{
    index: number;
    draft: VariantDraft;
  } | null>(null);
  const [tierEditor, setTierEditor] = useState<{
    index: number;
    draft: TierDraft;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!variantEditor && !tierEditor) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setVariantEditor(null);
        setTierEditor(null);
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [variantEditor, tierEditor]);

  if (!product) {
    return (
      <section className="tokraf-admin-page">
        <p className="admin-alert" role="alert">
          {ready
            ? "Produk tidak ditemukan."
            : storageError ?? "Memuat data produk…"}
        </p>
        <Link className="admin-secondary-button" href="/dashboard/tokraf/produk">
          <ArrowLeftIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Kembali ke produk</span>
        </Link>
      </section>
    );
  }

  // `settledProduct` adalah non-null snapshot setelah guard di atas (untuk closure).
  const settledProduct = product;

  const categoryName =
    data?.categories.find((item) => item.id_kategori === product.id_kategori)?.nama ??
    "—";

  const startingPrice = product.price_tiers.length
    ? Math.min(...product.price_tiers.map((tier) => tier.unit_price))
    : null;
  const minOrder = product.price_tiers.length
    ? Math.min(...product.price_tiers.map((tier) => tier.min_quantity))
    : 1;

  function buildInput(overrides: Partial<TokrafProductInput>): TokrafProductInput {
    return {
      nama: settledProduct.nama,
      slug: settledProduct.slug,
      id_kategori: settledProduct.id_kategori,
      status: settledProduct.status,
      deskripsi: settledProduct.deskripsi ?? null,
      foto: settledProduct.foto ?? null,
      price_tiers: settledProduct.price_tiers,
      variants: settledProduct.variants ?? [],
      ...overrides,
    };
  }

  async function saveVariants(next: NonNullable<TokrafProductInput["variants"]>) {
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      await updateProduct(settledProduct.id_produk, buildInput({ variants: next }));
      setNotice("Varian berhasil disimpan.");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Varian gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveTiers(next: TokrafProductInput["price_tiers"]) {
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      await updateProduct(settledProduct.id_produk, buildInput({ price_tiers: next }));
      setNotice("Harga berjenjang berhasil disimpan.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Harga gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  function submitVariant() {
    if (!variantEditor) return;
    const next = settledProduct.variants.slice();
    const variant = variantFromDraft(variantEditor.draft);
    if (!variant.name) {
      setError("Nama varian wajib diisi.");
      return;
    }
    if (variantEditor.index === -1) {
      next.push(variant);
    } else {
      next[variantEditor.index] = variant;
    }
    void saveVariants(next);
    setVariantEditor(null);
  }

  function submitTier() {
    if (!tierEditor) return;
    const next = settledProduct.price_tiers.slice();
    const tier = tierFromDraft(tierEditor.draft);
    if (!Number.isFinite(tier.min_quantity) || tier.min_quantity < 1) {
      setError("Jumlah minimum harus berupa angka lebih dari 0.");
      return;
    }
    if (!Number.isFinite(tier.unit_price) || tier.unit_price < 0) {
      setError("Harga satuan harus berupa angka.");
      return;
    }
    if (tierEditor.index === -1) {
      next.push(tier);
    } else {
      next[tierEditor.index] = tier;
    }
    void saveTiers(next);
    setTierEditor(null);
  }

  function deleteVariant(index: number) {
    const name = settledProduct.variants[index]?.name;
    if (!window.confirm(`Hapus varian "${name}"?`)) return;
    const next = settledProduct.variants.filter((_, itemIndex) => itemIndex !== index);
    void saveVariants(next);
  }

  function deleteTier(index: number) {
    if (!window.confirm("Hapus baris harga ini?")) return;
    const next = settledProduct.price_tiers.filter((_, itemIndex) => itemIndex !== index);
    void saveTiers(next);
  }

  return (
    <section className="tokraf-admin-page">
      <header className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">TOKRAF · PRODUK</span>
          <h1>{product.nama}</h1>
          <p>Kelola opsi varian dan harga berjenjang produk ini.</p>
        </div>
        <Link className="admin-secondary-button" href="/dashboard/tokraf/produk">
          <ArrowLeftIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Kembali</span>
        </Link>
      </header>

      {(storageError || error) && (
        <p className="admin-alert" role="alert">{error ?? storageError}</p>
      )}
      {notice && <p className="admin-success" role="status">{notice}</p>}
      {saving && <p className="admin-success" role="status">Menyimpan…</p>}

      {/* Ringkasan produk */}
      <div className="admin-table-card tokraf-summary-card">
        <div className="tokraf-summary">
          <div className="tokraf-summary-photo">
            {product.foto ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img alt={product.nama} src={product.foto} />
            ) : (
              <ProductMonogram
                nama={product.nama}
                kategori={categoryName}
                aspectClass="aspect-square"
                sizeClass="text-5xl"
              />
            )}
          </div>
          <div className="tokraf-summary-info">
            <div className="tokraf-summary-head">
              <h2>{product.nama}</h2>
              <div className="tokraf-summary-badges">
                <span className="tokraf-summary-badge">{categoryName}</span>
                <span
                  className={`tokraf-summary-badge is-status ${
                    product.status === "terbit" ? "is-terbit" : "is-draf"
                  }`}
                >
                  {product.status === "terbit" ? "Terbit" : "Draf"}
                </span>
              </div>
            </div>
            <dl className="tokraf-summary-meta">
              <div>
                <dt>Mulai dari</dt>
                <dd>
                  {startingPrice != null
                    ? `${formatRupiah(startingPrice)} / pcs`
                    : "—"}
                </dd>
              </div>
              <div>
                <dt>Min. pemesanan</dt>
                <dd>{minOrder} pcs</dd>
              </div>
            </dl>
            <p className="tokraf-summary-desc">
              {product.deskripsi ?? "Belum ada deskripsi untuk produk ini."}
            </p>
          </div>
        </div>
      </div>

      {/* Varian */}
      <div className="admin-table-card">
        <div className="admin-table-toolbar">
          <div>
            <h2>Varian & opsi</h2>
            <span>{`${product.variants.length} varian`}</span>
          </div>
          <button
            className="admin-primary-button"
            onClick={() => setVariantEditor({ index: -1, draft: emptyVariant() })}
            type="button"
          >
            ＋ Tambah varian
          </button>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama varian</th>
                <th>Wajib</th>
                <th>Opsi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!product.variants.length ? (
                <tr>
                  <td className="admin-empty-cell" colSpan={4}>
                    Belum ada varian.
                  </td>
                </tr>
              ) : (
                product.variants.map((variant, index) => (
                  <tr key={variant.name + index}>
                    <td>{variant.name}</td>
                    <td>{variant.required ? "Ya" : "Tidak"}</td>
                    <td>
                      {variant.options.length
                        ? variant.options
                            .map(
                              (option) =>
                                `${option.label}${
                                  option.price_adjustment
                                    ? ` (+${formatRupiah(option.price_adjustment)})`
                                    : ""
                                }`,
                            )
                            .join(", ")
                        : "—"}
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <EditAction
                          onClick={() =>
                            setVariantEditor({
                              index,
                              draft: variantToDraft(variant),
                            })
                          }
                        />
                        <DeleteAction onClick={() => deleteVariant(index)} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Harga berjenjang */}
      <div className="admin-table-card">
        <div className="admin-table-toolbar">
          <div>
            <h2>Harga berjenjang</h2>
            <span>{`${product.price_tiers.length} baris harga`}</span>
          </div>
          <button
            className="admin-primary-button"
            onClick={() => setTierEditor({ index: -1, draft: emptyTier() })}
            type="button"
          >
            ＋ Tambah baris harga
          </button>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Jumlah min</th>
                <th>Jumlah max</th>
                <th>Harga satuan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!product.price_tiers.length ? (
                <tr>
                  <td className="admin-empty-cell" colSpan={4}>
                    Belum ada harga berjenjang.
                  </td>
                </tr>
              ) : (
                product.price_tiers.map((tier, index) => (
                  <tr key={tier.min_quantity + index}>
                    <td>{tier.min_quantity}</td>
                    <td>{tier.max_quantity == null ? "∞" : tier.max_quantity}</td>
                    <td>{formatRupiah(tier.unit_price)}</td>
                    <td>
                      <div className="admin-row-actions">
                        <EditAction
                          onClick={() =>
                            setTierEditor({ index, draft: tierToDraft(tier) })
                          }
                        />
                        <DeleteAction onClick={() => deleteTier(index)} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor varian */}
      {variantEditor && (
        <div className="admin-modal-overlay">
          <VariantEditorModal
            draft={variantEditor.draft}
            editing={variantEditor.index !== -1}
            onCancel={() => setVariantEditor(null)}
            onChange={(draft) => setVariantEditor({ index: variantEditor.index, draft })}
            onSubmit={submitVariant}
          />
        </div>
      )}

      {/* Editor harga */}
      {tierEditor && (
        <div className="admin-modal-overlay">
          <TierEditorModal
            draft={tierEditor.draft}
            editing={tierEditor.index !== -1}
            onCancel={() => setTierEditor(null)}
            onChange={(draft) => setTierEditor({ index: tierEditor.index, draft })}
            onSubmit={submitTier}
          />
        </div>
      )}
    </section>
  );
}

function VariantEditorModal({
  draft,
  editing,
  onChange,
  onCancel,
  onSubmit,
}: {
  draft: VariantDraft;
  editing: boolean;
  onChange: (draft: VariantDraft) => void;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  function setOption(index: number, patch: Partial<OptionDraft>) {
    const options = draft.options.slice();
    options[index] = { ...options[index], ...patch };
    onChange({ ...draft, options });
  }

  return (
    <form
      className="admin-modal admin-resource-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="admin-form-heading">
        <div>
          <span className="admin-eyebrow">TOKRAF · VARIAN</span>
          <h2>{editing ? "Edit varian" : "Tambah varian"}</h2>
        </div>
        <button
          aria-label="Tutup form"
          className="admin-icon-button"
          onClick={onCancel}
          type="button"
        >
          ×
        </button>
      </div>

      <div className="admin-form-grid">
        <label className="admin-field is-wide">
          <span className="admin-field-head"><span>Nama varian</span><em aria-hidden="true">*</em></span>
          <input
            maxLength={100}
            onChange={(event) => onChange({ ...draft, name: event.target.value })}
            placeholder="mis. Ukuran, Bahan"
            required
            value={draft.name}
          />
        </label>
        <div className="admin-field">
          <span className="admin-field-head"><span>Wajib dipilih</span></span>
          <label className="admin-checkbox">
            <input
              checked={draft.required}
              onChange={(event) =>
                onChange({ ...draft, required: event.target.checked })
              }
              type="checkbox"
            />
            <span>Ya</span>
          </label>
        </div>
      </div>

      <div className="admin-section-title">
        <h3>Opsi</h3>
        <button
          className="admin-secondary-button"
          onClick={() =>
            onChange({ ...draft, options: [...draft.options, emptyOption()] })
          }
          type="button"
        >
          ＋ Tambah opsi
        </button>
      </div>

      <div className="admin-subrows">
        {draft.options.map((option, optionIndex) => (
          <div className="admin-subrow" key={optionIndex}>
            <label className="admin-field">
              <span className="admin-field-head"><span>Label opsi</span></span>
              <input
                maxLength={100}
                onChange={(event) =>
                  setOption(optionIndex, { label: event.target.value })
                }
                placeholder="mis. XXL"
                value={option.label}
              />
            </label>
            <label className="admin-field">
              <span className="admin-field-head"><span>Tambah harga/unit (Rp)</span></span>
              <input
                min={0}
                onChange={(event) =>
                  setOption(optionIndex, { price_adjustment: event.target.value })
                }
                type="number"
                value={option.price_adjustment}
              />
            </label>
            <button
              aria-label="Hapus opsi"
              className="admin-icon-button is-danger"
              disabled={draft.options.length === 1}
              onClick={() =>
                onChange({
                  ...draft,
                  options: draft.options.filter((_, index) => index !== optionIndex),
                })
              }
              type="button"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="admin-form-actions">
        <button className="admin-secondary-button" onClick={onCancel} type="button">
          Batal
        </button>
        <button className="admin-primary-button" type="submit">
          {editing ? "Simpan perubahan" : "Tambah varian"}
        </button>
      </div>
    </form>
  );
}

function TierEditorModal({
  draft,
  editing,
  onChange,
  onCancel,
  onSubmit,
}: {
  draft: TierDraft;
  editing: boolean;
  onChange: (draft: TierDraft) => void;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <form
      className="admin-modal admin-resource-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="admin-form-heading">
        <div>
          <span className="admin-eyebrow">TOKRAF · HARGA</span>
          <h2>{editing ? "Edit baris harga" : "Tambah baris harga"}</h2>
        </div>
        <button
          aria-label="Tutup form"
          className="admin-icon-button"
          onClick={onCancel}
          type="button"
        >
          ×
        </button>
      </div>

      <div className="admin-form-grid">
        <label className="admin-field">
          <span className="admin-field-head"><span>Jumlah min</span><em aria-hidden="true">*</em></span>
          <input
            min={1}
            onChange={(event) => onChange({ ...draft, min_quantity: event.target.value })}
            placeholder="mis. 12"
            required
            type="number"
            value={draft.min_quantity}
          />
        </label>
        <label className="admin-field">
          <span className="admin-field-head"><span>Jumlah max (kosongkan jika tanpa batas)</span></span>
          <input
            min={1}
            onChange={(event) => onChange({ ...draft, max_quantity: event.target.value })}
            placeholder="mis. 80"
            type="number"
            value={draft.max_quantity}
          />
        </label>
        <label className="admin-field">
          <span className="admin-field-head"><span>Harga satuan (Rp)</span><em aria-hidden="true">*</em></span>
          <input
            min={0}
            onChange={(event) => onChange({ ...draft, unit_price: event.target.value })}
            placeholder="mis. 112000"
            required
            type="number"
            value={draft.unit_price}
          />
        </label>
      </div>

      <div className="admin-form-actions">
        <button className="admin-secondary-button" onClick={onCancel} type="button">
          Batal
        </button>
        <button className="admin-primary-button" type="submit">
          {editing ? "Simpan perubahan" : "Tambah baris harga"}
        </button>
      </div>
    </form>
  );
}
