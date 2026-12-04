"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AdminApiError,
  getAdminAspirations,
  removeAspiration,
  updateAspirationStatus,
} from "@/lib/api/admin";
import type { components } from "@/lib/api/schema";
import { XIcon } from "@/components/ui/Icons";
import { LoadingSpinner } from "@/components/ui/ResourceStatus";
import { DeleteAction, SearchIcon } from "./admin-action-buttons";

type Aspiration = components["schemas"]["Aspirasi"];
type AspirationStatus = NonNullable<Aspiration["status"]>;

const statuses: AspirationStatus[] = ["Baru", "Dibaca", "Diproses", "Selesai"];

function findAspirationStatus(value: string) {
  return statuses.find((status) => status === value);
}

function getErrorMessage(error: unknown) {
  if (error instanceof AdminApiError) return error.message;
  return error instanceof Error ? error.message : "Permintaan gagal.";
}

function statusBadgeTone(status?: string): string {
  switch (status) {
    case "Baru":
      return "admin-badge--maroon";
    case "Diproses":
      return "admin-badge--amber";
    case "Selesai":
      return "admin-badge--green";
    default:
      return "admin-badge--neutral";
  }
}

export default function AspirationManager() {
  const [items, setItems] = useState<Aspiration[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Aspiration | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAllItems = useCallback(async () => {
    try {
      setItems(await getAdminAspirations());
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void getAdminAspirations()
      .then((aspirations) => {
        if (active) setItems(aspirations);
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!deleteTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDeleteTarget(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteTarget]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of statuses) map[s] = 0;
    for (const item of items) {
      const s = item.status ?? "Baru";
      map[s] = (map[s] ?? 0) + 1;
    }
    return map;
  }, [items]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.kategori?.trim()) set.add(item.kategori.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "id"));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter && (item.status ?? "Baru") !== statusFilter) return false;
      if (categoryFilter !== "all" && (item.kategori ?? "") !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = [item.pesan, item.nama, item.kontak, item.kategori]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, categoryFilter, search]);

  const hasActiveFilters =
    statusFilter !== "" || categoryFilter !== "all" || search.trim() !== "";

  function resetFilters() {
    setStatusFilter("");
    setCategoryFilter("all");
    setSearch("");
  }

  async function changeStatus(id: number, status: AspirationStatus) {
    setUpdatingId(id);
    setError(null);
    setNotice(null);
    try {
      await updateAspirationStatus(id, status);
      setNotice("Status aspirasi berhasil diperbarui.");
      await loadAllItems();
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    } finally {
      setUpdatingId(null);
    }
  }

  function handleStatusChange(id: number | undefined, value: string) {
    const status = findAspirationStatus(value);
    if (id === undefined || !status) return;
    void changeStatus(id, status);
  }

  function requestDelete(item: Aspiration) {
    if (item.id_aspirasi === undefined) {
      setError("ID aspirasi tidak tersedia.");
      return;
    }
    setNotice(null);
    setError(null);
    setDeleteTarget(item);
  }

  async function confirmDelete() {
    if (!deleteTarget || deleteTarget.id_aspirasi === undefined) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await removeAspiration(deleteTarget.id_aspirasi);
      setNotice("Aspirasi berhasil dihapus.");
      setDeleteTarget(null);
      await loadAllItems();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">PESAN PENGUNJUNG</span>
          <h1>Aspirasi &amp; Konsultasi</h1>
          <p>Baca, filter, tindak lanjuti, dan perbarui status pesan yang masuk.</p>
        </div>
      </div>

      {!deleteTarget && error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="admin-success" role="status">
          {notice}
        </p>
      )}

      {/* Pill Filter Status Cepat */}
      {!loading && (
        <div
          aria-label="Filter status aspirasi"
          className="admin-filter-pills"
          role="tablist"
        >
          <button
            aria-selected={statusFilter === ""}
            className={`admin-filter-pill${statusFilter === "" ? " is-active" : ""}`}
            onClick={() => setStatusFilter("")}
            role="tab"
            type="button"
          >
            <span>Semua</span>
            <span className="admin-pill-count">{items.length}</span>
          </button>
          {statuses.map((status) => (
            <button
              aria-selected={statusFilter === status}
              className={`admin-filter-pill${statusFilter === status ? " is-active" : ""}`}
              key={status}
              onClick={() => setStatusFilter(status)}
              role="tab"
              type="button"
            >
              <span>{status}</span>
              <span className="admin-pill-count">{statusCounts[status] ?? 0}</span>
            </button>
          ))}
        </div>
      )}

      {/* Toolbar Pencarian & Filter Kategori */}
      {!loading && items.length > 0 && (
        <div className="admin-table-card aspiration-toolbar-card">
          <div className="admin-table-toolbar admin-table-toolbar--rich">
            <div>
              <h2>Kotak masuk</h2>
              <span>
                {hasActiveFilters
                  ? `Menampilkan ${filteredItems.length} dari ${items.length} pesan`
                  : `${items.length} pesan tersimpan`}
              </span>
            </div>
            <div className="admin-toolbar-controls">
              <div className="admin-search">
                <SearchIcon />
                <input
                  aria-label="Cari isi pesan, pengirim, atau kontak"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari pesan, pengirim, kontak…"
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

              {categories.length > 0 && (
                <select
                  aria-label="Filter kategori aspirasi"
                  className="admin-toolbar-select"
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  value={categoryFilter}
                >
                  <option value="all">Semua kategori</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}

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
        </div>
      )}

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
              Yakin ingin menghapus aspirasi dari{" "}
              <strong>{deleteTarget.nama || "pengunjung"}?</strong> Tindakan ini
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

      {loading ? (
        <div className="admin-loading">
          <LoadingSpinner label="Memuat kotak masuk aspirasi…" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="admin-empty-state">
          <span>{hasActiveFilters ? "TIDAK DITEMUKAN" : "INBOX KOSONG"}</span>
          <h2>
            {hasActiveFilters
              ? "Tidak ada pesan yang cocok."
              : "Belum ada aspirasi."}
          </h2>
          <p>
            {hasActiveFilters
              ? "Coba ubah filter status, kategori, atau kata kunci pencarian."
              : "Pesan baru dari pengunjung akan muncul di halaman ini."}
          </p>
        </div>
      ) : (
        <div className="aspiration-admin-list">
          {filteredItems.map((item) => (
            <article className="aspiration-admin-card" key={item.id_aspirasi}>
              <div className="aspiration-admin-topline">
                <div className="aspiration-admin-badges">
                  <span className="content-tag">{item.kategori ?? "Umum"}</span>
                  <span
                    className={`admin-badge ${statusBadgeTone(item.status)}`}
                  >
                    {item.status ?? "Baru"}
                  </span>
                </div>
                <time dateTime={item.created_at}>
                  {item.created_at
                    ? new Intl.DateTimeFormat("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(item.created_at))
                    : "Tanggal tidak tersedia"}
                </time>
              </div>
              <p className="aspiration-admin-message">
                {item.pesan ?? "Pesan kosong."}
              </p>
              <div className="aspiration-admin-footer">
                <div>
                  <strong>{item.nama || "Anonim"}</strong>
                  <span>{item.kontak || "Kontak tidak dicantumkan"}</span>
                </div>
                <div className="aspiration-admin-actions">
                  <label>
                    <span className="sr-only">Status aspirasi</span>
                    <select
                      disabled={updatingId === item.id_aspirasi}
                      onChange={(event) =>
                        handleStatusChange(
                          item.id_aspirasi,
                          event.target.value,
                        )
                      }
                      value={item.status ?? "Baru"}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                  <DeleteAction onClick={() => requestDelete(item)} />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
