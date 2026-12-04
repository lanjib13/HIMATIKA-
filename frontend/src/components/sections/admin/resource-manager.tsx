"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  createAdminResource,
  deleteAdminResource,
  listAdminResource,
  updateAdminResource,
} from "@/lib/api/admin";
import { getDivisi } from "@/lib/api/queries";
import { uploadResourceImage } from "@/lib/api/upload";
import {
  adminRowToForm,
  getAdminResourceDefinition,
  readAdminRowField,
  readAdminRowId,
  type AdminField,
  type AdminResourceKey,
  type AdminRow,
} from "@/lib/admin/resources";
import { PlusIcon, XIcon } from "@/components/ui/Icons";
import { AdminTableSkeleton } from "@/components/ui/ResourceStatus";
import { DeleteAction, EditAction, SearchIcon } from "./admin-action-buttons";

function ToolbarButton({
  label,
  title,
  onClick,
  children,
}: {
  label: string;
  title: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      aria-label={label}
      onMouseDown={(event) => {
        event.preventDefault();
        onClick();
      }}
      title={title}
      type="button"
    >
      {children}
    </button>
  );
}

function RichTextEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (html: string) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);

  function exec(command: string, arg?: string) {
    document.execCommand(command, false, arg);
    editorRef.current?.focus();
  }

  return (
    <div className="richtext-field">
      <div className="richtext-toolbar" role="toolbar" aria-label={`Toolbar ${label}`}>
        <ToolbarButton
          label="Tebal"
          onClick={() => exec("bold")}
          title="Tebal (Ctrl+B)"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M7 4h5.6A3.4 3.4 0 0 1 16 7.4c0 1.05-.46 2-1.2 2.65A3.4 3.4 0 0 1 13.9 19H7V4zm2.3 2.1v4.4h3.3a1.6 1.6 0 0 0 0-3.2 1.6 1.6 0 0 0 0-3.2H9.3zm0 6.5v4.3h4.3a1.6 1.6 0 0 0 0-3.2 1.6 1.6 0 0 0 0-3.2H9.3z" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          label="Miring"
          onClick={() => exec("italic")}
          title="Miring (Ctrl+I)"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M10.5 4h7v2.1h-2.5L12.1 17.9h2.4V20h-7v-2.1h2.5l2.9-11.8h-2.4V4z" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          label="Garis bawah"
          onClick={() => exec("underline")}
          title="Garis bawah (Ctrl+U)"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M6 4h2v6.5a4 4 0 0 0 8 0V4h2v6.5a6 6 0 0 1-12 0V4z" />
            <path d="M5 18.8h14v2.2H5v-2.2z" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          label="Daftar poin"
          onClick={() => exec("insertUnorderedList")}
          title="Daftar poin"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="5" cy="6.5" r="1.6" />
            <path d="M9 5.5h11v2H9zM4.5 12a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
            <path d="M9 11.5h11v2H9z" />
            <path d="M4.5 17.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
            <path d="M9 17.5h11v2H9z" />
          </svg>
        </ToolbarButton>
        <ToolbarButton
          label="Daftar bernomor"
          onClick={() => exec("insertOrderedList")}
          title="Daftar bernomor"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 4.5h3v2H5v11h1v2H3v-2h1v-11H3v-2z" />
            <path d="M9 5.5h12v2H9z" />
            <path d="M9 11.5h12v2H9z" />
            <path d="M9 17.5h12v2H9z" />
          </svg>
        </ToolbarButton>
      </div>
      <div
        aria-label={label}
        aria-multiline="true"
        className="richtext-editor"
        contentEditable
        dangerouslySetInnerHTML={{ __html: value }}
        onInput={(event) =>
          onChange((event.currentTarget as HTMLDivElement).innerHTML)
        }
        ref={editorRef}
        role="textbox"
        suppressContentEditableWarning
      />
    </div>
  );
}

function ResourceInput({
  field,
  value,
  onChange,
  options,
  uploadFolder,
}: {
  field: AdminField;
  value: string;
  onChange: (value: string) => void;
  options?: { label: string; value: string }[];
  uploadFolder?: string;
}) {
  const id = `resource-${field.name}`;
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  if (field.type === "textarea") {
    return (
      <textarea
        id={id}
        maxLength={field.maxLength}
        onChange={(event) => onChange(event.target.value)}
        required={field.required}
        rows={4}
        value={value}
      />
    );
  }
  if (field.type === "richtext") {
    return <RichTextEditor label={field.label} onChange={onChange} value={value} />;
  }
  if (field.type === "image") {
    return (
      <div className="admin-image-field">
        <label
          className={`admin-secondary-button admin-image-upload${
            uploading ? " is-disabled" : ""
          }`}
        >
          {uploading ? "Mengunggah…" : "Pilih file"}
          <input
            accept="image/png,image/jpeg,image/webp"
            disabled={uploading}
            hidden
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setUploadError(null);
              setUploading(true);
              try {
                const url = await uploadResourceImage(file, uploadFolder ?? "");
                onChange(url);
              } catch (error) {
                setUploadError(
                  error instanceof Error ? error.message : "Upload gambar gagal.",
                );
              } finally {
                setUploading(false);
                event.target.value = "";
              }
            }}
            type="file"
          />
        </label>
        <span className="admin-image-or">atau</span>
        <input
          aria-label={`${field.label} URL`}
          className="admin-image-url"
          onChange={(event) => {
            setUploadError(null);
            onChange(event.target.value);
          }}
          placeholder="Tempel URL gambar"
          type="url"
          value={value}
        />
        {value && <img alt="" className="admin-image-preview" src={value} />}
        {uploadError && <span className="admin-image-error">{uploadError}</span>}
      </div>
    );
  }
  if (field.type === "select") {
    return (
      <select
        id={id}
        onChange={(event) => onChange(event.target.value)}
        required={field.required}
        value={value}
      >
        <option value="">Pilih opsi</option>
        {(options ?? field.options)?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
  if (field.type === "datetime") {
    return (
      <input
        id={id}
        onChange={(event) => onChange(event.target.value)}
        required={field.required}
        type="datetime-local"
        value={value}
      />
    );
  }
  return (
    <input
      id={id}
      maxLength={field.maxLength}
      min={field.type === "number" ? 0 : undefined}
      onChange={(event) => onChange(event.target.value)}
      required={field.required}
      type={field.type ?? "text"}
      value={value}
    />
  );
}

/**
 * Field non-textarea mengisi 1 kolom grid (2 per baris). Jika jumlahnya ganjil,
 * field non-textarea terakhir tidak punya pasangan sehingga melebar penuh.
 */
function isLoneField(fields: AdminField[], index: number) {
  const field = fields[index];
  if (
    field.wide ||
    field.type === "textarea" ||
    field.type === "image" ||
    field.type === "richtext"
  ) {
    return false;
  }
  const narrowFields = fields.filter(
    (f) =>
      !f.wide &&
      f.type !== "textarea" &&
      f.type !== "image" &&
      f.type !== "richtext",
  );
  if (narrowFields.length % 2 === 0) return false;
  return narrowFields[narrowFields.length - 1] === field;
}

const IMAGE_COLUMN_KEYS = new Set(["gambar", "gambar_sampul", "foto", "logo"]);

function rowLabel(row: AdminRow, resourceKey: AdminResourceKey) {
  const definition = getAdminResourceDefinition(resourceKey);
  const value = definition.columns
    .filter((column) => !IMAGE_COLUMN_KEYS.has(column.key))
    .map((column) => readAdminRowField(row, column.key))
    .find((item) => item !== "—");
  return value ?? "data ini";
}

export default function ResourceManager({
  resourceKey,
}: {
  resourceKey: AdminResourceKey;
}) {
  const definition = getAdminResourceDefinition(resourceKey);
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [sourceOptions, setSourceOptions] = useState<
    Record<string, { label: string; value: string }[]>
  >({});

  // Filter kolom dinamis (status, divisi, aktif, dll.)
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  // Konfirmasi hapus (modal)
  const [deleteTarget, setDeleteTarget] = useState<AdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const filterableFields = useMemo(() => {
    return definition.fields
      .filter((field) => field.type === "select" || field.optionsSource)
      .map((field) => ({
        name: field.name,
        label: field.label,
        options: field.optionsSource
          ? (sourceOptions[field.name] ?? [])
          : (field.options ?? []),
      }))
      .filter((field) => field.options.length > 0);
  }, [definition.fields, sourceOptions]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      for (const [fieldName, selectedVal] of Object.entries(columnFilters)) {
        if (!selectedVal) continue;
        const raw = Object.entries(row).find(([k]) => k === fieldName)?.[1];
        if (String(raw ?? "").toLowerCase() !== selectedVal.toLowerCase()) {
          return false;
        }
      }
      if (q) {
        const matched = definition.columns.some((col) => {
          if (IMAGE_COLUMN_KEYS.has(col.key)) return false;
          const raw = Object.entries(row).find(([k]) => k === col.key)?.[1];
          const mapped = sourceOptions[col.key]?.find(
            (opt) => opt.value === String(raw),
          )?.label;
          const text = mapped ?? readAdminRowField(row, col.key);
          return text.toLowerCase().includes(q);
        });
        if (!matched) return false;
      }
      return true;
    });
  }, [rows, columnFilters, search, definition.columns, sourceOptions]);

  const hasActiveFilters =
    search.trim() !== "" ||
    Object.values(columnFilters).some((val) => val !== "");

  function resetFilters() {
    setSearch("");
    setColumnFilters({});
  }

  function renderCellContent(
    columnKey: string,
    displayValue: string,
    rawValue: unknown,
    row: AdminRow,
  ) {
    if (IMAGE_COLUMN_KEYS.has(columnKey)) {
      const url = typeof rawValue === "string" ? rawValue.trim() : "";
      if (!url) {
        return <span className="admin-table-thumb-empty">—</span>;
      }
      return (
        <a
          className="admin-table-thumb-link"
          href={url}
          rel="noreferrer"
          target="_blank"
          title="Buka foto ukuran penuh"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={rowLabel(row, resourceKey)}
            className="admin-table-thumb"
            loading="lazy"
            src={url}
          />
        </a>
      );
    }
    if (columnKey === "status" || columnKey === "aktif") {
      const normalized = String(rawValue ?? displayValue).toLowerCase();
      let tone = "admin-badge--neutral";
      if (
        normalized === "terbit" ||
        normalized === "selesai" ||
        normalized === "true" ||
        normalized === "aktif"
      ) {
        tone = "admin-badge--green";
      } else if (normalized === "berjalan" || normalized === "diproses") {
        tone = "admin-badge--amber";
      } else if (normalized === "draf" || normalized === "false") {
        tone = "admin-badge--neutral";
      }
      const label =
        columnKey === "aktif"
          ? normalized === "true"
            ? "Aktif"
            : "Nonaktif"
          : displayValue;
      return <span className={`admin-badge ${tone}`}>{label}</span>;
    }
    return displayValue;
  }

  const loadRows = useCallback(async (query: string) => {
    try {
      setRows(
        await listAdminResource(
          definition.path,
          query,
          definition.apiCategory,
        ),
      );
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Data tidak dapat dimuat.",
      );
    } finally {
      setLoading(false);
    }
  }, [definition.apiCategory, definition.path]);

  useEffect(() => {
    let active = true;
    void listAdminResource(
      definition.path,
      "",
      definition.apiCategory,
    )
      .then((initialRows) => {
        if (active) setRows(initialRows);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Data tidak dapat dimuat.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [definition.apiCategory, definition.path]);

  // Muat opsi untuk field relasi (mis. Nama divisi pada proker).
  useEffect(() => {
    const sourceFields = definition.fields.filter((field) => field.optionsSource);
    if (sourceFields.length === 0) return;
    let active = true;
    getDivisi(100)
      .then((divisi) => {
        if (!active) return;
        setSourceOptions({
          id_divisi: divisi.map((d) => ({
            label: d.nama_divisi ?? String(d.id_divisi),
            value: String(d.id_divisi),
          })),
        });
      })
      .catch(() => {
        /* biarkan kosong; validasi backend tetap berlaku */
      });
    return () => {
      active = false;
    };
  }, [definition]);

  function startCreate() {
    setEditingId(null);
    setValues({});
    setNotice(null);
    setError(null);
    setEditorOpen(true);
  }

  function startEdit(row: AdminRow) {
    const id = readAdminRowId(row, resourceKey);
    if (id === undefined) {
      setError("ID data tidak ditemukan; data ini tidak dapat diedit.");
      return;
    }
    setEditingId(id);
    setValues(adminRowToForm(row, definition.fields));
    setNotice(null);
    setError(null);
    setEditorOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    const data: Record<string, string> = { ...values };
    for (const field of definition.fields) {
      if (!(field.name in data)) data[field.name] = "";
    }
    try {
      if (editingId === null) {
        await createAdminResource(definition.toCreate(data));
        setNotice("Data berhasil ditambahkan.");
      } else {
        await updateAdminResource(definition.toUpdate(editingId, data));
        setNotice("Perubahan berhasil disimpan.");
      }
      setEditorOpen(false);
      setLoading(true);
      await loadRows(search);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Data gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  function requestDelete(row: AdminRow) {
    const id = readAdminRowId(row, resourceKey);
    if (id === undefined) {
      setError("ID data tidak ditemukan; data ini tidak dapat dihapus.");
      return;
    }
    setNotice(null);
    setError(null);
    setDeleteTarget(row);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = readAdminRowId(deleteTarget, resourceKey);
    if (id === undefined) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminResource(definition.path, id);
      setNotice("Data berhasil dihapus.");
      setDeleteTarget(null);
      setLoading(true);
      await loadRows(search);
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

  const modalOpen = editorOpen || !!deleteTarget;

  return (
    <section className="resource-manager">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">MANAJEMEN KONTEN</span>
          <h1>{definition.title}</h1>
          <p>{definition.description}</p>
        </div>
        <button className="admin-primary-button" onClick={startCreate} type="button">
          <PlusIcon className="h-4 w-4 shrink-0" />
          <span>Tambah data</span>
        </button>
      </div>

      {!modalOpen && error && (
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
        <div
          className="admin-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <form className="admin-modal admin-resource-form" onSubmit={handleSubmit}>
            <div className="admin-form-heading">
              <div>
                <span className="admin-eyebrow">
                  {editingId === null ? "DATA BARU" : `ID DATA ${editingId}`}
                </span>
                <h2>{editingId === null ? "Tambah data" : "Edit data"}</h2>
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
              {definition.fields.map((field, fieldIndex) => (
                <label
                  className={`admin-field${
                    field.wide ||
                    field.type === "textarea" ||
                    field.type === "richtext" ||
                    isLoneField(definition.fields, fieldIndex)
                      ? " is-wide"
                      : ""
                  }`}
                  htmlFor={`resource-${field.name}`}
                  key={field.name}
                >
                  <span className="admin-field-head">
                    <span>{field.label}</span>
                    {field.required && <em aria-hidden="true">*</em>}
                  </span>
                  <ResourceInput
                    field={field}
                    onChange={(value) =>
                      setValues((current) => ({ ...current, [field.name]: value }))
                    }
                    options={sourceOptions[field.name]}
                    uploadFolder={resourceKey}
                    value={values[field.name] ?? ""}
                  />
                </label>
              ))}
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
              Yakin ingin menghapus{" "}
              <strong>{rowLabel(deleteTarget, resourceKey)}?</strong> Tindakan ini
              tidak dapat dibatalkan.
            </p>
            {error && (
              <p className="admin-alert" role="alert">
                {error}
              </p>
            )}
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

      <div className="admin-table-card">
        <div className="admin-table-toolbar admin-table-toolbar--rich">
          <div>
            <h2>Semua data</h2>
            <span>
              {loading
                ? "Memuat…"
                : hasActiveFilters
                  ? `Menampilkan ${filteredRows.length} dari ${rows.length} item`
                  : `${rows.length} item ditampilkan`}
            </span>
          </div>
          <div className="admin-toolbar-controls">
            <div className="admin-search">
              <SearchIcon />
              <input
                aria-label={`Cari ${definition.title.toLowerCase()}`}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Cari ${definition.title.toLowerCase()}…`}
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

            {filterableFields.map((filterField) => (
              <select
                aria-label={`Filter ${filterField.label}`}
                className="admin-toolbar-select"
                key={filterField.name}
                onChange={(event) =>
                  setColumnFilters((prev) => ({
                    ...prev,
                    [filterField.name]: event.target.value,
                  }))
                }
                value={columnFilters[filterField.name] ?? ""}
              >
                <option value="">Semua {filterField.label.toLowerCase()}</option>
                {filterField.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ))}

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
                {definition.columns.map((column) => (
                  <th key={column.key} scope="col">
                    {column.label}
                  </th>
                ))}
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!loading && filteredRows.length === 0 && (
                <tr>
                  <td className="admin-empty-cell" colSpan={definition.columns.length + 1}>
                    {hasActiveFilters
                      ? "Tidak ada data yang sesuai dengan filter atau pencarian."
                      : "Belum ada data untuk ditampilkan."}
                  </td>
                </tr>
              )}
              {filteredRows.map((row, index) => (
                <tr key={readAdminRowId(row, resourceKey) ?? index}>
                  {definition.columns.map((column) => {
                    const sourceField = definition.fields.find(
                      (field) => field.name === column.key && field.optionsSource,
                    );
                    const sourceOpts = sourceField
                      ? sourceOptions[column.key]
                      : undefined;
                    const rawValue = Object.entries(row).find(
                      ([key]) => key === column.key,
                    )?.[1];
                    const mappedLabel = sourceOpts?.find(
                      (opt) => opt.value === String(rawValue),
                    )?.label;
                    const displayValue =
                      mappedLabel ?? readAdminRowField(row, column.key);
                    return (
                      <td key={column.key}>
                        {renderCellContent(column.key, displayValue, rawValue, row)}
                      </td>
                    );
                  })}
                  <td>
                    <div className="admin-row-actions">
                      <EditAction onClick={() => startEdit(row)} />
                      <DeleteAction onClick={() => requestDelete(row)} />
                    </div>
                  </td>
                </tr>
              ))}
              {loading && (
                <AdminTableSkeleton
                  columns={definition.columns.length + 1}
                  rows={5}
                />
              )}
            </tbody>
          </table>
        </div>

      </div>
    </section>
  );
}
