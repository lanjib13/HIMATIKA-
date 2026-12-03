"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import PublicDetailPage from "./PublicDetailPage";
import {
  getPublicCollection,
  type PublicCollectionKind,
} from "@/lib/api/public-content";

const SLUG_KINDS = new Set<PublicCollectionKind>(["event", "berita"]);

export default function PublicDetailRouteClient({
  kind,
  param,
}: {
  kind: PublicCollectionKind;
  param: string;
}) {
  const [numericId, setNumericId] = useState<number | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "missing">(
    "loading",
  );

  useEffect(() => {
    let cancelled = false;

    async function resolve() {
      if (!SLUG_KINDS.has(kind)) {
        const n = Number(param);
        if (Number.isSafeInteger(n) && n > 0) {
          setNumericId(n);
          setStatus("ok");
        } else {
          setStatus("missing");
        }
        return;
      }

      try {
        const items = await getPublicCollection(kind);
        const hit = items.find((item) => item.slug === param);
        if (cancelled) return;
        if (hit) {
          setNumericId(hit.id);
          setStatus("ok");
        } else {
          setStatus("missing");
        }
      } catch {
        if (!cancelled) setStatus("missing");
      }
    }

    void resolve();
    return () => {
      cancelled = true;
    };
  }, [kind, param]);

  if (status === "missing") return notFound();

  if (status !== "ok" || numericId == null) {
    return <div className="public-interior">Memuat detail…</div>;
  }

  return <PublicDetailPage kind={kind} id={numericId} />;
}
