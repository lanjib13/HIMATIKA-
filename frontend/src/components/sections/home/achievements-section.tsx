"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { getPrestasi } from "@/lib/api/queries";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";

export default function AchievementsSection() {
  const loadAchievements = useCallback(() => getPrestasi(100), []);
  const achievements = useApiResource(loadAchievements);
  const items = achievements.data?.slice(0, 3) ?? [];
  const hasMore = (achievements.data?.length ?? 0) > 3;

  return (
    <section
      aria-labelledby="achievement-title"
      className="achievement-section"
      id="prestasi"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Prestasi</p>
          <h2 id="achievement-title">Prestasi HIMATIKA</h2>
        </div>
      </div>
      {achievements.data?.length ? (
        <div className="achievement-grid">
          {items.map((achievement) => (
            <Link
              className="achievement-card"
              href={`/prestasi/${achievement.id_prestasi}`}
              key={achievement.id_prestasi}
            >
              {achievement.foto ? (
                <Image
                  alt={achievement.nama_prestasi ?? "Prestasi HIMATIKA"}
                  className="achievement-image"
                  height={300}
                  src={achievement.foto}
                  unoptimized
                  width={640}
                />
              ) : (
                <div className="achievement-image achievement-image-placeholder" />
              )}
              <div className="achievement-body">
                <span>{formatDate(achievement.tanggal) ?? "HIMATIKA"}</span>
                <h3>{achievement.nama_prestasi ?? "Prestasi HIMATIKA"}</h3>
                <p>
                  {[achievement.tingkat, achievement.penyelenggara]
                    .filter(Boolean)
                    .join(" · ") || achievement.deskripsi}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <ResourceStatus
          empty="Belum ada prestasi yang ditambahkan."
          error={achievements.error}
          loading={achievements.loading}
        />
      )}
      {hasMore && (
        <div className="section-all-actions">
          <Link className="section-all-button" href="/prestasi">
            Lihat semua prestasi
          </Link>
        </div>
      )}
    </section>
  );
}
