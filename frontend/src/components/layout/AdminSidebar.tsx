"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ADMIN_NAVIGATION } from "@/lib/nav";
import { getProfil } from "@/lib/api/queries";
import type { components } from "@/lib/api/schema";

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

  useEffect(() => {
    let active = true;
    getProfil()
      .then((profile) => {
        if (active) setOrgLogo(profile.logo ?? "");
      })
      .catch(() => {
        /* keras: tetap tampilkan monogram */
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

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/dashboard">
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

        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav aria-label="Navigasi dashboard" className="admin-navigation">
          {baseItems.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`admin-nav-link${active ? " is-active" : ""}`}
                href={item.href}
                key={item.href}
              >
                <span className="admin-nav-icon">{item.icon}</span>
                {item.label}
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
                <span className="admin-nav-icon">{tokrafParent.icon}</span>
                {tokrafParent.label}
                <span aria-hidden="true" className="admin-nav-caret">
                  ▾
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

        <Link className="admin-sidebar-weblink" href="/">
          Lihat website <span aria-hidden="true">↗</span>
        </Link>

        <div className="admin-sidebar-footer">
          <span className="admin-avatar" aria-hidden="true">
            {adminName.slice(0, 1).toUpperCase()}
          </span>
          <span className="admin-identity">
            <strong>{adminName}</strong>
            <small>{adminRole === "admin_ekraf" ? "Admin Ekraf" : "Admin Hima"}</small>
          </span>
          <button
            aria-label="Logout"
            className="admin-logout-icon"
            disabled={loggingOut}
            onClick={handleLogout}
            title="Logout"
            type="button"
          >
            ↗
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <main className="admin-content">
          <p className="admin-page-path">{pathname}</p>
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
