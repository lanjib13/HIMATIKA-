import {
  getBerita,
  getEvents,
  getGaleri,
  getPrestasi,
  getProker,
  getPublicResourceDetail,
  type Berita,
  type Event,
  type Galeri,
  type Prestasi,
  type Proker,
} from "./queries";

export type PublicCollectionKind =
  | "proker"
  | "berita"
  | "event"
  | "galeri"
  | "prestasi";

export type PublicCollectionItem = {
  id: number;
  title: string;
  href: string;
  slug?: string;
  category?: string | null;
  date?: string | null;
  image?: string | null;
  description?: string | null;
  meta?: string | null;
};

export type PublicDetail = {
  title: string;
  category: string;
  description?: string | null;
  image?: string | null;
  date?: string | null;
  endDate?: string | null;
  location?: string | null;
  registrationUrl?: string | null;
  facts: { label: string; value: string }[];
};

function formatDateLong(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTimeOfDay(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function programItem(program: Proker): PublicCollectionItem {
  return {
    id: program.id_proker ?? 0,
    title: program.nama_proker ?? "Program kerja HIMATIKA",
    href: `/proker/${program.id_proker}`,
    category: program.status,
    description: program.deskripsi,
  };
}

function newsItem(news: Berita): PublicCollectionItem {
  const route = news.kategori === "event" ? "event" : "berita";
  return {
    id: news.id_berita ?? 0,
    title: news.judul ?? "Informasi HIMATIKA",
    href: `/${route}/${news.slug}`,
    slug: news.slug,
    category: news.kategori,
    date: news.tanggal,
    image: news.gambar_sampul,
    description: news.isi,
  };
}

function eventItem(event: Event): PublicCollectionItem {
  return {
    id: event.id_event ?? 0,
    title: event.judul ?? "Event HIMATIKA",
    href: `/event/${event.slug}`,
    slug: event.slug,
    category: "event",
    date: event.waktu_mulai,
    image: event.gambar_sampul,
    description: event.deskripsi,
    meta: event.lokasi ?? "",
  };
}

function galleryItem(photo: Galeri): PublicCollectionItem {
  return {
    id: photo.id_galeri ?? 0,
    title: photo.judul ?? "Foto kegiatan HIMATIKA",
    href: `/galeri/${photo.id_galeri}`,
    image: photo.gambar,
    date: photo.tanggal_kegiatan,
    description: photo.deskripsi,
  };
}

function achievementItem(achievement: Prestasi): PublicCollectionItem {
  return {
    id: achievement.id_prestasi ?? 0,
    title: achievement.nama_prestasi ?? "Prestasi HIMATIKA",
    href: `/prestasi/${achievement.id_prestasi}`,
    date: achievement.tanggal,
    image: achievement.foto,
    description: achievement.deskripsi,
    meta: [achievement.tingkat, achievement.penyelenggara]
      .filter(Boolean)
      .join(" · "),
  };
}

export async function getPublicCollection(
  kind: PublicCollectionKind,
): Promise<PublicCollectionItem[]> {
  switch (kind) {
    case "proker":
      return (await getProker(100)).map(programItem);
    case "berita":
      return (await getBerita(100)).map(newsItem);
    case "event":
      return (await getEvents(100)).map(eventItem);
    case "galeri":
      return (await getGaleri(100)).map(galleryItem);
    case "prestasi":
      return (await getPrestasi(100)).map(achievementItem);
  }
}

export async function getPublicDetail(
  kind: PublicCollectionKind,
  id: number,
): Promise<PublicDetail> {
  switch (kind) {
    case "proker": {
      const item = await getPublicResourceDetail("proker", id);
      return {
        title: item.nama_proker ?? "Program kerja HIMATIKA",
        category: "Program kerja",
        description: item.deskripsi,
        facts: [
          ...(item.status ? [{ label: "Status", value: item.status }] : []),
          ...(item.tanggal_mulai
            ? [{ label: "Mulai", value: item.tanggal_mulai }]
            : []),
          ...(item.tanggal_selesai
            ? [{ label: "Selesai", value: item.tanggal_selesai }]
            : []),
          ...(item.id_divisi !== undefined
            ? [{ label: "ID divisi", value: String(item.id_divisi) }]
            : []),
        ],
      };
    }
    case "berita": {
      const item = await getPublicResourceDetail("berita", id);
      if (item.kategori !== undefined && item.kategori !== "berita") {
        throw new Error("Berita tidak ditemukan.");
      }
      return {
        title: item.judul ?? "Informasi HIMATIKA",
        category: "Berita",
        description: item.isi,
        image: item.gambar_sampul,
        date: item.tanggal,
        facts: [],
      };
    }
    case "event": {
      const item = await getPublicResourceDetail("event", id);
      return {
        title: item.judul ?? "Event HIMATIKA",
        category: "Event",
        description: item.deskripsi,
        image: item.gambar_sampul,
        date: item.waktu_mulai,
        endDate: item.waktu_selesai,
        location: item.lokasi,
        registrationUrl: item.link_pendaftaran,
        facts: [
          ...(item.lokasi ? [{ label: "Tempat", value: item.lokasi }] : []),
          ...(item.waktu_mulai
            ? [{ label: "Tanggal", value: formatDateLong(item.waktu_mulai) }]
            : []),
          ...(item.waktu_mulai
            ? [
                {
                  label: "Waktu",
                  value: formatTimeOfDay(item.waktu_mulai),
                },
              ]
            : []),
        ],
      };
    }
    case "galeri": {
      const item = await getPublicResourceDetail("galeri", id);
      return {
        title: item.judul ?? "Galeri HIMATIKA",
        category: "Galeri",
        description: item.deskripsi,
        image: item.gambar,
        date: item.tanggal_kegiatan,
        facts: [],
      };
    }
    case "prestasi": {
      const item = await getPublicResourceDetail("prestasi", id);
      return {
        title: item.nama_prestasi ?? "Prestasi HIMATIKA",
        category: "Prestasi",
        description: item.deskripsi,
        image: item.foto,
        date: item.tanggal,
        facts: [
          ...(item.tingkat ? [{ label: "Tingkat", value: item.tingkat }] : []),
          ...(item.penyelenggara
            ? [{ label: "Penyelenggara", value: item.penyelenggara }]
            : []),
        ],
      };
    }
  }
}
