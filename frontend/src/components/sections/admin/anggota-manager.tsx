"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import {
  createAdminResource,
  deleteAdminResource,
  listAdminResource,
  updateAdminResource,
} from "@/lib/api/admin";
import { getDivisi } from "@/lib/api/queries";
import { uploadResourceImage } from "@/lib/api/upload";
import type { components } from "@/lib/api/schema";
import { getAdminResourceDefinition } from "@/lib/admin/resources";
import { DeleteAction, EditAction, SearchIcon } from "./admin-action-buttons";

type Anggota = components["schemas"]["Anggota"];
type Divisi = components["schemas"]["Divisi"];

export default function AnggotaManager() {
  const definition = getAdminResourceDefinition("anggota");
  const [rows, setRows] = useState<Anggota[]>([]);
  const [divisiList, setDivisiList] = useState<Divisi[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fotoName, setFotoName] = useState("");

  // Delete confirm modal state
  const [deleteTarget, setDeleteTarget] = useState<Anggota | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadRows = useCallback(async (query: string) => {
    const data = await listAdminResource(definition.path, query, definition.apiCategory);
    setRows(data as Anggota[]);
  }, [definition.apiCategory, definition.path]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void Promise.all([
      listAdminResource(definition.path, "", definition.apiCategory),
      getDivisi(100),
    ])
      .then(([anggota, divisi]) => {
        if (!active) return;
        setRows(anggota as Anggota[]);
        setDivisiList(divisi);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error ? loadError.message : "Data gagal dimuat.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [definition.apiCategory, definition.path]);

  const divisiName = (id?: number | null) =>
    divisiList.find((d) => d.id_divisi === id)?.nama_divisi ?? "—";

  function resetForm() {
    setValues({});
    setFotoName("");
    setEditingId(null);
    setError(null);
  }

  function startCreate() {
    resetForm();
    setNotice(null);
    setEditorOpen(true);
  }

  function startEdit(row: Anggota) {
    setEditingId(row.id_anggota ?? null);
    setValues({
      nama: row.nama ?? "",
      nim: row.nim ?? "",
      id_divisi: row.id_divisi ? String(row.id_divisi) : "",
      foto: row.foto ?? "",
    });
    setFotoName(row.foto ? "foto tersimpan" : "");
    setNotice(null);
    setError(null);
    setEditorOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    const body = {
      nama: (values.nama ?? "").trim(),
      nim: (values.nim ?? "").trim() || null,
      id_divisi: Number(values.id_divisi),
      foto: (values.foto ?? "").trim() || null,
    };
    try {
      if (editingId === null) {
        await createAdminResource({ resource: "/anggota", body });
        setNotice("Anggota berhasil ditambahkan.");
      } else {
        await updateAdminResource({ id: editingId, resource: "/anggota", body });
        setNotice("Perubahan berhasil disimpan.");
      }
      setEditorOpen(false);
      resetForm();
      setLoading(true);
      await loadRows(search);
      setLoading(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Data gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleFotoFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    const isHeic = /\.(heic|heif)$/i.test(file.name);
    if (!isImage && !isHeic) {
      setError("File harus berupa gambar (JPG, PNG, SVG, HEIC, dan sejenisnya).");
      return;
    }

    // Konversi HEIC/HEIF -> JPEG agar preview tampil di semua browser.
    let source: Blob = file;
    let label = file.name;
    if (isHeic || file.type === "image/heic" || file.type === "image/heif") {
      try {
        const { default: heic2any } = await import("heic2any");
        const converted = await heic2any({
          blob: file,
          toType: "image/jpeg",
          quality: 0.85,
        });
        const blob = Array.isArray(converted) ? converted[0] : converted;
        source = blob;
        label = file.name.replace(/\.(heic|heif)$/i, ".jpg");
      } catch {
        setError("Gagal mengonversi file HEIC menjadi JPEG.");
        return;
      }
    }

    setError(null);
    try {
      const url = await uploadResourceImage(source, "anggota", label);
      setFotoName(label);
      setValues((current) => ({ ...current, foto: url }));
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Upload foto gagal.",
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id_anggota;
    if (id === undefined) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminResource("/anggota", id);
      setNotice("Anggota berhasil dihapus.");
      setDeleteTarget(null);
      setLoading(true);
      await loadRows(search);
      setLoading(false);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : "Data gagal dihapus.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="resource-manager">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">MANAJEMEN KONTEN</span>
          <h1>{definition.title}</h1>
          <p>{definition.description}</p>
        </div>
        <button className="admin-primary-button" onClick={startCreate} type="button">
          <span aria-hidden="true">＋</span> Tambah data
        </button>
      </div>

      {!editorOpen && !deleteTarget && error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="admin-success" role="status">
          {notice}
        </p>
      )}

      {/* ===== Modal Tambah/Edit ===== */}
      {editorOpen && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <form className="admin-modal anggota-form" onSubmit={handleSubmit}>
            <div className="admin-form-heading">
              <div>
                <span className="admin-eyebrow">
                  {editingId === null ? "DATA BARU" : `ID DATA ${editingId}`}
                </span>
                <h2>{editingId === null ? "Tambah anggota" : "Edit anggota"}</h2>
              </div>
              <button
                aria-label="Tutup form"
                className="admin-icon-button"
                onClick={() => setEditorOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>

            {error && (
              <p className="admin-alert" role="alert">
                {error}
              </p>
            )}

            <div className="admin-form-grid">
              <label className="admin-field" htmlFor="resource-nama">
                <span className="anggota-field-head">
                  <span>Nama</span>
                  <em aria-hidden="true">*</em>
                </span>
                <input
                  id="resource-nama"
                  maxLength={100}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, nama: event.target.value }))
                  }
                  placeholder="Nama lengkap"
                  required
                  value={values.nama ?? ""}
                />
              </label>

              <label className="admin-field" htmlFor="resource-nim">
                <span className="anggota-field-head">
                  <span>NIM</span>
                  <em aria-hidden="true">*</em>
                </span>
                <input
                  id="resource-nim"
                  maxLength={30}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, nim: event.target.value }))
                  }
                  placeholder="NIM"
                  value={values.nim ?? ""}
                />
              </label>

              <label className="admin-field" htmlFor="resource-id_divisi">
                <span className="anggota-field-head">
                  <span>Divisi</span>
                  <em aria-hidden="true">*</em>
                </span>
                <select
                  id="resource-id_divisi"
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      id_divisi: event.target.value,
                    }))
                  }
                  value={values.id_divisi ?? ""}
                >
                  <option value="">Pilih divisi</option>
                  {divisiList.map((d) => (
                    <option key={d.id_divisi} value={String(d.id_divisi)}>
                      {d.nama_divisi}
                    </option>
                  ))}
                </select>
              </label>

              <div className="admin-field">
                <span className="anggota-field-head">
                  <span>Upload Foto</span>
                  <em aria-hidden="true">*</em>
                </span>
                <div className="anggota-upload-control">
                  {values.foto ? (
                    <div className="anggota-upload-info">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt="Pratinjau foto" className="anggota-upload-thumb" src={values.foto} />
                      <span className="anggota-upload-filename">{fotoName || "foto"}</span>
                    </div>
                  ) : (
                    <span className="anggota-upload-placeholder">Belum ada foto</span>
                  )}
                  <button
                    aria-label="Hapus foto"
                    className="anggota-clear-btn"
                    onClick={() => {
                      setValues((current) => ({ ...current, foto: "" }));
                      setFotoName("");
                    }}
                    type="button"
                  >
                    ×
                  </button>
                  <label className="anggota-photo-btn">
                    Pilih foto
                    <input
                      accept="image/*,.heic,.heif"
                      hidden
                      onChange={handleFotoFile}
                      type="file"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="admin-form-actions">
              <button
                className="admin-secondary-button"
                onClick={() => setEditorOpen(false)}
                type="button"
              >
                Batal
              </button>
              <button className="admin-primary-button" disabled={saving} type="submit">
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===== Modal Konfirmasi Hapus ===== */}
      {deleteTarget && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <div className="admin-modal admin-confirm-modal">
            <div className="admin-form-heading">
              <div>
                <span className="admin-eyebrow">HAPUS DATA</span>
                <h2>Konfirmasi hapus</h2>
              </div>
              <button
                aria-label="Tutup"
                className="admin-icon-button"
                onClick={() => setDeleteTarget(null)}
                type="button"
              >
                ×
              </button>
            </div>
            <p className="admin-confirm-text">
              Yakin ingin menghapus anggota{" "}
              <strong>{deleteTarget.nama ?? "ini"}?</strong> Tindakan ini tidak dapat
              dibatalkan.
            </p>
            <div className="admin-form-actions">
              <button
                className="admin-secondary-button"
                onClick={() => setDeleteTarget(null)}
                type="button"
              >
                Batal
              </button>
              <button
                className="admin-primary-button is-danger"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                type="button"
              >
                {deleting ? "Menghapus…" : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== Tabel ===== */}
      <div className="admin-table-card">
        <form
          className="admin-table-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            setError(null);
            setLoading(true);
            void loadRows(search);
          }}
        >
          <div>
            <h2>Semua data</h2>
            <span>{loading ? "Memuat…" : `${rows.length} item ditampilkan`}</span>
          </div>
          <div className="admin-search">
            <input
              aria-label="Cari anggota"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari data"
              value={search}
            />
            <SearchIcon />
          </div>
        </form>

        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Foto</th>
                <th scope="col">Nama</th>
                <th scope="col">NIM</th>
                <th scope="col">Divisi</th>
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!loading && rows.length === 0 && (
                <tr>
                  <td className="admin-empty-cell" colSpan={5}>
                    Belum ada data untuk ditampilkan.
                  </td>
                </tr>
              )}
              {rows.map((row) => (
                <tr key={row.id_anggota}>
                  <td>
                    {row.foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt="Foto"
                        className="anggota-table-thumb"
                        src={row.foto}
                      />
                    ) : (
                      <span className="admin-avatar">—</span>
                    )}
                  </td>
                  <td>{row.nama ?? "—"}</td>
                  <td>{row.nim ?? "—"}</td>
                  <td>{divisiName(row.id_divisi)}</td>
                  <td>
                    <div className="admin-row-actions">
                      <EditAction onClick={() => startEdit(row)} />
                      <DeleteAction onClick={() => setDeleteTarget(row)} />
                    </div>
                  </td>
                </tr>
              ))}
              {loading && (
                <tr>
                  <td className="admin-empty-cell" colSpan={5}>
                    Memuat data dari API…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
