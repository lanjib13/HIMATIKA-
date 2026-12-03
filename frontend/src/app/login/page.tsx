"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  LockIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "@/components/ui/Icons";
import { getProfil } from "@/lib/api/queries";
import ThemeToggle from "@/components/ui/ThemeToggle";

type LoginResponse = {
  success?: boolean;
  message?: string;
  data?: {
    admin?: {
      role?: "admin_hima" | "admin_ekraf";
    };
  };
};

const LOGIN_HIGHLIGHTS = [
  {
    icon: UsersIcon,
    title: "Anggota & Struktur",
    desc: "Kelola data pengurus, divisi, dan struktur periode aktif.",
  },
  {
    icon: CalendarIcon,
    title: "Konten & Event",
    desc: "Publikasikan berita, event, prestasi, dan galeri kegiatan.",
  },
  {
    icon: ShoppingBagIcon,
    title: "Aspirasi & TOKRAF",
    desc: "Tindak lanjuti pesan mahasiswa serta katalog merchandise.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orgLogo, setOrgLogo] = useState("");
  const [expiredNotice] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("session") === "expired";
  });

  useEffect(() => {
    let active = true;
    getProfil()
      .then((profile) => {
        if (active && profile.logo) setOrgLogo(profile.logo);
      })
      .catch(() => {
        /* biarkan monogram default bila profil belum tersedia */
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const payload = (await response.json()) as LoginResponse;
      if (!response.ok || payload.success !== true) {
        setError(
          payload.message ?? "Login gagal. Periksa kembali username dan kata sandi.",
        );
        return;
      }
      router.replace(
        payload.data?.admin?.role === "admin_ekraf"
          ? "/dashboard/tokraf"
          : "/dashboard",
      );
      router.refresh();
    } catch {
      setError("Tidak dapat menghubungi layanan login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      {/* Panel Kiri: Identitas & Highlights HIMATIKA */}
      <aside className="login-art">
        <span aria-hidden="true" className="login-orbit login-orbit-one" />
        <span aria-hidden="true" className="login-orbit login-orbit-two" />
        <span aria-hidden="true" className="login-art-monogram">
          H
        </span>

        <div className="login-art-content">
          <div className="login-art-brand">
            {orgLogo ? (
              <span className="login-art-logo login-art-logo--img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="Logo HIMATIKA" src={orgLogo} />
              </span>
            ) : (
              <span aria-hidden="true" className="login-art-logo">
                H
              </span>
            )}
            <div>
              <strong>HIMATIKA</strong>
              <small>HIMPUNAN MAHASISWA INFORMATIKA</small>
            </div>
          </div>

          <div className="login-art-hero">
            <span className="login-art-pill">CONTROL ROOM</span>
            <h2>Kelola website &amp; ekosistem HIMATIKA dalam satu ruang.</h2>
            <p>
              Akses terpadu bagi pengurus HIMA dan tim EKRAF untuk memperbarui
              informasi publik, agenda kegiatan, dan katalog TOKRAF.
            </p>
          </div>

          <ul className="login-highlights">
            {LOGIN_HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
              <li key={title}>
                <span aria-hidden="true" className="login-highlight-icon">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <strong>{title}</strong>
                  <span>{desc}</span>
                </div>
              </li>
            ))}
          </ul>

          <span className="login-art-caption">
            HIMPUNAN MAHASISWA INFORMATIKA · PANEL ADMIN
          </span>
        </div>
      </aside>

      {/* Panel Kanan: Form Login */}
      <section aria-labelledby="login-title" className="login-panel">
        <div className="login-panel-topbar">
          <Link className="login-back-link" href="/">
            <ArrowLeftIcon className="h-4 w-4 shrink-0" />
            <span>Kembali ke website</span>
          </Link>
          <ThemeToggle showLabel />
        </div>

        <div className="login-card">
          <div className="login-card-head">
            <span className="admin-eyebrow">RUANG PENGELOLA</span>
            <h1 id="login-title">Masuk ke Dashboard</h1>
            <p className="login-description">
              Gunakan akun admin HIMA atau EKRAF untuk melanjutkan pengelolaan.
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label className="admin-field" htmlFor="login-username">
              Username
              <input
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                autoFocus
                id="login-username"
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Masukkan username admin"
                required
                type="text"
                value={username}
              />
            </label>

            <label className="admin-field" htmlFor="login-password">
              Kata sandi
              <span className="login-password-wrap">
                <input
                  autoComplete="current-password"
                  id="login-password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Masukkan kata sandi"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  aria-pressed={showPassword}
                  className="login-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? (
                    <svg
                      aria-hidden="true"
                      fill="none"
                      height="18"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.7"
                      viewBox="0 0 24 24"
                      width="18"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" x2="23" y1="1" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      aria-hidden="true"
                      fill="none"
                      height="18"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.7"
                      viewBox="0 0 24 24"
                      width="18"
                    >
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </span>
            </label>

            {expiredNotice && (
              <p className="admin-success login-notice" role="status">
                Sesi Anda telah berakhir. Silakan masuk kembali untuk melanjutkan.
              </p>
            )}
            {error && (
              <p className="admin-alert" role="alert">
                {error}
              </p>
            )}

            <button
              className="admin-primary-button login-submit"
              disabled={loading}
              type="submit"
            >
              <span>{loading ? "Memverifikasi…" : "Masuk ke dashboard"}</span>
              <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
            </button>
          </form>

          <p className="login-security-note">
            <LockIcon className="h-3.5 w-3.5 shrink-0" />
            <span>
              Sesi admin dilindungi dengan cookie terenkripsi dan token tidak
              disimpan di browser.
            </span>
          </p>
        </div>
      </section>
    </main>
  );
}
