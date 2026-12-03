"use client";

import { useState, type FormEvent } from "react";
import { PencilIcon } from "@/components/ui/Icons";
import { useTokrafDemoStore } from "./demo-store";

export default function TokrafStoreProfileManager() {
  const { data, ready, error: storageError, saveProfile } = useTokrafDemoStore();
  const [form, setForm] = useState<{
    namaToko: string;
    deskripsi: string;
    whatsappNumber: string;
    kontak: string;
  } | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const values = form ?? {
    namaToko: data?.profile.nama_toko ?? "",
    deskripsi: data?.profile.deskripsi ?? "",
    whatsappNumber: data?.profile.whatsapp_number ?? "",
    kontak: data?.profile.kontak ?? "",
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const phone = values.whatsappNumber.replace(/\D/g, "");
    if (!/^[1-9]\d{7,14}$/.test(phone)) {
      setError("Masukkan nomor WhatsApp internasional, hanya angka (8–15 digit).");
      return;
    }
    setSaving(true);
    try {
      await saveProfile({
        nama_toko: values.namaToko.trim(),
        deskripsi: values.deskripsi.trim(),
        whatsapp_number: phone,
        kontak: values.kontak.trim() || null,
      });
      setForm({ ...values, whatsappNumber: phone });
      setNotice("Profil toko berhasil disimpan.");
      setEditing(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Profil toko gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setEditing(false);
    setError(null);
    setNotice(null);
    setForm(null);
  }

  return (
    <section className="tokraf-admin-page">
      <header className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">TOKRAF · PENGATURAN PUBLIK</span>
          <h1>Profil toko</h1>
          <p>Kontak dan deskripsi yang ditampilkan pada halaman TOKRAF.</p>
        </div>
        {!editing && (
          <button
            className="admin-primary-button"
            disabled={!ready}
            onClick={() => {
              setError(null);
              setNotice(null);
              setEditing(true);
            }}
            type="button"
          >
            <PencilIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Edit profil</span>
          </button>
        )}
      </header>
      {(storageError || error) && <p className="admin-alert" role="alert">{error ?? storageError}</p>}
      {notice && <p className="admin-success" role="status">{notice}</p>}
      {!ready ? (
        <p>Memuat profil…</p>
      ) : (
        <form className="admin-form-card tokraf-store-form" onSubmit={handleSubmit}>
          {!editing && (
            <p className="admin-form-hint">
              Profil terkunci. Tekan tombol "Edit profil" untuk mengubah data.
            </p>
          )}
          <label className="admin-field">
            <span className="admin-field-head"><span>Nama toko</span><em aria-hidden="true">*</em></span>
            <input
              disabled={!editing}
              maxLength={150}
              onChange={(event) => setForm({ ...values, namaToko: event.target.value })}
              required
              value={values.namaToko}
            />
          </label>
          <label className="admin-field">
            <span className="admin-field-head"><span>Deskripsi</span><em aria-hidden="true">*</em></span>
            <textarea
              disabled={!editing}
              maxLength={2000}
              onChange={(event) => setForm({ ...values, deskripsi: event.target.value })}
              required
              rows={5}
              value={values.deskripsi}
            />
          </label>
          <label className="admin-field">
            <span className="admin-field-head"><span>Nomor WhatsApp admin</span><em aria-hidden="true">*</em></span>
            <input
              autoComplete="tel"
              disabled={!editing}
              inputMode="numeric"
              maxLength={15}
              onChange={(event) => setForm({ ...values, whatsappNumber: event.target.value })}
              placeholder="6281234567890"
              required
              value={values.whatsappNumber}
            />
            <small>Gunakan kode negara, tanpa tanda + atau spasi.</small>
          </label>
          <label className="admin-field">
            <span className="admin-field-head"><span>Kontak tambahan</span></span>
            <input
              disabled={!editing}
              maxLength={200}
              onChange={(event) => setForm({ ...values, kontak: event.target.value })}
              value={values.kontak}
            />
          </label>
          {editing && (
            <div className="admin-form-actions">
              <button
                className="admin-secondary-button"
                disabled={saving}
                onClick={handleCancel}
                type="button"
              >
                Batal
              </button>
              <button className="admin-primary-button" disabled={saving} type="submit">
                {saving ? "Menyimpan…" : "Simpan profil"}
              </button>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
