"use client";

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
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
import { PlusIcon, XIcon } from "@/components/ui/Icons";
import { DeleteAction, EditAction, SearchIcon } from "./admin-action-buttons";

type Anggota = components["schemas"]["Anggota"];
type Divisi = components["schemas"]["Divisi"];

type PhotoFilter = "all" | "with" | "without";
type SortOption = "name-asc" | "name-desc" | "nim-asc" | "newest";

function getInitial(name?: string | null): string {
  const trimmed = name?.trim();
  return trimmed ? trimmed[0].toUpperCase() : "?";
}

export default function AnggotaManager() {
  const definition = getAdminResourceDefinition("anggota");
  const [rows, setRows] = useState<Anggota[]>([]);
  const [divisiList, setDivisiList] = useState<Divisi[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Filter, pencarian & sortir
  const [search, setSearch] = useState("");
  const [divisiFilter, setDivisiFilter] = useState("all");
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");

  // Editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fotoName, setFotoName] = useState("");

  // Delete confirm modal state
  const [deleteTarget, setDeleteTarget] = useState<Anggota | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listAdminResource(
        definition.path,
        "",
        definition.apiCategory,
      );
      setRows(data as Anggota[]);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Data gagal dimuat.",
      );
    } finally {
      setLoading(false);
    }
  }, [definition.apiCategory, definition.path]);

  useEffect(() => {
    let active = true;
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

  // Tutup modal dengan tombol Escape
  useEffect(() => {
    if (!editorOpen && !deleteTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditorOpen(false);
        setDeleteTarget(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editorOpen, deleteTarget]);

  const divisiMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const d of divisiList) {
      if (d.id_divisi !== undefined) {
        map.set(d.id_divisi, d.nama_divisi ?? `Divisi ${d.id_divisi}`);
      }
    }
    return map;
  }, [divisiList]);

  const divisiName = useCallback(
    (id?: number | null) => (id ? (divisiMap.get(id) ?? "—") : "—"),
    [divisiMap],
  );

  // Hitung jumlah anggota per divisi untuk pill filter
  const divisionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    let withoutDivision = 0;
    for (const row of rows) {
      if (row.id_divisi) {
        const key = String(row.id_divisi);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      } else {
        withoutDivision += 1;
      }
    }
    return { counts, withoutDivision };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();

    const matched = rows.filter((row) => {
      if (divisiFilter === "none" && row.id_divisi) return false;
      if (
        divisiFilter !== "all" &&
        divisiFilter !== "none" &&
        String(row.id_divisi ?? "") !== divisiFilter
      ) {
        return false;
      }

      if (photoFilter === "with" && !row.foto) return false;
      if (photoFilter === "without" && row.foto) return false;

      if (q) {
        const nameMatch = (row.nama ?? "").toLowerCase().includes(q);
        const nimMatch = (row.nim ?? "").toLowerCase().includes(q);
        const divMatch = divisiName(row.id_divisi).toLowerCase().includes(q);
        if (!nameMatch && !nimMatch && !divMatch) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case "name-asc":
          return (a.nama ?? "").localeCompare(b.nama ?? "", "id");
        case "name-desc":
          return (b.nama ?? "").localeCompare(a.nama ?? "", "id");
        case "nim-asc":
          return (a.nim ?? "").localeCompare(b.nim ?? "", "id", {
            numeric: true,
          });
        case "newest":
          return (b.id_anggota ?? 0) - (a.id_anggota ?? 0);
      }
    });
  }, [rows, divisiFilter, photoFilter, search, sortBy, divisiName]);

  const hasActiveFilters =
    search.trim() !== "" ||
    divisiFilter !== "all" ||
    photoFilter !== "all" ||
    sortBy !== "name-asc";

  function resetFilters() {
    setSearch("");
    setDivisiFilter("all");
    setPhotoFilter("all");
    setSortBy("name-asc");
  }

  function resetForm() {
    setValues({});
    setFotoName("");
    setEditingId(null);
    setError(null);
  }

  function startCreate() {
    resetForm();
    if (divisiFilter !== "all" && divisiFilter !== "none") {
      setValues({ id_divisi: divisiFilter });
    }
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
      await loadRows();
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
      setError(
        "File harus berupa gambar (JPG, PNG, SVG, HEIC, dan sejenisnya).",
      );
      return;
    }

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
        uploadError instanceof Error
          ? uploadError.message
          : "Upload foto gagal.",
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
      await loadRows();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Data gagal dihapus.",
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
        <button
          className="admin-primary-button"
          onClick={startCreate}
          type="button"
        >
          <PlusIcon className="h-4 w-4 shrink-0" />
          <span>Tambah anggota</span>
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

      {/* ===== Pill Filter Cepat per Divisi ===== */}
      {!loading && divisiList.length > 0 && (
        <div
          aria-label="Filter anggota berdasarkan divisi"
          className="admin-filter-pills"
          role="tablist"
        >
          <button
            aria-selected={divisiFilter === "all"}
            className={`admin-filter-pill${divisiFilter === "all" ? " is-active" : ""}`}
            onClick={() => setDivisiFilter("all")}
            role="tab"
            type="button"
          >
            <span>Semua</span>
            <span className="admin-pill-count">{rows.length}</span>
          </button>

          {divisiList.map((divisi) => {
            const key = String(divisi.id_divisi);
            const count = divisionCounts.counts.get(key) ?? 0;
            return (
              <button
                aria-selected={divisiFilter === key}
                className={`admin-filter-pill${divisiFilter === key ? " is-active" : ""}`}
                key={divisi.id_divisi}
                onClick={() => setDivisiFilter(key)}
                role="tab"
                type="button"
              >
                <span>{divisi.nama_divisi}</span>
                <span className="admin-pill-count">{count}</span>
              </button>
            );
          })}

          {divisionCounts.withoutDivision > 0 && (
            <button
              aria-selected={divisiFilter === "none"}
              className={`admin-filter-pill${divisiFilter === "none" ? " is-active" : ""}`}
              onClick={() => setDivisiFilter("none")}
              role="tab"
              type="button"
            >
              <span>Tanpa divisi</span>
              <span className="admin-pill-count">
                {divisionCounts.withoutDivision}
              </span>
            </button>
          )}
        </div>
      )}

      {/* ===== Modal Tambah/Edit ===== */}
      {editorOpen && (
        <div
          className="admin-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
          role="dialog"
          aria-modal="true"
        >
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
                <XIcon className="h-4 w-4" />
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
                    setValues((current) => ({
                      ...current,
                      nama: event.target.value,
                    }))
                  }
                  placeholder="Nama lengkap"
                  required
                  value={values.nama ?? ""}
                />
              </label>

              <label className="admin-field" htmlFor="resource-nim">
                <span className="anggota-field-head">
                  <span>NIM</span>
                </span>
                <input
                  id="resource-nim"
                  maxLength={30}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      nim: event.target.value,
                    }))
                  }
                  placeholder="NIM mahasiswa"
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
                  required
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
                </span>
                <div className="anggota-upload-control">
                  {values.foto ? (
                    <div className="anggota-upload-info">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt="Pratinjau foto"
                        className="anggota-upload-thumb"
                        src={values.foto}
                      />
                      <span className="anggota-upload-filename">
                        {fotoName || "foto"}
                      </span>
                    </div>
                  ) : (
                    <span className="anggota-upload-placeholder">
                      Belum ada foto
                    </span>
                  )}
                  {values.foto && (
                    <button
                      aria-label="Hapus foto"
                      className="anggota-clear-btn"
                      onClick={() => {
                        setValues((current) => ({ ...current, foto: "" }));
                        setFotoName("");
                      }}
                      type="button"
                    >
                      <XIcon className="h-3.5 w-3.5" />
                    </button>
                  )}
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
              <button
                className="admin-primary-button"
                disabled={saving}
                type="submit"
              >
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===== Modal Konfirmasi Hapus ===== */}
      {deleteTarget && (
        <div
          className="admin-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
          role="dialog"
          aria-modal="true"
        >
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
                <XIcon className="h-4 w-4" />
              </button>
            </div>
            <p className="admin-confirm-text">
              Yakin ingin menghapus anggota{" "}
              <strong>{deleteTarget.nama ?? "ini"}?</strong> Tindakan ini tidak
              dapat dibatalkan.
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

      {/* ===== Tabel & Toolbar Filter ===== */}
      <div className="admin-table-card">
        <div className="admin-table-toolbar admin-table-toolbar--rich">
          <div>
            <h2>Daftar anggota</h2>
            <span>
              {loading
                ? "Memuat…"
                : hasActiveFilters
                  ? `Menampilkan ${filteredRows.length} dari ${rows.length} anggota`
                  : `${rows.length} anggota terdaftar`}
            </span>
          </div>

          <div className="admin-toolbar-controls">
            {/* Pencarian Langsung */}
            <div className="admin-search">
              <SearchIcon />
              <input
                aria-label="Cari nama, NIM, atau divisi"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama, NIM, divisi…"
                value={search}
              />
              {search && (
                <button
                  aria-label="Bersihkan pencarian"
                  className="admin-search-clear"
                  onClick={() => setSearch("")}
                  type="button"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filter Foto */}
            <select
              aria-label="Filter status foto"
              className="admin-toolbar-select"
              onChange={(event) =>
                setPhotoFilter(event.target.value as PhotoFilter)
              }
              value={photoFilter}
            >
              <option value="all">Semua foto</option>
              <option value="with">Sudah ada foto</option>
              <option value="without">Belum ada foto</option>
            </select>

            {/* Urutkan */}
            <select
              aria-label="Urutkan anggota"
              className="admin-toolbar-select"
              onChange={(event) =>
                setSortBy(event.target.value as SortOption)
              }
              value={sortBy}
            >
              <option value="name-asc">Urut: Nama A–Z</option>
              <option value="name-desc">Urut: Nama Z–A</option>
              <option value="nim-asc">Urut: NIM</option>
              <option value="newest">Urut: Terbaru</option>
            </select>

            {hasActiveFilters && (
              <button
                className="admin-reset-filter-btn"
                onClick={resetFilters}
                type="button"
              >
                <XIcon className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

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
              {!loading && filteredRows.length === 0 && (
                <tr>
                  <td className="admin-empty-cell" colSpan={5}>
                    {hasActiveFilters
                      ? "Tidak ada anggota yang sesuai dengan filter atau pencarian."
                      : "Belum ada data anggota untuk ditampilkan."}
                  </td>
                </tr>
              )}
              {filteredRows.map((row) => (
                <tr key={row.id_anggota}>
                  <td>
                    {row.foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={row.nama ?? "Foto anggota"}
                        className="anggota-table-thumb"
                        src={row.foto}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="admin-avatar admin-avatar--table"
                      >
                        {getInitial(row.nama)}
                      </span>
                    )}
                  </td>
                  <td className="admin-cell-strong">{row.nama ?? "—"}</td>
                  <td className="admin-cell-mono">{row.nim ?? "—"}</td>
                  <td>
                    <span className="admin-badge admin-badge--neutral">
                      {divisiName(row.id_divisi)}
                    </span>
                  </td>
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
