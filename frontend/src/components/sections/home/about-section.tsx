"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  countAnggota,
  countDivisi,
  countPrestasi,
  countProker,
} from "@/lib/api/queries";
import {
  AwardIcon,
  GraduationCapIcon,
  LayersIcon,
  RocketIcon,
} from "@/components/ui/Icons";
import { useApiResource } from "@/hooks/use-api-resource";
import { useSectionParallax } from "@/hooks/use-parallax";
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
  const statsParallaxRef = useSectionParallax<HTMLDivElement>(26);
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
    {
      label: "Divisi",
      value: divisiRes.data ?? 0,
      loading: divisiRes.loading,
      Icon: LayersIcon,
    },
    {
      label: "Proker",
      value: prokerRes.data ?? 0,
      loading: prokerRes.loading,
      Icon: RocketIcon,
    },
    {
      label: "Anggota",
      value: anggotaRes.data ?? 0,
      loading: anggotaRes.loading,
      Icon: GraduationCapIcon,
    },
    {
      label: "Prestasi",
      value: prestasiRes.data ?? 0,
      loading: prestasiRes.loading,
      Icon: AwardIcon,
    },
  ];

  return (
    <section id="tentang" className="bg-[#FFF7EC] pb-20 pt-14 sm:pt-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="section-heading">
            <div>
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

        <div
          className="parallax-layer grid w-full grid-cols-2 gap-4 sm:gap-5 lg:col-span-6 lg:max-w-[540px] lg:justify-self-end"
          ref={statsParallaxRef}
        >
          {statCards.map(({ label, value, loading, Icon }) => (
            <div
              key={label}
              className="glass-card flex flex-col items-start p-6 text-left transition-transform duration-300 hover:-translate-y-1 sm:p-7"
            >
              <span
                aria-hidden="true"
                className="mb-4 flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#630100] text-white shadow-sm"
              >
                <Icon className="h-5 w-5" />
              </span>
              <CountUp
                className="font-display text-4xl font-normal leading-none tracking-tight text-[#630100] sm:text-[44px]"
                loading={loading}
                value={value}
              />
              <p className="mt-2 text-xs font-medium leading-tight text-neutral-500 sm:text-[13px]">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
