"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { AdminTableSkeleton } from "@/components/ui/ResourceStatus";
import type { components } from "@/lib/api/schema";
import { useTokrafDemoStore, formatRupiah } from "./demo-store";
import type { TokrafProductInput } from "@/lib/api/tokraf";
import { uploadResourceImage } from "@/lib/api/upload";
import { EditAction, DetailAction, DeleteAction } from "../admin/admin-action-buttons";

type Product = components["schemas"]["TokrafProduct"];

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

type ProductForm = {
  nama: string;
  slug: string;
  id_kategori: string;
  status: "draf" | "terbit";
  foto: string;
  deskripsi: string;
  variants: VariantDraft[];
  tiers: TierDraft[];
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

function emptyForm(): ProductForm {
  return {
    nama: "",
    slug: "",
    id_kategori: "",
    status: "draf",
    foto: "",
    deskripsi: "",
    variants: [],
    tiers: [],
  };
}

function formFromProduct(product: Product): ProductForm {
  return {
    nama: product.nama,
    slug: product.slug,
    id_kategori: String(product.id_kategori),
    status: product.status,
    foto: product.foto ?? "",
    deskripsi: product.deskripsi ?? "",
    variants: product.variants.map((variant) => ({
      name: variant.name,
      required: variant.required,
      options: variant.options.map((option) => ({
        value: option.value,
        label: option.label,
        price_adjustment: String(option.price_adjustment),
      })),
    })),
    tiers: product.price_tiers.map((tier) => ({
      min_quantity: String(tier.min_quantity),
      max_quantity: tier.max_quantity == null ? "" : String(tier.max_quantity),
      unit_price: String(tier.unit_price),
    })),
  };
}

export default function TokrafProductManager() {
  const router = useRouter();
  const { data, ready, error: storageError, createProduct, updateProduct, deleteProduct } =
    useTokrafDemoStore();
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!formOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFormOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [formOpen]);

  function openCreate() {
    const f = emptyForm();
    const first = data?.categories[0];
    f.id_kategori = first ? String(first.id_kategori) : "";
    setEditingId(null);
    setForm(f);
    setError(null);
    setNotice(null);
    setFormOpen(true);
  }

  function openDetail(product: Product) {
    setEditingId(product.id_produk);
    setForm(formFromProduct(product));
    setError(null);
    setNotice(null);
    setFormOpen(true);
  }

  function setField(patch: Partial<ProductForm>) {
    setForm((current) => ({ ...current, ...patch }));
  }

  function buildInput(): TokrafProductInput {
    return {
      nama: form.nama.trim(),
      slug: (form.slug.trim() || slugify(form.nama)).slice(0, 180),
      id_kategori: Number(form.id_kategori),
      status: form.status,
      deskripsi: form.deskripsi.trim() || null,
      foto: form.foto.trim() || null,
      variants: form.variants
        .map((variant) => ({
          name: variant.name.trim(),
          required: variant.required,
          options: variant.options
            .map((option) => ({
              value: (option.value.trim() || slugify(option.label)).slice(0, 100),
              label: option.label.trim(),
              price_adjustment: Number(option.price_adjustment) || 0,
            }))
            .filter((option) => option.label),
        }))
        .filter((variant) => variant.name),
      price_tiers: form.tiers
        .map((tier) => ({
          min_quantity: Number(tier.min_quantity),
          max_quantity:
            tier.max_quantity.trim() === "" ? null : Number(tier.max_quantity),
          unit_price: Number(tier.unit_price),
        }))
        .filter((tier) => Number.isFinite(tier.min_quantity) && tier.min_quantity > 0),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!form.nama.trim()) {
      setError("Nama produk wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      const input = buildInput();
      if (editingId === null) {
        await createProduct(input);
        setNotice("Produk berhasil ditambahkan.");
      } else {
        await updateProduct(editingId, input);
        setNotice("Perubahan produk berhasil disimpan.");
      }
      setFormOpen(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Produk gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Hapus produk "${product.nama}"?`)) return;
    setError(null);
    setNotice(null);
    try {
      await deleteProduct(product.id_produk);
      setNotice("Produk berhasil dihapus.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : "Produk gagal dihapus.",
      );
    }
  }

  async function handlePhotoFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      const url = await uploadResourceImage(file, "tokraf");
      setField({ foto: url });
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Upload gambar gagal.",
      );
    }
  }

  return (
    <section className="tokraf-admin-page">
      <header className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">TOKRAF · KATALOG</span>
          <h1>Produk.</h1>
          <p>Kelola produk. Atur varian dan harga berjenjang lewat halaman detail tiap produk.</p>
        </div>
        <button className="admin-primary-button" onClick={openCreate} type="button">
          ＋ Tambah produk
        </button>
      </header>

      {(storageError || error) && (
        <p className="admin-alert" role="alert">{error ?? storageError}</p>
      )}
      {notice && <p className="admin-success" role="status">{notice}</p>}

      {formOpen && (
        <div className="admin-modal-overlay">
          <form className="admin-modal admin-resource-form" onSubmit={handleSubmit}>
            <div className="admin-form-heading">
              <div>
                <span className="admin-eyebrow">TOKRAF · PRODUK</span>
                <h2>{editingId === null ? "Tambah produk" : "Edit produk"}</h2>
                {editingId !== null && (
                  <p className="admin-form-hint">
                    Varian & harga berjenjang diatur di halaman detail produk.
                  </p>
                )}
              </div>
              <button
                aria-label="Tutup form"
                className="admin-icon-button"
                onClick={() => setFormOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>

            {!data?.categories.length ? (
              <p className="admin-alert">
                Buat kategori terlebih dahulu sebelum menambah produk.
              </p>
            ) : (
              <>
                <div className="admin-form-grid">
                  <label className="admin-field is-wide">
                    <span className="admin-field-head"><span>Nama produk</span><em aria-hidden="true">*</em></span>
                    <input
                      maxLength={150}
                      onChange={(event) => setField({ nama: event.target.value })}
                      required
                      value={form.nama}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-field-head"><span>Kategori</span><em aria-hidden="true">*</em></span>
                    <select
                      onChange={(event) => setField({ id_kategori: event.target.value })}
                      required
                      value={form.id_kategori}
                    >
                      {data.categories.map((category) => (
                        <option key={category.id_kategori} value={category.id_kategori}>
                          {category.nama}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="admin-field">
                    <span className="admin-field-head"><span>Status publikasi</span></span>
                    <select
                      onChange={(event) =>
                        setField({ status: event.target.value as ProductForm["status"] })
                      }
                      value={form.status}
                    >
                      <option value="draf">Draf</option>
                      <option value="terbit">Terbit</option>
                    </select>
                  </label>

                  <label className="admin-field is-wide">
                    <span className="admin-field-head"><span>Foto produk</span></span>
                    <div className="admin-image-field">
                      <label className="admin-secondary-button admin-image-upload">
                        Pilih file
                        <input
                          accept="image/*"
                          hidden
                          onChange={(event) => handlePhotoFile(event.target.files?.[0])}
                          type="file"
                        />
                      </label>
                      <span className="admin-image-or">atau</span>
                      <input
                        aria-label="Foto produk URL"
                        className="admin-image-url"
                        onChange={(event) => setField({ foto: event.target.value })}
                        placeholder="Tempel URL gambar"
                        type="url"
                        value={form.foto}
                      />
                      {form.foto ? (
                        <button
                          className="admin-image-clear"
                          onClick={() => setField({ foto: "" })}
                          type="button"
                        >
                          Hapus foto
                        </button>
                      ) : null}
                      {form.foto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          alt={form.nama || "Pratinjau produk"}
                          className="admin-image-preview"
                          src={form.foto}
                        />
                      ) : null}
                    </div>
                  </label>

                  <label className="admin-field is-wide">
                    <span className="admin-field-head"><span>Deskripsi</span></span>
                    <textarea
                      onChange={(event) => setField({ deskripsi: event.target.value })}
                      rows={3}
                      value={form.deskripsi}
                    />
                  </label>
                </div>

                <div className="admin-form-actions">
                  <button
                    className="admin-secondary-button"
                    onClick={() => setFormOpen(false)}
                    type="button"
                  >
                    Batal
                  </button>
                  <button className="admin-primary-button" disabled={saving} type="submit">
                    {saving ? "Menyimpan…" : editingId === null ? "Tambah produk" : "Simpan perubahan"}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}

      <div className="admin-table-card">
        <div className="admin-table-toolbar">
          <div>
            <h2>Semua produk</h2>
            <span>{ready ? `${data?.products.length ?? 0} produk` : "Memuat…"}</span>
          </div>
          <Link className="admin-secondary-button" href="/tokraf/katalog">
            <span>Lihat katalog publik</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Foto</th>
                <th>Nama</th>
                <th>Kategori</th>
                <th>Mulai dari</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!ready ? (
                <AdminTableSkeleton columns={6} rows={5} />
              ) : !data?.products.length ? (
                <tr><td className="admin-empty-cell" colSpan={6}>Belum ada produk.</td></tr>
              ) : data.products.map((product) => (
                <tr key={product.id_produk}>
                  <td>
                    {product.foto ? (
                      <a
                        className="admin-table-thumb-link"
                        href={product.foto}
                        rel="noreferrer"
                        target="_blank"
                        title="Buka foto produk"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt={product.nama}
                          className="admin-table-thumb"
                          loading="lazy"
                          src={product.foto}
                        />
                      </a>
                    ) : (
                      <span className="admin-table-thumb-empty">—</span>
                    )}
                  </td>
                  <td>{product.nama}</td>
                  <td>
                    {data.categories.find((item) => item.id_kategori === product.id_kategori)?.nama ?? "—"}
                  </td>
                  <td>
                    {product.price_tiers.length
                      ? formatRupiah(Math.min(...product.price_tiers.map((tier) => tier.unit_price)))
                      : "—"}
                  </td>
                  <td>{product.status}</td>
                  <td>
                    <div className="admin-row-actions">
                      <EditAction onClick={() => openDetail(product)} />
                      <DetailAction
                        onClick={() =>
                          router.push(`/dashboard/tokraf/produk/${product.id_produk}`)
                        }
                      />
                      <DeleteAction onClick={() => handleDelete(product)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
