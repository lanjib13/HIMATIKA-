"use client";

import { ChangeEvent, FormEvent, useRef, useEffect, useState } from "react";
import { PencilIcon } from "@/components/ui/Icons";
import {
  AdminApiError,
  getAdminProfile,
  saveAdminProfile,
} from "@/lib/api/admin";
import { uploadResourceImage } from "@/lib/api/upload";
import type { components } from "@/lib/api/schema";

type ProfileInput = components["schemas"]["ProfilInput"];

const emptyProfile: ProfileInput = {
  nama_organisasi: "",
  deskripsi: "",
  visi: "",
  misi: "",
  logo: "",
};

function ToolbarButton({
  label,
  title,
  onClick,
  children,
}: {
  label: string;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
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
  id,
  label,
  value,
  onChange,
  editable,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (html: string) => void;
  editable: boolean;
}) {
  const editorRef = useRef<HTMLDivElement>(null);

  function exec(command: string, arg?: string) {
    document.execCommand(command, false, arg);
    editorRef.current?.focus();
  }

  return (
    <div className="admin-field richtext-field">
      <span className="admin-field-head">
        <span>{label}</span>
      </span>
      {editable && (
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
      )}
      <div
        aria-label={label}
        aria-multiline="true"
        className={`richtext-editor${editable ? "" : " is-locked"}`}
        contentEditable={editable}
        dangerouslySetInnerHTML={{ __html: value }}
        id={id}
        onInput={(event) =>
          editable &&
          onChange((event.currentTarget as HTMLDivElement).innerHTML)
        }
        ref={editorRef}
        role="textbox"
        suppressContentEditableWarning
      />
    </div>
  );
}

export default function ProfileManager() {
  const [values, setValues] = useState<ProfileInput>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadProfile = () => {
    setLoading(true);
    setError(null);
    return getAdminProfile()
      .then((profile) => {
        setValues({
          nama_organisasi: profile.nama_organisasi ?? "",
          deskripsi: profile.deskripsi ?? "",
          visi: profile.visi ?? "",
          misi: profile.misi ?? "",
          logo: profile.logo ?? "",
        });
      })
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof AdminApiError
            ? loadError.message
            : loadError instanceof Error
              ? loadError.message
              : "Profil gagal dimuat.",
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    getAdminProfile()
      .then((profile) => {
        if (!active) return;
        setValues({
          nama_organisasi: profile.nama_organisasi ?? "",
          deskripsi: profile.deskripsi ?? "",
          visi: profile.visi ?? "",
          misi: profile.misi ?? "",
          logo: profile.logo ?? "",
        });
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof AdminApiError
            ? loadError.message
            : loadError instanceof Error
              ? loadError.message
              : "Profil gagal dimuat.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await saveAdminProfile({
        ...values,
        nama_organisasi: values.nama_organisasi.trim(),
      });
      setNotice("Profil berhasil diperbarui.");
      setEditing(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Profil gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setEditing(false);
    setError(null);
    setNotice(null);
    void loadProfile();
  }

  function updateField(
    key: Exclude<keyof ProfileInput, "nama_organisasi">,
    value: string,
  ) {
    setValues((current) => ({ ...current, [key]: value || null }));
  }

  async function handleLogoFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar (JPG, PNG, WebP, dan sejenisnya).");
      return;
    }
    setError(null);
    try {
      const url = await uploadResourceImage(file, "profil");
      updateField("logo", url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Upload logo gagal.",
      );
    }
  }

  return (
    <section>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">IDENTITAS ORGANISASI</span>
          <h1>Profil HIMATIKA</h1>
          <p>Perbarui informasi utama yang tampil pada website publik.</p>
        </div>
        {!editing && (
          <button
            className="admin-primary-button"
            disabled={loading}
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
      </div>

      {error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="admin-success" role="status">
          {notice}
        </p>
      )}
      {!editing && !loading && (
        <p className="admin-form-hint">
          Profil terkunci. Tekan tombol "Edit profil" untuk mengubah data.
        </p>
      )}

      <form className="admin-form-card profile-form" onSubmit={handleSubmit}>
        <section className="admin-form-panel">
          <div className="admin-form-heading">
            <div>
              <h2>Informasi Organisasi</h2>
            </div>
          </div>

          <div className="profile-organisasi-grid">
            <div className="profile-logo">
              <span className="admin-field-head">
                <span>Logo</span>
              </span>
              <div className="profile-logo-box">
                {values.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt="Pratinjau logo" src={values.logo} />
                ) : (
                  <span>Belum ada logo</span>
                )}
              </div>
              {editing && (
                <div className="profile-logo-actions">
                  <label className="admin-secondary-button profile-logo-upload">
                    Pilih file
                    <input
                      accept="image/*"
                      hidden
                      onChange={handleLogoFile}
                      type="file"
                    />
                  </label>
                  <span className="profile-logo-or">atau</span>
                  <input
                    aria-label="URL logo"
                    className="profile-logo-url"
                    onChange={(event) => updateField("logo", event.target.value)}
                    placeholder="Tempel URL logo"
                    type="url"
                    value={values.logo ?? ""}
                  />
                  {values.logo && (
                    <button
                      className="admin-image-clear"
                      onClick={() => updateField("logo", "")}
                      type="button"
                    >
                      Hapus logo
                    </button>
                  )}
                </div>
              )}
            </div>

            <label className="admin-field" htmlFor="profile-name">
              <span className="admin-field-head">
                <span>Nama organisasi</span>
                <em aria-hidden="true">*</em>
              </span>
              <input
                disabled={!editing}
                id="profile-name"
                maxLength={150}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    nama_organisasi: event.target.value,
                  }))
                }
                required
                value={values.nama_organisasi}
              />
            </label>
          </div>

          <label className="admin-field" htmlFor="profile-description">
            <span className="admin-field-head">
              <span>Deskripsi singkat</span>
            </span>
            <textarea
              disabled={!editing}
              id="profile-description"
              onChange={(event) => updateField("deskripsi", event.target.value)}
              rows={3}
              value={values.deskripsi ?? ""}
            />
          </label>
        </section>

        <section className="admin-form-panel">
          <div className="admin-form-heading">
            <div>
              <h2>Visi &amp; Misi</h2>
            </div>
          </div>
          <div className="admin-form-grid">
            <RichTextEditor
              editable={editing}
              id="profile-vision"
              label="Visi"
              onChange={(html) => updateField("visi", html)}
              value={values.visi ?? ""}
            />
            <RichTextEditor
              editable={editing}
              id="profile-mission"
              label="Misi"
              onChange={(html) => updateField("misi", html)}
              value={values.misi ?? ""}
            />
          </div>
        </section>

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
            <button
              className="admin-primary-button"
              disabled={loading || saving}
              type="submit"
            >
              {saving ? "Menyimpan…" : "Simpan profil"}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
