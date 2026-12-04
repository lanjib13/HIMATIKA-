"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AdminApiError,
  createAdminResource,
  deleteAdminResource,
  updateAdminResource,
} from "@/lib/api/admin";
import type { components } from "@/lib/api/schema";
import { getAnggota, getStruktur } from "@/lib/api/queries";
import { LoadingSpinner } from "@/components/ui/ResourceStatus";

type Struktur = components["schemas"]["StrukturOrganisasi"];
type Anggota = components["schemas"]["Anggota"];

const PERIODE = "2026/2027";

const BPH_ROLES = [
  "Ketua",
  "Wakil Ketua",
  "Sekretaris I",
  "Sekretaris II",
  "Bendahara I",
  "Bendahara II",
  "Bendahara III",
];

const DEPARTEMEN = [
  "Departemen Pengembangan Sumber Daya Manusia",
  "Departemen Hubungan Masyarakat dan Kerjasama",
  "Departemen Riset dan Keilmuan",
  "Departemen Ekonomi Kreatif",
  "Departemen Media dan Publikasi",
];

const DEPT_ROLES = ["Koordinator", "Anggota"];

type GroupKey =
  | { kind: "bph" }
  | { kind: "departemen"; name: string; role: string };

function personLabel(item: Struktur) {
  const nama = item.anggota?.nama;
  const nim = item.anggota?.nim;
  return nama ? (nim ? `${nama} · ${nim}` : nama) : `Anggota #${item.id_anggota}`;
}

function groupKeyOf(jabatan: string): GroupKey {
  if (jabatan.includes(" · ")) {
    const [name, role] = jabatan.split(" · ");
    return { kind: "departemen", name: name.trim(), role: role.trim() };
  }
  return { kind: "bph" };
}

function sortGroups(a: GroupKey, b: GroupKey) {
  const order = (g: GroupKey) => (g.kind === "bph" ? 0 : 1);
  const ao = order(a);
  const bo = order(b);
  if (ao !== bo) return ao - bo;
  if (a.kind !== "departemen" || b.kind !== "departemen") return 0;
  const aIndex = DEPARTEMEN.indexOf(a.name);
  const bIndex = DEPARTEMEN.indexOf(b.name);
  if (aIndex !== bIndex) return aIndex - bIndex;
  return DEPT_ROLES.indexOf(a.role) - DEPT_ROLES.indexOf(b.role);
}

function roleOnly(jabatan: string) {
  if (jabatan.includes(" · ")) {
    return jabatan.split(" · ")[1]?.trim() ?? jabatan;
  }
  return jabatan;
}

function GroupTable({
  items,
  onEdit,
  onDelete,
}: {
  items: Struktur[];
  onEdit: (item: Struktur) => void;
  onDelete: (item: Struktur) => void;
}) {
  return (
    <div className="admin-table-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            <th scope="col">Nama</th>
            <th scope="col">NIM</th>
            <th scope="col">Posisi</th>
            <th scope="col">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id_struktur}>
              <td>{item.anggota?.nama ?? "—"}</td>
              <td>{item.anggota?.nim ?? "—"}</td>
              <td>{roleOnly(item.jabatan ?? "")}</td>
              <td>
                <div className="admin-row-actions">
                  <button
                    aria-label="Edit posisi"
                    className="admin-icon-button"
                    onClick={() => onEdit(item)}
                    title="Edit"
                    type="button"
                  >
                    <svg
                      aria-hidden="true"
                      fill="none"
                      height="15"
                      viewBox="0 0 24 24"
                      width="15"
                    >
                      <path
                        d="M16.474 5.408l2.118 2.118-9.6 9.6-2.83.315.314-2.83 9.598-9.598z"
                        stroke="currentColor"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                      />
                      <path
                        d="M14.7 7.18l2.12 2.12"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                    </svg>
                  </button>
                  <button
                    aria-label="Hapus posisi"
                    className="admin-icon-button is-danger"
                    onClick={() => onDelete(item)}
                    title="Hapus"
                    type="button"
                  >
                    <svg
                      aria-hidden="true"
                      fill="none"
                      height="15"
                      viewBox="0 0 24 24"
                      width="15"
                    >
                      <path
                        d="M5 7h14M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m3 0l-.6 12a2 2 0 01-2 1.9H8.6a2 2 0 01-2-1.9L6 7"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                      />
                      <path
                        d="M10 11v6M14 11v6"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeWidth="1.7"
                      />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StrukturManager() {
  const [items, setItems] = useState<Struktur[]>([]);
  const [members, setMembers] = useState<Anggota[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Struktur | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [idAnggota, setIdAnggota] = useState("");
  const [jabatan, setJabatan] = useState("");

  const load = useCallback(async () => {
    const [struktur, anggota] = await Promise.all([
      getStruktur(PERIODE),
      getAnggota(100),
    ]);
    setItems(struktur);
    setMembers(anggota);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    load()
      .then(() => {
        if (active) setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof AdminApiError
            ? loadError.message
            : loadError instanceof Error
              ? loadError.message
              : "Data struktur gagal dimuat.",
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  function resetForm() {
    setEditorOpen(false);
    setEditingId(null);
    setIdAnggota("");
    setJabatan("");
    setError(null);
  }

  function startCreate() {
    resetForm();
    setNotice(null);
    setEditorOpen(true);
  }

  function startEdit(item: Struktur) {
    setEditingId(item.id_struktur ?? null);
    setIdAnggota(String(item.id_anggota ?? ""));
    setJabatan(item.jabatan ?? "");
    setNotice(null);
    setError(null);
    setEditorOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const body = {
        id_anggota: Number(idAnggota),
        jabatan: jabatan.trim(),
        periode: PERIODE,
      };
      if (editingId === null) {
        await createAdminResource({ resource: "/struktur-organisasi", body });
        setNotice("Posisi struktur berhasil ditambahkan.");
      } else {
        await updateAdminResource({
          id: editingId,
          resource: "/struktur-organisasi",
          body,
        });
        setNotice("Perubahan berhasil disimpan.");
      }
      resetForm();
      setLoading(true);
      await load();
      setLoading(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Data gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  function requestDelete(item: Struktur) {
    if (item.id_struktur === undefined) {
      setError("ID posisi tidak tersedia.");
      return;
    }
    setNotice(null);
    setError(null);
    setDeleteTarget(item);
  }

  async function confirmDelete() {
    if (!deleteTarget || deleteTarget.id_struktur === undefined) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await deleteAdminResource("/struktur-organisasi", deleteTarget.id_struktur);
      setNotice("Posisi berhasil dihapus.");
      setDeleteTarget(null);
      setLoading(true);
      await load();
      setLoading(false);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : "Data gagal dihapus.",
      );
    } finally {
      setDeleting(false);
    }
  }

  // Group items: BPH satu kartu; tiap departemen = satu kartu
  // dengan sub-grup Koordinator/Anggota (menyerupai bagian BPH).
  type AdminGroup = {
    key: string;
    kind: "bph" | "departemen";
    label: string;
    eyebrow: string;
    count: number;
    items: Struktur[];
    subgroups: { label: string; items: Struktur[] }[];
  };
  const groups = new Map<string, AdminGroup>();
  for (const item of items) {
    const gk = groupKeyOf(item.jabatan ?? "");
    if (gk.kind === "bph") {
      const key = "bph";
      const label = "Badan Pengurus Harian";
      const eyebrow = "PIMPINAN";
      const entry =
        groups.get(key) ??
        ({ key, kind: gk.kind, label, eyebrow, count: 0, items: [], subgroups: [] } as AdminGroup);
      entry.items.push(item);
      entry.count += 1;
      groups.set(key, entry);
    } else {
      const entry =
        groups.get(gk.name) ??
        ({
          key: gk.name,
          kind: "departemen",
          label: gk.name,
          eyebrow: "DEPARTEMEN",
          count: 0,
          items: [],
          subgroups: [],
        } as AdminGroup);
      entry.items.push(item);
      entry.count += 1;
      groups.set(gk.name, entry);
    }
  }
  const groupList = [...groups.values()].sort((a, b) => {
    const order = (g: AdminGroup) =>
      g.kind === "bph" ? 0 : 1 + DEPARTEMEN.indexOf(g.label);
    return order(a) - order(b);
  });

  return (
    <section className="resource-manager">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">MANAJEMEN ORGANISASI</span>
          <h1>Struktur organisasi</h1>
          <p>
            Atur susunan pengurus dan departemen periode {PERIODE}. Pilih
            anggota yang sudah terdaftar lalu tetapkan posisinya.
          </p>
        </div>
        <button className="admin-primary-button" onClick={startCreate} type="button">
          <span aria-hidden="true">＋</span> Tambah anggota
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

      {editorOpen && (
        <div className="admin-modal-overlay" role="dialog" aria-modal="true">
          <form className="admin-modal admin-struktur-form" onSubmit={handleSubmit}>
            <div className="admin-form-heading">
              <div>
                <span className="admin-eyebrow">
                  {editingId === null ? "POSISI BARU" : `ID POSISI ${editingId}`}
                </span>
                <h2>{editingId === null ? "Tambah posisi" : "Edit posisi"}</h2>
              </div>
              <button
                aria-label="Tutup form"
                className="admin-icon-button"
                onClick={resetForm}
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
              <label className="admin-field" htmlFor="struktur-anggota">
                <span className="admin-field-head">
                  <span>Anggota</span>
                  <em aria-hidden="true">*</em>
                </span>
                <select
                  id="struktur-anggota"
                  onChange={(event) => setIdAnggota(event.target.value)}
                  required
                  value={idAnggota}
                >
                  <option disabled value="">
                    Pilih anggota
                  </option>
                  {members.map((m) => (
                    <option key={m.id_anggota} value={m.id_anggota}>
                      {m.nama}
                      {m.nim ? ` · ${m.nim}` : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className="admin-field" htmlFor="struktur-posisi">
                <span className="admin-field-head">
                  <span>Posisi</span>
                  <em aria-hidden="true">*</em>
                </span>
                <select
                  id="struktur-posisi"
                  onChange={(event) => setJabatan(event.target.value)}
                  required
                  value={jabatan}
                >
                  <option disabled value="">
                    Pilih posisi
                  </option>
                  <optgroup label="Badan Pengurus Harian">
                    {BPH_ROLES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                  {DEPARTEMEN.map((d) => (
                    <optgroup key={d} label={d}>
                      {DEPT_ROLES.map((r) => (
                        <option key={`${d}-${r}`} value={`${d} · ${r}`}>
                          {r} — {d}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

            </div>
            <div className="admin-form-actions">
              <button
                className="admin-secondary-button"
                onClick={resetForm}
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
              Yakin ingin menghapus posisi{" "}
              <strong>{personLabel(deleteTarget)}?</strong> Tindakan ini tidak dapat
              dibatalkan.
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
          <LoadingSpinner label="Memuat struktur organisasi…" />
        </div>
      ) : (
        <div className="struktur-admin-root">
          {groupList.length === 0 ? (
            <div className="admin-empty-state">
              <span>BELUM ADA DATA</span>
              <h2>Struktur masih kosong</h2>
              <p>Tambahkan posisi pertama melalui tombol di kanan atas.</p>
            </div>
          ) : (
            <div className="struktur-admin-groups">
              {groupList.map((group) => (
                <div className="struktur-admin-group" key={group.key}>
                  <div className="struktur-admin-group-head">
                    <div className="struktur-admin-group-title">
                      <span className="struktur-admin-eyebrow">{group.eyebrow}</span>
                      <h3>{group.label}</h3>
                    </div>
                    <span className="struktur-admin-count">{group.count}</span>
                  </div>
                  <GroupTable
                    items={group.items}
                    onDelete={requestDelete}
                    onEdit={startEdit}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
