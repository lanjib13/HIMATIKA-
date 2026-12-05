"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { getDivisi, getProker, getStruktur } from "@/lib/api/queries";
import type { components } from "@/lib/api/schema";
import { ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { MemberFannedDeck } from "./MemberFannedDeck";

type Divisi = components["schemas"]["Divisi"];
type Proker = components["schemas"]["Proker"];

const PERIODE = "2026/2027";
const BPH_TAB = "bph";

type Member = {
  id_anggota: number;
  nama: string;
  foto?: string | null;
  role: string;
};

/**
 * Pemetaan nama departemen (dari jabatan struktur) ke divisi via kata kunci.
 * Divisi dicocokkan lewat nama_divisi, sehingga tidak bergantung pada id tetap.
 */
const DEPARTEMEN_MATCHERS: { re: RegExp; slugKey: string }[] = [
  { re: /sumber daya manusia/i, slugKey: "psdm" },
  { re: /media/i, slugKey: "media" },
  { re: /masyarakat/i, slugKey: "humas" },
  { re: /ekonomi/i, slugKey: "ekonomi" },
  { re: /riset/i, slugKey: "riset" },
];

function divisiMatchesSlugKey(divisi: Divisi, slugKey: string): boolean {
  const n = (divisi.nama_divisi ?? "").toLowerCase();
  if (slugKey === "psdm") return n.includes("psdm") || n.includes("sumber daya");
  return n.includes(slugKey);
}

function divisiIdForJabatan(
  jabatan: string,
  divisiList: Divisi[],
): number | null {
  const dept = jabatan.split(" · ")[0].trim().toLowerCase();
  for (const { re, slugKey } of DEPARTEMEN_MATCHERS) {
    if (re.test(dept)) {
      const divisi = divisiList.find((d) => divisiMatchesSlugKey(d, slugKey));
      return divisi?.id_divisi ?? null;
    }
  }
  return null;
}

export default function TeamSection() {
  const loadDivisi = useCallback(() => getDivisi(20), []);
  const loadProker = useCallback(() => getProker(100), []);
  const loadStruktur = useCallback(() => getStruktur(PERIODE), []);

  const divisi = useApiResource(loadDivisi);
  const proker = useApiResource(loadProker);
  const struktur = useApiResource(loadStruktur);

  const divisiList: Divisi[] = useMemo(() => divisi.data ?? [], [divisi.data]);

  const tabs = useMemo(
    () => [
      { key: BPH_TAB, label: "BPH" },
      ...divisiList
        .filter((d) => (d.nama_divisi ?? "").toLowerCase() !== "bph")
        .map((d) => ({
          key: String(d.id_divisi),
          label: d.nama_divisi ?? "Divisi",
        })),
    ],
    [divisiList],
  );

  const [active, setActive] = useState<string>(BPH_TAB);
  const isBph = active === BPH_TAB;

  // BPH: jabatan tanpa " · " (Ketua/Bendahara/…).
  const bphMembers: Member[] = useMemo(() => {
    return (struktur.data ?? [])
      .filter((item) => {
        const jabatan = item.jabatan ?? "";
        return !jabatan.includes(" · ");
      })
      .map((item) => ({
        id_anggota: item.id_anggota ?? 0,
        nama: item.anggota?.nama ?? "Anggota HIMATIKA",
        foto: item.anggota?.foto ?? null,
        role: item.jabatan ?? "Pengurus",
      }));
  }, [struktur.data]);

  // Anggota divisi: dari struktur, dicocokkan lewat jabatan "Departemen X · role".
  const divisiMembers: Member[] = useMemo(() => {
    const targetId = Number(active);
    if (Number.isNaN(targetId)) return [];

    return (struktur.data ?? [])
      .filter(
        (item) =>
          divisiIdForJabatan(item.jabatan ?? "", divisiList) === targetId,
      )
      .map((item) => ({
        id_anggota: item.id_anggota ?? 0,
        nama: item.anggota?.nama ?? "Anggota HIMATIKA",
        foto: item.anggota?.foto ?? null,
        role: item.jabatan?.split(" · ")[1] ?? "Anggota",
      }));
  }, [struktur.data, active, divisiList]);

  const visibleMembers = isBph ? bphMembers : divisiMembers;

  const visiblePrograms: Proker[] = useMemo(() => {
    if (isBph) return [];
    const list: Proker[] = proker.data ?? [];
    return list.filter((program) => String(program.id_divisi) === active);
  }, [proker.data, active, isBph]);

  const activeLabel = tabs.find((t) => t.key === active)?.label ?? "Divisi";
  const loading = divisi.loading || proker.loading || struktur.loading;
  const error = divisi.error ?? proker.error ?? struktur.error;

  return (
    <section
      aria-labelledby="team-title"
      className="team-section"
      id="divisi"
    >
      <div className="section-heading is-centered">
        <div>
          <h2 id="team-title">Divisi HIMATIKA</h2>
        </div>
      </div>

      {loading || error ? (
        <ResourceStatus
          empty="Belum ada data yang tersedia."
          error={error}
          loading={loading}
          variant="deck"
        />
      ) : (
        <>
          <div
            aria-label="Filter divisi"
            className="members-filter"
            role="tablist"
          >
            {tabs.map((tab) => (
              <button
                aria-selected={active === tab.key}
                className={
                  active === tab.key
                    ? "members-filter-pill is-active"
                    : "members-filter-pill"
                }
                key={tab.key}
                onClick={() => setActive(tab.key)}
                role="tab"
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Bagian anggota (anchor #anggota) */}
          <div id="anggota">
            {visibleMembers.length ? (
              <MemberFannedDeck
                divisiLabel={activeLabel}
                members={visibleMembers}
              />
            ) : (
              <p className="team-empty">
                Belum ada anggota terdaftar pada grup ini.
              </p>
            )}
          </div>

          {/* Bagian program kerja khusus tab divisi masing-masing */}
          {!isBph && (
            <div className="team-program-block" id="program-kerja">
              {visiblePrograms.length ? (
                <div className="team-program-list">
                  {visiblePrograms.map((program) => (
                    <Link
                      className="team-program-button"
                      href={`/proker/${program.id_proker}`}
                      key={program.id_proker}
                    >
                      <span>{program.nama_proker}</span>
                      <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="team-empty">
                  Belum ada program kerja pada divisi ini.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
