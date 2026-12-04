"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useOrganizationProfile } from "@/components/sections/home/profile-context";
import { useTokrafStore } from "@/components/sections/tokraf/demo-store";
import { formatWhatsAppNumber } from "@/components/sections/tokraf/tokraf-subnav";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { ArrowUpRightIcon, MenuIcon, XIcon } from "@/components/ui/Icons";

const MAIN_NAV = [
  { href: "/tentang", label: "About" },
  { href: "/divisi", label: "Divisi" },
  { href: "/event", label: "Event" },
  { href: "/prestasi", label: "Prestasi" },
  { href: "/berita", label: "Berita" },
  { href: "/galeri", label: "Galeri" },
  { href: "/tokraf", label: "TOKRAF" },
];

const TOKRAF_NAV = [
  { href: "/tokraf", label: "Beranda" },
  { href: "/tokraf/katalog", label: "Katalog" },
  { href: "/tokraf/kalkulator", label: "Kalkulator" },
  { href: "/tokraf/cara-pesan", label: "Cara Pesan" },
  { href: "/tokraf/tentang", label: "Tentang" },
  { href: "/tokraf/kontak", label: "Kontak" },
];

/**
 * `SiteHeader` membaca store TOKRAF (nomor WA admin) DI LUAR boundary
 * `<Suspense>`. Strict `usePathname` (yang diwajibkan berada dalam
 * `<Suspense>` untuk route dinamis) dipindah ke `NavContent` di bawahnya.
 * `waHref` diteruskan sebagai prop sehingga nilai store selalu terkini.
 */
export default function SiteHeader() {
  const { data } = useOrganizationProfile();
  const { profile: tokrafProfile } = useTokrafStore();
  const organizationName = data?.nama_organisasi ?? "HIMATIKA";

  const waHref = `https://wa.me/${formatWhatsAppNumber(tokrafProfile.whatsapp_number)}?text=${encodeURIComponent(
    `Halo Admin ${tokrafProfile.nama_toko || "TOKRAF HIMATIKA"}, saya ingin bertanya / memesan merchandise TOKRAF.`
  )}`;

  return (
    <Suspense fallback={null}>
      <NavContent
        logo={data?.logo ?? ""}
        organizationName={organizationName}
        waHref={waHref}
      />
    </Suspense>
  );
}

function NavContent({
  logo,
  organizationName,
  waHref,
}: {
  logo: string;
  organizationName: string;
  waHref: string;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const onHero = pathname === "/";
  const onTokraf = pathname.startsWith("/tokraf");
  const navItems = onTokraf ? TOKRAF_NAV : MAIN_NAV;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const headerClass = [
    "site-header",
    onHero ? "site-header-hero" : "",
    onHero && !scrolled && !mobileOpen ? "is-top" : "is-glass",
  ]
    .filter(Boolean)
    .join(" ");

  const innerClass = onTokraf
    ? "site-header-inner tokraf-centering"
    : "site-header-inner";

  function isTokrafActive(href: string) {
    return href === "/tokraf"
      ? pathname === "/tokraf"
      : pathname.startsWith(href);
  }

  function isMainActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const brand = (
    <Link
      aria-label={`${organizationName}, beranda`}
      className="brand"
      href="/"
      onClick={() => setMobileOpen(false)}
    >
      {logo ? (
        <span className="brand-mark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={logo} />
        </span>
      ) : (
        <span aria-hidden="true" className="brand-mark">
          H
        </span>
      )}
      <span className="brand-name">
        {organizationName}
        <span>Himpunan Mahasiswa Informatika</span>
      </span>
    </Link>
  );

  return (
    <header className={headerClass}>
      <div className={innerClass}>
        {onTokraf ? (
          <>
            <div className="tokraf-brand-group">
              {brand}
              <span className="tokraf-sitelabel">TOKRAF</span>
            </div>

            <nav aria-label="Navigasi TOKRAF" className="main-nav">
              {TOKRAF_NAV.map((link) => (
                <Link
                  aria-current={isTokrafActive(link.href) ? "page" : undefined}
                  className={
                    isTokrafActive(link.href) ? "is-active" : undefined
                  }
                  href={link.href}
                  key={link.href}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="header-actions-group">
              <ThemeToggle />
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="tokraf-wa-cta"
                aria-label="Chat Admin TOKRAF via WhatsApp"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                <span>Chat Admin</span>
              </a>
              <button
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
                className="mobile-menu-trigger"
                onClick={() => setMobileOpen((open) => !open)}
                type="button"
              >
                {mobileOpen ? (
                  <XIcon className="h-5 w-5" />
                ) : (
                  <MenuIcon className="h-5 w-5" />
                )}
              </button>
            </div>
          </>
        ) : (
          <>
            {brand}

            <nav aria-label="Navigasi utama" className="main-nav">
              {MAIN_NAV.map((link) => (
                <Link
                  aria-current={isMainActive(link.href) ? "page" : undefined}
                  className={isMainActive(link.href) ? "is-active" : undefined}
                  href={link.href}
                  key={link.href}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="header-actions-group">
              <ThemeToggle />
              <Link className="header-cta" href="/aspirasi">
                Sampaikan aspirasi
              </Link>
              <button
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
                className="mobile-menu-trigger"
                onClick={() => setMobileOpen((open) => !open)}
                type="button"
              >
                {mobileOpen ? (
                  <XIcon className="h-5 w-5" />
                ) : (
                  <MenuIcon className="h-5 w-5" />
                )}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Menu Mobile Drawer */}
      {mobileOpen && (
        <nav aria-label="Menu mobile" className="mobile-nav-panel">
          <div className="mobile-nav-links">
            {navItems.map((link) => {
              const active = onTokraf
                ? isTokrafActive(link.href)
                : isMainActive(link.href);
              return (
                <Link
                  className={active ? "is-active" : undefined}
                  href={link.href}
                  key={link.href}
                  onClick={() => setMobileOpen(false)}
                >
                  <span>{link.label}</span>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
                </Link>
              );
            })}
          </div>

          <div className="mobile-nav-cta-row">
            {onTokraf ? (
              <a
                className="mobile-nav-cta"
                href={waHref}
                onClick={() => setMobileOpen(false)}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span>Chat Admin TOKRAF</span>
                <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
              </a>
            ) : (
              <Link
                className="mobile-nav-cta"
                href="/aspirasi"
                onClick={() => setMobileOpen(false)}
              >
                <span>Sampaikan Aspirasi</span>
                <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
