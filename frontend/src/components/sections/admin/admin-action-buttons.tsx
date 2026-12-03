export function EditAction({ onClick }: { onClick: () => void }) {
  return (
    <button
      aria-label="Edit"
      className="admin-icon-button"
      onClick={onClick}
      title="Edit"
      type="button"
    >
      <svg
        aria-hidden="true"
        fill="none"
        height="15"
        viewBox="0 0 24 24"
        width="15"
      >
        <path
          d="M16.474 5.408l2.118 2.118-9.6 9.6-2.83.315.314-2.83 9.598-9.598z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
        <path
          d="M14.7 7.18l2.12 2.12"
          stroke="currentColor"
          strokeWidth="1.7"
        />
      </svg>
    </button>
  );
}

export function DeleteAction({ onClick }: { onClick: () => void }) {
  return (
    <button
      aria-label="Hapus"
      className="admin-icon-button is-danger"
      onClick={onClick}
      title="Hapus"
      type="button"
    >
      <svg
        aria-hidden="true"
        fill="none"
        height="15"
        viewBox="0 0 24 24"
        width="15"
      >
        <path
          d="M5 7h14M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m3 0l-.6 12a2 2 0 01-2 1.9H8.6a2 2 0 01-2-1.9L6 7"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
        <path
          d="M10 11v6M14 11v6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.7"
        />
      </svg>
    </button>
  );
}

export function DetailAction({ onClick }: { onClick: () => void }) {
  return (
    <button
      aria-label="Detail"
      className="admin-icon-button"
      onClick={onClick}
      title="Detail"
      type="button"
    >
      <svg
        aria-hidden="true"
        fill="none"
        height="15"
        viewBox="0 0 24 24"
        width="15"
      >
        <path
          d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
        <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    </button>
  );
}

export function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="admin-search-icon"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="m21 21-4.3-4.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
