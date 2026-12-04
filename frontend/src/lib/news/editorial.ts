import type { Berita } from "@/lib/api/queries";

export const NEWS_TOPICS = [
  "Semua Topik",
  "Inovasi & Kemajuan Teknologi",
  "Kemitraan & Keterlibatan Global",
  "Kehidupan Mahasiswa & Prestasi",
  "Acara & Dampak Komunitas",
  "Organisasi & Kepengurusan",
  "Keunggulan Akademik & Pendidikan",
] as const;

export type NewsTopic = (typeof NEWS_TOPICS)[number];

export function stripNewsHtml(html?: string | null): string {
  if (!html) return "Konten berita belum tersedia.";
  const cleaned = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || "Konten berita belum tersedia.";
}

export function estimateReadMinutes(html?: string | null): number {
  const words = stripNewsHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.min(8, Math.ceil(words / 75)));
}

export function formatNewsDate(value?: string | null): string {
  if (!value) return "Terbaru";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function inferNewsTopic(item: Pick<Berita, "judul" | "isi">): Exclude<NewsTopic, "Semua Topik"> {
  const text = `${item.judul ?? ""} ${item.isi ?? ""}`.toLowerCase();

  if (/(web3|blockchain|informatics studio|teknologi|aplikasi|inovasi|ai|data|digital)/.test(text)) {
    if (/(studi banding|kolaborasi|unugiri|himatik|kunjungan|kemitraan)/.test(text)) {
      return "Kemitraan & Keterlibatan Global";
    }
    if (/(informatalks|karier|portofolio|kuliah|akademik|seminar|diskusi)/.test(text)) {
      return "Keunggulan Akademik & Pendidikan";
    }
    return "Inovasi & Kemajuan Teknologi";
  }

  if (/(studi banding|himatik|unugiri|kolaborasi|kunjungan|mitra)/.test(text)) {
    return "Kemitraan & Keterlibatan Global";
  }

  if (/(pelantikan|sertijab|pengurus|struktur|kepengurusan|rapat)/.test(text)) {
    return "Organisasi & Kepengurusan";
  }

  if (/(ramadhan|takjil|buka puasa|bukber|sosial|pengabdian|komunitas)/.test(text)) {
    return "Acara & Dampak Komunitas";
  }

  if (/(informatalks|karier|akademik|workshop|pelatihan|seminar|pendidikan)/.test(text)) {
    return "Keunggulan Akademik & Pendidikan";
  }

  return "Kehidupan Mahasiswa & Prestasi";
}
