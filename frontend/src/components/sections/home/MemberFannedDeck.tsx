"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/Icons";

export interface FannedMember {
  id_anggota: number;
  nama: string;
  role: string;
  foto?: string | null;
}

interface MemberFannedDeckProps {
  members: FannedMember[];
  divisiLabel?: string;
}

const MEMBER_QUOTES: string[] = [
  "Kode yang baik dibangun dari rasa ingin tahu, bukan sekadar hafalan.",
  "Teknologi terbaik selalu lahir dari kolaborasi dan kepedulian pada sesama.",
  "Belajar pelan tidak apa-apa, yang penting tidak berhenti melangkah.",
  "Setiap baris kode hari ini adalah fondasi karya besar di masa depan.",
  "Jangan takut error — dari bug kecil kita belajar berpikir lebih tajam.",
  "Tumbuh bersama komunitas jauh lebih kuat daripada berjalan sendirian.",
  "Inovasi dimulai saat kita berani bertanya: bagaimana kalau bisa lebih baik?",
  "Konsistensi kecil setiap hari mengalahkan semangat besar yang hanya sesaat.",
  "Berkarya di dunia digital dengan ilmu, adab, dan manfaat yang nyata.",
  "Masalah kompleks selalu bisa dipecah jadi langkah-langkah sederhana.",
  "Organisasi adalah ruang latihan terbaik untuk menempa karakter dan empati.",
  "Jadilah mahasiswa yang tidak hanya paham teori, tapi juga hadir memberi solusi.",
  "Kreativitas tanpa eksekusi hanyalah ide; mari wujudkan bersama.",
  "Setiap proyek yang selesai selalu membawa versi diri kita yang lebih matang.",
  "Ilmu akan terasa hidup ketika dibagikan dan dipakai untuk memudahkan orang lain.",
  "Fokus pada proses, nikmati tantangannya, dan rayakan setiap progres kecil.",
  "Bukan soal siapa paling cepat, tapi siapa yang paling tekun menuntaskan.",
  "Dari ruang kampus sederhana, kita bisa membangun dampak seluas dunia.",
  "Tetap rendah hati saat berhasil, tetap penasaran saat menemukan hal baru.",
  "Satu ide sederhana bisa jadi perubahan besar jika dikerjakan dengan hati.",
  "Sinergi tim mengubah keterbatasan individu menjadi kekuatan bersama.",
  "Masa depan tidak ditunggu — ia dirancang, diuji, dan dibangun hari ini.",
  "Di balik sistem yang rapi selalu ada kebiasaan berpikir yang jernih.",
  "Terus berkarya, terus bertumbuh, dan jaga semangat kekeluargaan HIMATIKA.",
];

function getInitial(nama: string): string {
  const clean = nama.trim();
  return clean ? clean[0].toUpperCase() : "?";
}

function getMemberQuote(member: FannedMember): string {
  let hash = member.id_anggota * 31;
  for (let i = 0; i < member.nama.length; i += 1) {
    hash = (hash * 17 + member.nama.charCodeAt(i)) >>> 0;
  }
  return MEMBER_QUOTES[hash % MEMBER_QUOTES.length];
}

export function MemberFannedDeck({ members, divisiLabel }: MemberFannedDeckProps) {
  // Selalu mulai dari kartu tengah (index 0) setiap kali daftar anggota berubah.
  const [activeIndex, setActiveIndex] = useState(0);
  const [flippedId, setFlippedId] = useState<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setFlippedId(null);
  }, [members]);

  if (members.length === 0) return null;

  const total = members.length;

  // Amankan index saat daftar anggota berubah (mis. ganti tab divisi):
  // render pertama masih membawa activeIndex lama yang bisa melebihi total.
  const index = activeIndex >= total ? 0 : activeIndex;

  const handlePrev = () => {
    setFlippedId(null);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setFlippedId(null);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleSelectDot = (idx: number) => {
    setFlippedId(null);
    setActiveIndex(idx);
  };

  // Hitung posisi relatif (-2, -1, 0, +1, +2) secara melingkar.
  const getRelativeOffset = (memberIndex: number) => {
    let diff = memberIndex - index;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  // Konfigurasi transformasi tiap slot agar kipas simetris & animasi 60fps GPU-accelerated.
  const getSlotStyle = (offset: number): CSSProperties => {
    const abs = Math.abs(offset);

    if (offset === 0) {
      return {
        transform: "translate3d(0%, 0px, 0px) rotateZ(0deg) scale3d(1, 1, 1)",
        zIndex: 30,
        opacity: 1,
        filter: "brightness(1)",
      };
    }

    if (abs === 1) {
      const dir = offset > 0 ? 1 : -1;
      return {
        transform: `translate3d(${dir * 46}%, 10px, 0px) rotateZ(${dir * 7}deg) scale3d(0.9, 0.9, 1)`,
        zIndex: 20,
        opacity: 0.94,
        filter: "brightness(0.94)",
      };
    }

    if (abs === 2) {
      const dir = offset > 0 ? 1 : -1;
      return {
        transform: `translate3d(${dir * 84}%, 24px, 0px) rotateZ(${dir * 13}deg) scale3d(0.8, 0.8, 1)`,
        zIndex: 10,
        opacity: 0.8,
        filter: "brightness(0.86)",
      };
    }

    // Kartu ke-6 dst: diparkir di belakang kartu tengah agar muncul mulus tanpa terbang melintasi layar.
    return {
      transform: "translate3d(0%, 28px, 0px) rotateZ(0deg) scale3d(0.72, 0.72, 1)",
      zIndex: 0,
      opacity: 0,
      filter: "brightness(0.8)",
      pointerEvents: "none",
    };
  };

  const activeMember = members[index];

  return (
    <div className="fan-deck" key={divisiLabel ?? "deck"}>
      {/* Stage Fanned Deck */}
      <div className="fan-deck-stage">
        {members.map((member, idx) => {
          const offset = getRelativeOffset(idx);
          const isCenter = offset === 0;
          const isVisibleSide = Math.abs(offset) === 1 || Math.abs(offset) === 2;
          const isFlipped = isCenter && flippedId === member.id_anggota;

          return (
            <button
              key={member.id_anggota}
              type="button"
              onClick={() => {
                if (isCenter) {
                  setFlippedId((prev) =>
                    prev === member.id_anggota ? null : member.id_anggota,
                  );
                } else {
                  setFlippedId(null);
                  setActiveIndex(idx);
                }
              }}
              aria-label={
                isCenter
                  ? `${member.nama} - ${member.role}. ${
                      isFlipped
                        ? "Ketuk untuk kembali ke foto"
                        : "Ketuk untuk membalik kartu"
                    }`
                  : `Pilih ${member.nama} - ${member.role}`
              }
              aria-pressed={isCenter ? isFlipped : undefined}
              style={{
                ...getSlotStyle(offset),
                transition:
                  "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms cubic-bezier(0.22, 1, 0.36, 1), filter 420ms ease",
              }}
              className={`fan-card ${
                isCenter ? "is-center" : isVisibleSide ? "is-side" : "is-hidden"
              }${isFlipped ? " is-flipped" : ""}`}
            >
              <span className="fan-card-inner">
                {/* Sisi Depan: Foto & Identitas */}
                <span className="fan-card-face fan-card-front">
                  <span className="fan-card-photo">
                    {member.foto ? (
                      <Image
                        alt={member.nama}
                        className="fan-card-img"
                        fill
                        src={member.foto}
                        unoptimized
                      />
                    ) : (
                      <span className="fan-card-monogram">
                        {getInitial(member.nama)}
                      </span>
                    )}

                    {isCenter && divisiLabel && (
                      <span className="fan-card-badge">{divisiLabel}</span>
                    )}

                    {isCenter && (
                      <span
                        aria-hidden="true"
                        className="fan-card-flip-cue"
                        title="Ketuk untuk balik"
                      >
                        <svg
                          fill="none"
                          height="13"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          width="13"
                        >
                          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                          <path d="M3 3v5h5" />
                          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                          <path d="M16 16h5v5" />
                        </svg>
                      </span>
                    )}
                  </span>

                  <span className="fan-card-overlay">
                    <span className="fan-card-name">{member.nama}</span>
                    <span className="fan-card-role">{member.role}</span>
                  </span>
                </span>

                {/* Sisi Belakang: Kutipan & Info Anggota */}
                <span className="fan-card-face fan-card-back">
                  <span className="fan-card-back-top">
                    <span className="fan-card-back-pill">
                      {divisiLabel ?? "HIMATIKA"}
                    </span>
                    <span className="fan-card-back-period">2026/2027</span>
                  </span>

                  <span className="fan-card-back-body">
                    <svg
                      aria-hidden="true"
                      className="fan-card-quote-mark"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M9.983 3v7.391c0 5.704-3.731 9.57-8.983 10.609l-.995-2.151c2.432-.917 3.995-3.638 3.995-5.849h-4v-10h9.983zm14.017 0v7.391c0 5.704-3.748 9.571-9 10.609l-.996-2.151c2.433-.917 3.996-3.638 3.996-5.849h-3.983v-10h9.983z" />
                    </svg>
                    <span className="fan-card-quote">
                      &ldquo;{getMemberQuote(member)}&rdquo;
                    </span>
                  </span>

                  <span className="fan-card-back-foot">
                    <span className="fan-card-back-name">{member.nama}</span>
                    <span className="fan-card-back-role">{member.role}</span>
                    <span className="fan-card-back-hint">Ketuk untuk kembali</span>
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Kontrol Navigasi & Indikator Posisi */}
      {total > 1 && (
        <div className="fan-deck-controls">
          <div className="fan-deck-nav">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Pengurus sebelumnya"
              className="fan-deck-arrow"
            >
              <ArrowLeftIcon className="h-4 w-4" />
            </button>

            <div className="fan-deck-dots">
              {members.map((member, idx) => (
                <button
                  key={member.id_anggota}
                  type="button"
                  onClick={() => handleSelectDot(idx)}
                  aria-label={`Pilih ${member.nama}`}
                  className={`fan-deck-dot ${
                    idx === index ? "is-active" : ""
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Pengurus berikutnya"
              className="fan-deck-arrow"
            >
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>

          <p className="fan-deck-counter">
            {index + 1} / {total} &mdash;{" "}
            <span>{activeMember.role}</span>
            <span className="fan-deck-hint"> · Ketuk kartu untuk membalik</span>
          </p>
        </div>
      )}
    </div>
  );
}
