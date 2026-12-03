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

function getInitial(nama: string): string {
  const clean = nama.trim();
  return clean ? clean[0].toUpperCase() : "?";
}

export function MemberFannedDeck({ members, divisiLabel }: MemberFannedDeckProps) {
  // Selalu mulai dari kartu tengah (index 0) setiap kali daftar anggota berubah.
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [members]);

  if (members.length === 0) return null;

  const total = members.length;

  // Amankan index saat daftar anggota berubah (mis. ganti tab divisi):
  // render pertama masih membawa activeIndex lama yang bisa melebihi total.
  const index = activeIndex >= total ? 0 : activeIndex;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  // Hitung posisi relatif (-2, -1, 0, +1, +2) secara melingkar.
  const getRelativeOffset = (memberIndex: number) => {
    let diff = memberIndex - index;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  // Konfigurasi transformasi tiap slot agar kipas simetris & animasi smooth.
  const getSlotStyle = (offset: number): CSSProperties => {
    const abs = Math.abs(offset);

    if (offset === 0) {
      return {
        transform: "translateX(0%) translateY(0px) rotate(0deg) scale(1)",
        zIndex: 30,
        opacity: 1,
      };
    }

    if (abs === 1) {
      const dir = offset > 0 ? 1 : -1;
      return {
        transform: `translateX(${dir * 46}%) translateY(10px) rotate(${dir * 7}deg) scale(0.9)`,
        zIndex: 20,
        opacity: 0.94,
      };
    }

    if (abs === 2) {
      const dir = offset > 0 ? 1 : -1;
      return {
        transform: `translateX(${dir * 84}%) translateY(24px) rotate(${dir * 13}deg) scale(0.8)`,
        zIndex: 10,
        opacity: 0.82,
      };
    }

    // Kartu ke-6 dst: diparkir di belakang kartu tengah agar muncul mulus tanpa terbang melintasi layar.
    return {
      transform: "translateX(0%) translateY(28px) rotate(0deg) scale(0.72)",
      zIndex: 0,
      opacity: 0,
      pointerEvents: "none",
    };
  };

  const activeMember = members[index];

  return (
    <div className="fan-deck">
      {/* Stage Fanned Deck */}
      <div className="fan-deck-stage">
        {members.map((member, idx) => {
          const offset = getRelativeOffset(idx);
          const isCenter = offset === 0;
          const isVisibleSide = Math.abs(offset) === 1 || Math.abs(offset) === 2;

          return (
            <button
              key={member.id_anggota}
              type="button"
              onClick={() => !isCenter && setActiveIndex(idx)}
              aria-label={`${member.nama} - ${member.role}`}
              style={{
                ...getSlotStyle(offset),
                transition:
                  "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, box-shadow 420ms ease",
              }}
              className={`fan-card ${
                isCenter ? "is-center" : isVisibleSide ? "is-side" : "is-hidden"
              }`}
            >
              {/* Foto full-bleed / Monogram */}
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
                  <span className="fan-card-monogram">{getInitial(member.nama)}</span>
                )}

                {isCenter && divisiLabel && (
                  <span className="fan-card-badge">{divisiLabel}</span>
                )}
              </span>

              {/* Nama & Jabatan (muncul saat hover) */}
              <span className="fan-card-overlay">
                <span className="fan-card-name">{member.nama}</span>
                <span className="fan-card-role">{member.role}</span>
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
                  onClick={() => setActiveIndex(idx)}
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
          </p>
        </div>
      )}
    </div>
  );
}
