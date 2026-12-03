"use client";

import Image from "next/image";
import { useCallback } from "react";
import {
  getPublicDetail,
  type PublicCollectionKind,
} from "@/lib/api/public-content";
import { formatDate, ResourceStatus } from "@/components/ui/ResourceStatus";
import { useApiResource } from "@/hooks/use-api-resource";
import Breadcrumb from "@/components/layout/Breadcrumb";

export default function PublicDetailPage({
  kind,
  id,
}: {
  kind: PublicCollectionKind;
  id: number;
}) {
  const loadDetail = useCallback(() => getPublicDetail(kind, id), [id, kind]);
  const detail = useApiResource(loadDetail);

  if (!detail.data) {
    return (
      <main className="public-interior public-detail-page">
        <Breadcrumb />
        <ResourceStatus
          empty="Konten tidak tersedia."
          error={detail.error}
          loading={detail.loading}
        />
      </main>
    );
  }

  return (
    <main className="public-interior public-detail-page">
      <Breadcrumb current={detail.data.title} />
      <article className="public-detail">
        <header className="public-detail-heading">
          <span className="content-tag">{detail.data.category}</span>
          {detail.data.date && (
            <time>{formatDate(detail.data.date)}</time>
          )}
          <h1>{detail.data.title}</h1>
        </header>
        {detail.data.image ? (
          <Image
            alt={detail.data.title}
            className="public-detail-image"
            height={720}
            src={detail.data.image}
            unoptimized
            width={1200}
          />
        ) : (
          <div className="public-detail-placeholder">
            <span aria-hidden="true">
              {detail.data.title.slice(0, 2).toUpperCase()}
            </span>
          </div>
        )}
        {detail.data.facts.length > 0 && (
          <dl className="public-detail-facts">
            {detail.data.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {detail.data.description && (
          <div
            className="public-detail-body"
            dangerouslySetInnerHTML={{ __html: detail.data.description }}
          />
        )}
      </article>
    </main>
  );
}
