export function formatWhatsAppNumber(raw?: string): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (!digits) return "6281234567890";
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function getMonogram(nama: string): string {
  const words = nama
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "TK";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

interface ProductMonogramProps {
  nama: string;
  kategori?: string;
  aspectClass?: string;
  sizeClass?: string;
}

export function ProductMonogram({
  nama,
  kategori,
  aspectClass = "aspect-square",
  sizeClass = "text-4xl sm:text-5xl",
}: ProductMonogramProps) {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, #f3e8da 0%, #e4d3be 100%)",
      }}
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-[16px] border border-[#630100]/10 select-none ${aspectClass}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-[#FF6467]/15 blur-xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-[#630100]/10 blur-xl"
      />

      <span
        className={`font-display tracking-wider text-[#630100] drop-shadow-xs ${sizeClass}`}
      >
        {getMonogram(nama)}
      </span>

      {kategori && (
        <span className="mt-2 rounded-full bg-white/75 px-3 py-0.5 text-[10px] font-semibold tracking-wider text-[#630100] uppercase backdrop-blur-xs">
          {kategori}
        </span>
      )}
    </div>
  );
}
