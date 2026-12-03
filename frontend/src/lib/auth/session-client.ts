"use client";

let redirectScheduled = false;

/**
 * Dipanggil ketika API membalas 401 (token tidak valid / kedaluwarsa).
 * Membersihkan sesi lalu mengarahkan ke halaman login.
 */
export async function handleUnauthorizedSession() {
  if (redirectScheduled || typeof window === "undefined") return;
  redirectScheduled = true;

  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // abaikan — halaman login tetap diarahkan
  }

  window.location.assign("/login?session=expired");
}

export function resetRedirectScheduled() {
  redirectScheduled = false;
}
