export type ResourceStatusVariant =
  | "cards"
  | "deck"
  | "news"
  | "gallery"
  | "showcase"
  | "detail"
  | "spinner";

export function LoadingSpinner({ label = "Memuat…" }: { label?: string }) {
  return (
    <div aria-live="polite" className="ui-loading-pill" role="status">
      <span aria-hidden="true" className="ui-spinner" />
      <span>{label}</span>
    </div>
  );
}

export function AdminTableSkeleton({
  columns = 5,
  rows = 5,
}: {
  columns?: number;
  rows?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <tr aria-hidden="true" className="ui-skeleton-tr" key={rowIdx}>
          {Array.from({ length: columns }).map((__, colIdx) => (
            <td key={colIdx}>
              <span
                className={`ui-shimmer ${
                  colIdx === 0
                    ? "ui-shimmer--thumb"
                    : colIdx === columns - 1
                      ? "ui-shimmer--short"
                      : "ui-shimmer--line"
                }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function ResourceStatus({
  loading,
  error,
  empty,
  variant = "cards",
}: {
  loading: boolean;
  error: string | null;
  empty: string;
  variant?: ResourceStatusVariant;
}) {
  if (loading) {
    if (variant === "deck") {
      return (
        <div
          aria-busy="true"
          aria-label="Sedang memuat daftar pengurus"
          className="ui-skeleton-deck"
          role="status"
        >
          <div className="ui-skeleton-pills">
            {Array.from({ length: 5 }).map((_, i) => (
              <span className="ui-shimmer ui-shimmer--pill" key={i} />
            ))}
          </div>
          <div className="ui-skeleton-fan">
            <span className="ui-shimmer ui-skeleton-fan-card is-left" />
            <span className="ui-shimmer ui-skeleton-fan-card is-center" />
            <span className="ui-shimmer ui-skeleton-fan-card is-right" />
          </div>
          <div className="ui-skeleton-dots">
            <span className="ui-shimmer ui-shimmer--dot" />
            <span className="ui-shimmer ui-shimmer--dot is-wide" />
            <span className="ui-shimmer ui-shimmer--dot" />
          </div>
        </div>
      );
    }

    if (variant === "news") {
      return (
        <div
          aria-busy="true"
          aria-label="Sedang memuat berita"
          className="ui-skeleton-news"
          role="status"
        >
          <div className="ui-skeleton-news-hero">
            <span className="ui-shimmer ui-skeleton-news-media" />
            <div className="ui-skeleton-news-body">
              <span className="ui-shimmer ui-shimmer--tag" />
              <span className="ui-shimmer ui-shimmer--heading" />
              <span className="ui-shimmer ui-shimmer--heading is-short" />
              <span className="ui-shimmer ui-shimmer--line" />
              <span className="ui-shimmer ui-shimmer--line is-mid" />
              <span className="ui-shimmer ui-shimmer--meta" />
            </div>
          </div>
          <div className="ui-skeleton-news-row">
            {Array.from({ length: 3 }).map((_, i) => (
              <div className="ui-skeleton-news-sub" key={i}>
                <span className="ui-shimmer ui-shimmer--tag" />
                <span className="ui-shimmer ui-shimmer--line" />
                <span className="ui-shimmer ui-shimmer--line is-mid" />
                <span className="ui-shimmer ui-shimmer--meta" />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (variant === "gallery") {
      return (
        <div
          aria-busy="true"
          aria-label="Sedang memuat galeri"
          className="ui-skeleton-gallery"
          role="status"
        >
          {[0, 1].map((row) => (
            <div className="ui-skeleton-gallery-row" key={row}>
              {Array.from({ length: 7 }).map((_, i) => (
                <span className="ui-shimmer ui-skeleton-gallery-tile" key={i} />
              ))}
            </div>
          ))}
        </div>
      );
    }

    if (variant === "showcase") {
      return (
        <div
          aria-busy="true"
          aria-label="Sedang memuat konten"
          className="ui-skeleton-showcase"
          role="status"
        >
          <div className="ui-skeleton-showcase-card">
            <span className="ui-shimmer ui-skeleton-showcase-media" />
            <div className="ui-skeleton-showcase-body">
              <span className="ui-shimmer ui-shimmer--tag" />
              <span className="ui-shimmer ui-shimmer--heading" />
              <span className="ui-shimmer ui-shimmer--line" />
              <span className="ui-shimmer ui-shimmer--line is-mid" />
              <span className="ui-shimmer ui-shimmer--pill" />
            </div>
          </div>
        </div>
      );
    }

    if (variant === "detail") {
      return (
        <div
          aria-busy="true"
          aria-label="Sedang memuat detail"
          className="ui-skeleton-detail"
          role="status"
        >
          <span className="ui-shimmer ui-skeleton-detail-banner" />
          <span className="ui-shimmer ui-shimmer--heading" />
          <span className="ui-shimmer ui-shimmer--line" />
          <span className="ui-shimmer ui-shimmer--line" />
          <span className="ui-shimmer ui-shimmer--line is-mid" />
        </div>
      );
    }

    if (variant === "spinner") {
      return <LoadingSpinner label="Sedang memuat…" />;
    }

    return (
      <div
        aria-busy="true"
        aria-label="Sedang memuat konten"
        className="ui-skeleton-cards"
        role="status"
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="ui-skeleton-card" key={i}>
            <span className="ui-shimmer ui-skeleton-card-media" />
            <div className="ui-skeleton-card-body">
              <span className="ui-shimmer ui-shimmer--line" />
              <span className="ui-shimmer ui-shimmer--line is-mid" />
              <span className="ui-shimmer ui-shimmer--meta" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="resource-status resource-error" role="alert">
        {error}
      </p>
    );
  }
  return <p className="resource-status">{empty}</p>;
}

export function formatDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(date);
}
