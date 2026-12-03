"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  countAnggota,
  countDivisi,
  countPrestasi,
  countProker,
} from "@/lib/api/queries";
import { useApiResource } from "@/hooks/use-api-resource";
import { useOrganizationProfile } from "./profile-context";

function splitMisi(misi?: string): string[] {
  if (!misi) return [];
  const parts = misi
    .split(/[.\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : [misi];
}

function CountUp({
  value,
  className,
  loading,
}: {
  value: number;
  className?: string;
  loading?: boolean;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let interval: ReturnType<typeof setInterval> | undefined;

    // Reset status & angka setiap nilai berubah (data API baru tiba),
    // sehingga animasi bisa berjalan ulang menuju nilai riil.
    started.current = false;
    setDisplay(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current && value > 0) {
          started.current = true;
          const duration = 1100;
          const start = Date.now();
          interval = setInterval(() => {
            const p = Math.min((Date.now() - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(Math.round(eased * value));
            if (p >= 1) {
              setDisplay(value);
              clearInterval(interval);
            }
          }, 16);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (interval) clearInterval(interval);
    };
  }, [value]);

  return (
    <p ref={ref} className={className}>
      {loading ? "—" : display}
    </p>
  );
}

export default function AboutSection() {
  const profile = useOrganizationProfile();
  const visi = profile.data?.visi;
  const misi = splitMisi(profile.data?.misi ?? undefined);

  const loadDivisi = useCallback(() => countDivisi(), []);
  const loadProker = useCallback(() => countProker(), []);
  const loadAnggota = useCallback(() => countAnggota(), []);
  const loadPrestasi = useCallback(() => countPrestasi(), []);

  const divisiRes = useApiResource(loadDivisi);
  const prokerRes = useApiResource(loadProker);
  const anggotaRes = useApiResource(loadAnggota);
  const prestasiRes = useApiResource(loadPrestasi);

  const statCards = [
    { label: "Divisi", value: divisiRes.data ?? 0, loading: divisiRes.loading },
    { label: "Proker", value: prokerRes.data ?? 0, loading: prokerRes.loading },
    { label: "Anggota", value: anggotaRes.data ?? 0, loading: anggotaRes.loading },
    { label: "Prestasi", value: prestasiRes.data ?? 0, loading: prestasiRes.loading },
  ];

  return (
    <section id="tentang" className="bg-[#FFF7EC] pb-20 pt-14 sm:pt-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Tentang</p>
              <h2 id="tentang-title">Mengenal HIMATIKA</h2>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-neutral-600 sm:text-sm">
            <strong className="font-semibold text-neutral-900">Visi:</strong>{" "}
            {visi ?? "Menjadi himpunan yang unggul, inovatif, dan kolaboratif dalam membangun ekosistem teknologi informasi di lingkungan kampus dan masyarakat."}
          </p>

          <p className="mt-4 text-xs leading-relaxed text-neutral-600 sm:text-sm">
            <strong className="font-semibold text-neutral-900">Misi:</strong>
          </p>

          <ul className="mt-2 space-y-2.5">
            {(misi.length ? misi : [
              "Mengembangkan kompetensi akademik dan non-akademik anggota.",
              "Menyelenggarakan program kerja yang berdampak dan berkelanjutan.",
              "Menjadi jembatan aspirasi mahasiswa kepada program studi dan fakultas.",
            ]).map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-neutral-600 sm:text-sm"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#630100]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid max-w-md grid-cols-4 gap-2 lg:col-span-6">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="glass-card p-3 text-center transition-transform duration-300 hover:-translate-y-1"
            >
              <CountUp
                className="font-display text-4xl font-normal leading-none text-[#630100]"
                loading={card.loading}
                value={card.value}
              />
              <p className="mt-2 text-[10px] font-medium leading-tight text-neutral-500">
                {card.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
