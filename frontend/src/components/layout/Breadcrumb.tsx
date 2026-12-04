"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const LABELS: Record<string, string> = {
  profil: "Tentang",
  divisi: "Divisi",
  proker: "Program kerja",
  berita: "Berita",
  event: "Event",
  galeri: "Galeri",
  prestasi: "Prestasi",
  aspirasi: "Aspirasi",
  tokraf: "TOKRAF",
  katalog: "Katalog",
  kalkulator: "Kalkulator Nota",
  "cara-pesan": "Cara Pesan",
  tentang: "Tentang",
  kontak: "Kontak",
  produk: "Produk",
};

type Crumb = { label: string; href?: string };

function BreadcrumbInner({ current }: { current?: string }) {
  const pathname = usePathname();

  if (pathname === "/") return null;

  const parts = pathname.split("/").filter(Boolean);
  const crumbs: Crumb[] = [{ label: "Home", href: "/" }];

  let acc = "";
  for (let i = 0; i < parts.length; i++) {
    acc += "/" + parts[i];
    const label = LABELS[parts[i]];
    if (!label) continue;
    const isLast = i === parts.length - 1;
    const display = isLast ? current || label : label;
    crumbs.push(isLast ? { label: display } : { label: display, href: acc });
  }

  const lastPart = parts[parts.length - 1];
  if (lastPart && !LABELS[lastPart] && current) {
    crumbs.push({ label: current });
  }

  return (
    <nav aria-label="Breadcrumb" className="breadcrumb">
      {crumbs.map((crumb, idx) => (
        <span className="breadcrumb-item" key={idx}>
          {idx > 0 && (
            <span aria-hidden="true" className="breadcrumb-sep">
              /
            </span>
          )}
          {crumb.href ? (
            <Link href={crumb.href}>{crumb.label}</Link>
          ) : (
            <span aria-current="page">{crumb.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export default function Breadcrumb({ current }: { current?: string }) {
  return (
    <Suspense fallback={null}>
      <BreadcrumbInner current={current} />
    </Suspense>
  );
}
