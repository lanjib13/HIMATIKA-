"use client";

import Link from "next/link";
import { useOrganizationProfile } from "@/components/sections/home/profile-context";

const QUICK_LINKS = [
  { label: "Home", href: "#" },
  { label: "Profile", href: "#tentang" },
  { label: "Divisions", href: "#tentang" },
  { label: "Work Programs", href: "#program-kerja" },
  { label: "News", href: "#program-kerja" },
];

const STUDENT_SERVICES = [
  { label: "TOKRAF Store", href: "#tokraf-store" },
  { label: "Ruang Aspirasi", href: "#aspirasi" },
  { label: "Konsultasi Akademik", href: "#aspirasi" },
  { label: "Peminjaman Alat", href: "#tokraf-store" },
  { label: "Admin Portal", href: "/login" },
];

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(
    "UNU Yogyakarta, Jl. Lowanu No.47, Sorosutan, Umbulharjo, Kota Yogyakarta, D.I. Yogyakarta 55162",
  );

const SOCIAL_LINKS = [
  {
    label: "Instagram / Threads",
    href: "https://instagram.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
      </svg>
    ),
  },
  {
    label: "Website",
    href: "#",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/6281234567890",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      </svg>
    ),
  },
  {
    label: "Email",
    href: "mailto:himatika@kampus.ac.id",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
];

export default function SiteFooter() {
  const { data } = useOrganizationProfile();
  const logo = data?.logo ?? "";
  return (
    <footer className="bg-[#630100] text-[#FFF7EC]">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Kolom 1: Brand & Kontak */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              {logo ? (
                <span className="footer-brand-mark">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" src={logo} />
                </span>
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF7EC] text-xs font-bold text-[#630100]">
                  &lt;/&gt;
                </span>
              )}
              <span className="font-display text-lg tracking-wider text-white">
                HIMATIKA
              </span>
            </Link>

            <ul className="mt-5 space-y-3.5 text-xs leading-relaxed text-[#FFF7EC]/75">
              <li className="flex items-start gap-2.5">
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Buka lokasi kampus UNU Yogyakarta di Google Maps"
                  className="group inline-flex items-start gap-2.5 transition-colors hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#FFF7EC]/80 transition-colors group-hover:text-white"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>
                    Kampus UNU Yogyakarta, Jl. Lowanu No. 47, Sorosutan,
                    Umbulharjo, Yogyakarta 55162
                  </span>
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0 text-[#FFF7EC]/80"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <a
                  href="tel:+6281234567890"
                  className="transition-colors hover:text-white"
                >
                  +62 812-3456-7890
                </a>
              </li>
            </ul>
          </div>

          {/* Kolom 2: Tautan Cepat */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-white sm:text-sm">
              Tautan Cepat
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#FFF7EC]/75">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Layanan Mahasiswa */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-white sm:text-sm">
              Layanan Mahasiswa
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#FFF7EC]/75">
              {STUDENT_SERVICES.map((item) => (
                <li key={item.label}>
                  {item.href.startsWith("/") ? (
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 4: Media Sosial */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wide text-white sm:text-sm">
              Media Sosial
            </h3>
            <div className="mt-4 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FFF7EC]/25 text-[#FFF7EC]/85 transition hover:border-white hover:bg-white hover:text-[#630100]"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Garis Pemisah & Copyright */}
        <div className="mt-12 border-t border-[#FFF7EC]/15 pt-6 text-center">
          <p className="text-[11px] text-[#FFF7EC]/65">
            &copy; 2026 HIMATIKA &mdash; Himpunan Mahasiswa Informatika. All
            rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
