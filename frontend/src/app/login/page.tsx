"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type LoginResponse = {
  success?: boolean;
  message?: string;
  data?: {
    admin?: {
      role?: "admin_hima" | "admin_ekraf";
    };
  };
};

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expiredNotice] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("session") === "expired";
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const payload = (await response.json()) as LoginResponse;
      if (!response.ok || payload.success !== true) {
        setError(payload.message ?? "Login gagal. Periksa kembali username dan kata sandi.");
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
      <div aria-hidden="true" className="login-art">
        <span className="login-orbit login-orbit-one" />
        <span className="login-orbit login-orbit-two" />
        <span className="login-art-monogram">H</span>
        <span className="login-art-caption">HIMPUNAN MAHASISWA INFORMATIKA</span>
      </div>
      <section aria-labelledby="login-title" className="login-panel">
        <Link className="login-back-link" href="/">
          ← Kembali ke website
        </Link>
        <div className="login-brand-mark">H</div>
        <span className="admin-eyebrow">RUANG PENGELOLA</span>
        <h1 id="login-title">Selamat datang<br />kembali.</h1>
        <p className="login-description">
          Masuk untuk mengelola informasi dan aktivitas HIMATIKA.
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="admin-field" htmlFor="login-username">
            Username
            <input
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              id="login-username"
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Masukkan username"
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
                    strokeWidth="1.6"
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
                    strokeWidth="1.6"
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
          <button className="admin-primary-button login-submit" disabled={loading} type="submit">
            {loading ? "Memverifikasi…" : "Masuk ke dashboard"}
            <span aria-hidden="true">↗</span>
          </button>
        </form>
        <p className="login-security-note">
          Sesi admin dilindungi dan token tidak disimpan di browser.
        </p>
      </section>
    </main>
  );
}
