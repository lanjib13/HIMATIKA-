"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTokrafDemoStore } from "./demo-store";
import { EditAction, DeleteAction } from "../admin/admin-action-buttons";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export default function TokrafCategoryManager() {
  const { data, ready, error: storageError, createCategory, updateCategory, deleteCategory } =
    useTokrafDemoStore();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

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

  function resetForm() {
    setName("");
    setSlug("");
    setEditingId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!name.trim()) {
      setError("Nama kategori wajib diisi.");
      return;
    }
    const input = {
      nama: name.trim(),
      slug: (slug.trim() || slugify(name)).slice(0, 120),
      urutan: data?.categories.length ?? 0,
    };
    try {
      if (editingId === null) {
        await createCategory(input);
        setNotice("Kategori berhasil ditambahkan.");
      } else {
        await updateCategory(editingId, input);
        setNotice("Kategori berhasil diperbarui.");
      }
      setFormOpen(false);
      resetForm();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Kategori gagal disimpan.",
      );
    }
  }

  function openEdit() {
    resetForm();
    setError(null);
    setNotice(null);
    setFormOpen(true);
  }

  function openEditCategory() {
    setEditingId(null);
    openEdit();
  }

  async function handleDelete(id: number, categoryName: string) {
    if (data?.products.some((product) => product.id_kategori === id)) {
      setError("Kategori masih dipakai produk. Pindahkan produk sebelum menghapus.");
      return;
    }
    if (!window.confirm(`Hapus kategori "${categoryName}"?`)) return;
    setError(null);
    setNotice(null);
    try {
      await deleteCategory(id);
      setNotice("Kategori berhasil dihapus.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : "Kategori gagal dihapus.",
      );
    }
  }

  return (
    <section className="tokraf-admin-page">
      <header className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">TOKRAF · KATALOG</span>
          <h1>Kategori produk.</h1>
          <p>Kategori dipakai untuk filter katalog publik.</p>
        </div>
        <button className="admin-primary-button" onClick={openEditCategory} type="button">
          ＋ Tambah kategori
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
                <span className="admin-eyebrow">TOKRAF · KATEGORI</span>
                <h2>{editingId === null ? "Tambah kategori" : "Edit kategori"}</h2>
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
            <div className="admin-form-grid">
              <label className="admin-field is-wide">
                <span className="admin-field-head"><span>Nama kategori</span><em aria-hidden="true">*</em></span>
                <input
                  maxLength={100}
                  onChange={(event) => setName(event.target.value)}
                  required
                  value={name}
                />
              </label>
              <label className="admin-field">
                <span className="admin-field-head"><span>Slug</span></span>
                <input
                  maxLength={120}
                  onChange={(event) => setSlug(event.target.value)}
                  placeholder="otomatis dari nama"
                  value={slug}
                />
              </label>
            </div>
            <div className="admin-form-actions">
              <button className="admin-secondary-button" onClick={() => setFormOpen(false)} type="button">Batal</button>
              <button className="admin-primary-button" type="submit">
                {editingId === null ? "Tambah kategori" : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-table-card">
        <div className="admin-table-toolbar">
          <div>
            <h2>Semua kategori</h2>
            <span>{ready ? `${data?.categories.length ?? 0} kategori` : "Memuat…"}</span>
          </div>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr><th>Nama</th><th>Slug</th><th>Produk terkait</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {!ready ? (
                <tr><td className="admin-empty-cell" colSpan={4}>Memuat data…</td></tr>
              ) : !data?.categories.length ? (
                <tr><td className="admin-empty-cell" colSpan={4}>Belum ada kategori.</td></tr>
              ) : data.categories.map((category) => (
                <tr key={category.id_kategori}>
                  <td>{category.nama}</td>
                  <td>{category.slug}</td>
                  <td>{data?.products.filter((product) => product.id_kategori === category.id_kategori).length ?? 0}</td>
                  <td>
                    <div className="admin-row-actions">
                      <EditAction
                        onClick={() => {
                          setEditingId(category.id_kategori);
                          setName(category.nama);
                          setSlug(category.slug);
                          setError(null);
                          setNotice(null);
                          setFormOpen(true);
                        }}
                      />
                      <DeleteAction onClick={() => handleDelete(category.id_kategori, category.nama)} />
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
