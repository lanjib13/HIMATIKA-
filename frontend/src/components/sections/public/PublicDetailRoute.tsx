import { Suspense } from "react";
import PublicDetailRouteClient from "./PublicDetailRouteClient";
import type { PublicCollectionKind } from "@/lib/api/public-content";

export default function PublicDetailRoute({
  kind,
  params,
}: {
  kind: PublicCollectionKind;
  params: Promise<{ id?: string; slug?: string }>;
}) {
  return (
    <Suspense fallback={<div className="public-interior">Memuat detail…</div>}>
      <ResolvedPublicDetail kind={kind} params={params} />
    </Suspense>
  );
}

async function ResolvedPublicDetail({
  kind,
  params,
}: {
  kind: PublicCollectionKind;
  params: Promise<{ id?: string; slug?: string }>;
}) {
  const resolved = await params;
  const param = resolved?.slug ?? resolved?.id ?? "";
  return <PublicDetailRouteClient kind={kind} param={param} />;
}
