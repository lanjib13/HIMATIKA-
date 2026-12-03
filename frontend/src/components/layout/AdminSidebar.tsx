"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ComponentType, type SVGProps } from "react";
import {
  ArrowUpRightIcon,
  AwardIcon,
  BuildingIcon,
  CalendarIcon,
  ChevronDownIcon,
  ImageIcon,
  LayersIcon,
  LayoutGridIcon,
  LogOutIcon,
  MenuIcon,
  MessageSquareIcon,
  NetworkIcon,
  NewspaperIcon,
  RocketIcon,
  ShoppingBagIcon,
  SparklesIcon,
  UsersIcon,
  XIcon,
} from "@/components/ui/Icons";
import { ADMIN_NAVIGATION } from "@/lib/nav";
import { getProfil } from "@/lib/api/queries";
import type { components } from "@/lib/api/schema";
import ThemeToggle from "@/components/ui/ThemeToggle";

type NavIconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const NAV_ICON_MAP: Record<string, NavIconComponent> = {
  "/dashboard": LayoutGridIcon,
  "/dashboard/profil": BuildingIcon,
  "/dashboard/anggota": UsersIcon,
  "/dashboard/divisi": LayersIcon,
  "/dashboard/proker": RocketIcon,
  "/dashboard/berita": NewspaperIcon,
  "/dashboard/event": CalendarIcon,
  "/dashboard/galeri": ImageIcon,
  "/dashboard/hero": SparklesIcon,
  "/dashboard/prestasi": AwardIcon,
  "/dashboard/struktur-organisasi": NetworkIcon,
  "/dashboard/aspirasi": MessageSquareIcon,
  "/dashboard/tokraf": ShoppingBagIcon,
};

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  profil: "Profil",
  anggota: "Anggota",
  divisi: "Divisi",
  proker: "Program Kerja",
  berita: "Berita",
  event: "Event",
  galeri: "Galeri",
  hero: "Hero Slide",
  prestasi: "Prestasi",
  "struktur-organisasi": "Struktur Organisasi",
  aspirasi: "Aspirasi",
  tokraf: "TOKRAF",
  produk: "Produk",
  kategori: "Kategori",
  varian: "Varian & Harga",
  pesanan: "Pesanan",
  pengaturan: "Pengaturan",
};

function formatAdminBreadcrumb(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  if (!parts.length) return "Dashboard";
  return parts
    .map((part) => SEGMENT_LABELS[part] ?? part.replace(/-/g, " "))
    .join(" / ");
}

export default function AdminShell({
  adminName,
  adminRole,
  children,
}: {
  adminName: string;
  adminRole: components["schemas"]["Admin"]["role"];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [orgLogo, setOrgLogo] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getProfil()
      .then((profile) => {
        if (active) setOrgLogo(profile.logo ?? "");
      })
      .catch(() => {
        /* biarkan monogram default bila profil belum tersedia */
      });
    return () => {
      active = false;
    };
  }, []);

  const isEkraf = adminRole === "admin_ekraf";
  const baseItems = isEkraf
    ? []
    : ADMIN_NAVIGATION.filter(
        (item) => !item.href.startsWith("/dashboard/tokraf"),
      );
  const tokrafParent = ADMIN_NAVIGATION.find(
    (item) => item.href === "/dashboard/tokraf",
  );
  const tokrafChildren = [
    { href: "/dashboard/tokraf", label: "TOKRAF · Ringkasan" },
    ...ADMIN_NAVIGATION.filter(
      (item) =>
        item.href.startsWith("/dashboard/tokraf") &&
        item.href !== "/dashboard/tokraf",
    ),
  ];
  const [tokrafOpen, setTokrafOpen] = useState(() =>
    pathname.startsWith("/dashboard/tokraf"),
  );

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError(null);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        setLogoutError(payload.message ?? "Logout API gagal.");
        router.replace("/login");
        return;
      }
      router.replace("/login");
    } catch {
      setLogoutError("Tidak dapat menghubungi layanan logout.");
      setLoggingOut(false);
    }
  }

  const TokrafIcon = NAV_ICON_MAP["/dashboard/tokraf"] ?? ShoppingBagIcon;
  const breadcrumbText = formatAdminBreadcrumb(pathname);

  return (
    <div className="admin-layout">
      {/* Header responsif untuk tablet & mobile */}
      <header className="admin-mobile-bar">
        <button
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="admin-mobile-toggle"
          onClick={() => setMobileMenuOpen((open) => !open)}
          type="button"
        >
          {mobileMenuOpen ? (
            <XIcon className="h-5 w-5" />
          ) : (
            <MenuIcon className="h-5 w-5" />
          )}
        </button>
        <div className="admin-mobile-brand">
          <strong>HIMATIKA</strong>
          <span>{breadcrumbText}</span>
        </div>
        <div className="admin-mobile-actions">
          <ThemeToggle />
          <Link className="admin-mobile-weblink" href="/">
            Website
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          className="admin-drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={`admin-sidebar${mobileMenuOpen ? " is-open" : ""}`}>
        <div className="admin-sidebar-top">
          <Link
            className="admin-brand"
            href={isEkraf ? "/dashboard/tokraf" : "/dashboard"}
            onClick={() => setMobileMenuOpen(false)}
          >
            {orgLogo ? (
              <span className="admin-brand-mark admin-brand-mark-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" src={orgLogo} />
              </span>
            ) : (
              <span className="admin-brand-mark">H</span>
            )}
            <span>
              HIMATIKA
              <small>CONTROL ROOM</small>
            </span>
          </Link>

          <button
            aria-label="Tutup menu"
            className="admin-drawer-close"
            onClick={() => setMobileMenuOpen(false)}
            type="button"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav aria-label="Navigasi dashboard" className="admin-navigation">
          {baseItems.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            const Icon = NAV_ICON_MAP[item.href] ?? LayoutGridIcon;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`admin-nav-link${active ? " is-active" : ""}`}
                href={item.href}
                key={item.href}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span aria-hidden="true" className="admin-nav-icon">
                  <Icon className="h-4 w-4" />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}

          {tokrafParent && (
            <div className="admin-nav-group">
              <button
                aria-expanded={tokrafOpen}
                className={`admin-nav-toggle${tokrafOpen ? " is-open" : ""}`}
                onClick={() => setTokrafOpen((open) => !open)}
                type="button"
              >
                <span aria-hidden="true" className="admin-nav-icon">
                  <TokrafIcon className="h-4 w-4" />
                </span>
                <span>{tokrafParent.label}</span>
                <span aria-hidden="true" className="admin-nav-caret">
                  <ChevronDownIcon className="h-3.5 w-3.5" />
                </span>
              </button>

              {tokrafOpen && (
                <div className="admin-nav-sub">
                  {tokrafChildren.map((item) => {
                    const active =
                      item.href === "/dashboard/tokraf"
                        ? pathname === item.href
                        : pathname.startsWith(item.href);
                    return (
                      <Link
                        aria-current={active ? "page" : undefined}
                        className={`admin-nav-sublink${active ? " is-active" : ""}`}
                        href={item.href}
                        key={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {item.label.replace("TOKRAF · ", "")}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="admin-sidebar-utils">
          <Link
            className="admin-sidebar-weblink"
            href="/"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span>Lihat website</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0" />
          </Link>
          <ThemeToggle showLabel />
        </div>

        <div className="admin-sidebar-footer">
          <span className="admin-avatar" aria-hidden="true">
            {adminName.slice(0, 1).toUpperCase()}
          </span>
          <span className="admin-identity">
            <strong>{adminName}</strong>
            <small>
              {adminRole === "admin_ekraf" ? "Admin Ekraf" : "Admin Hima"}
            </small>
          </span>
          <button
            aria-label="Logout"
            className="admin-logout-icon"
            disabled={loggingOut}
            onClick={handleLogout}
            title="Logout"
            type="button"
          >
            <LogOutIcon className="h-4 w-4" />
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <main className="admin-content">
          <p className="admin-page-path">{breadcrumbText}</p>
          {logoutError && (
            <p className="admin-alert" role="alert">
              {logoutError}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
