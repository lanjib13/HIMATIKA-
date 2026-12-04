import type { components } from "@/lib/api/schema";
import type { AdminRow } from "@/lib/api/admin";
import type {
  CreateResourceInput,
  UpdateResourceInput,
} from "@/lib/api/admin";

export type AdminResourceKey =
  | "anggota"
  | "divisi"
  | "proker"
  | "berita"
  | "event"
  | "galeri"
  | "hero"
  | "prestasi"
  | "struktur-organisasi";

export type AdminField = {
  name: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "date"
    | "datetime"
    | "textarea"
    | "select"
    | "image"
    | "richtext";
  required?: boolean;
  maxLength?: number;
  wide?: boolean;
  options?: { label: string; value: string }[];
  optionsSource?: {
    path: "/divisi";
    value: string;
    label: string;
  };
};

export type AdminResourceDefinition = {
  key: AdminResourceKey;
  title: string;
  description: string;
  path: AdminResourceKeyPath;
  apiCategory?: "berita" | "event";
  idField: string;
  columns: { key: string; label: string }[];
  fields: AdminField[];
  toCreate: (values: Record<string, string>) => CreateResourceInput;
  toUpdate: (id: number, values: Record<string, string>) => UpdateResourceInput;
};

type AdminResourceConfig = Omit<
  AdminResourceDefinition,
  "toCreate" | "toUpdate"
>;

type AdminResourceKeyPath =
  | "/anggota"
  | "/divisi"
  | "/proker"
  | "/berita"
  | "/event"
  | "/galeri"
  | "/hero"
  | "/prestasi"
  | "/struktur-organisasi";

const optionalText = (value: string) => value.trim() || null;
const optionalNumber = (value: string) => (value ? Number(value) : null);
const optionalDate = (value: string) => value || null;

/** Ubah nilai datetime-local ("YYYY-MM-DDTHH:mm") menjadi ISO string. */
const datetimeToISO = (value: string) =>
  value ? new Date(value).toISOString() : null;

function eventStatus(value: string): components["schemas"]["EventInput"]["status"] {
  return value === "terbit" ? "terbit" : "draf";
}

/** Ubah nama/judul menjadi slug URL yang aman (huruf kecil, tanda hubung). */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 220);
}

function prokerStatus(value: string): components["schemas"]["ProkerInput"]["status"] {
  if (value === "berjalan" || value === "selesai") return value;
  return "rencana";
}

function beritaStatus(value: string): components["schemas"]["BeritaInput"]["status"] {
  return value === "terbit" ? "terbit" : "draf";
}

function mutationInput(
  key: AdminResourceKey,
  values: Record<string, string>,
): CreateResourceInput {
  switch (key) {
    case "anggota":
      return {
        resource: "/anggota",
        body: {
          nama: values.nama.trim(),
          id_divisi: optionalNumber(values.id_divisi),
          nim: optionalText(values.nim),
          foto: optionalText(values.foto),
        },
      };
    case "divisi":
      return {
        resource: "/divisi",
        body: {
          nama_divisi: values.nama_divisi.trim(),
          slug: slugify(values.nama_divisi),
          deskripsi: optionalText(values.deskripsi),
        },
      };
    case "proker":
      return {
        resource: "/proker",
        body: {
          id_divisi: Number(values.id_divisi),
          nama_proker: values.nama_proker.trim(),
          deskripsi: optionalText(values.deskripsi),
          tanggal_mulai: optionalDate(values.tanggal_mulai),
          tanggal_selesai: optionalDate(values.tanggal_selesai),
          status: prokerStatus(values.status),
        },
      };
    case "berita":
      return {
        resource: "/berita",
        body: {
          judul: values.judul.trim(),
          slug: slugify(values.judul),
          kategori: "berita",
          isi: values.isi.trim(),
          gambar_sampul: optionalText(values.gambar_sampul),
          tanggal: optionalDate(values.tanggal),
          status: beritaStatus(values.status),
        },
      };
    case "event":
      return {
        resource: "/event",
        body: {
          judul: values.judul.trim(),
          slug: slugify(values.judul),
          deskripsi: optionalText(values.deskripsi),
          gambar_sampul: optionalText(values.gambar_sampul),
          lokasi: optionalText(values.lokasi),
          waktu_mulai: datetimeToISO(values.waktu_mulai)!,
          waktu_selesai: datetimeToISO(values.waktu_selesai),
          link_pendaftaran: optionalText(values.link_pendaftaran),
          status: eventStatus(values.status),
        },
      };
    case "galeri":
      return {
        resource: "/galeri",
        body: {
          judul: values.judul.trim(),
          deskripsi: optionalText(values.deskripsi),
          gambar: values.gambar.trim(),
          tanggal_kegiatan: optionalDate(values.tanggal_kegiatan),
        },
      };
    case "hero":
      return {
        resource: "/hero",
        body: {
          judul: values.judul.trim(),
          deskripsi_singkat: optionalText(values.deskripsi_singkat),
          gambar: values.gambar.trim(),
          urutan: values.urutan ? Number(values.urutan) : 0,
          aktif: values.aktif === "true",
        },
      };
    case "prestasi":
      return {
        resource: "/prestasi",
        body: {
          nama_prestasi: values.nama_prestasi.trim(),
          tingkat: optionalText(values.tingkat),
          penyelenggara: optionalText(values.penyelenggara),
          tanggal: optionalDate(values.tanggal),
          deskripsi: optionalText(values.deskripsi),
          foto: optionalText(values.foto),
        },
      };
    case "struktur-organisasi":
      return {
        resource: "/struktur-organisasi",
        body: {
          id_anggota: Number(values.id_anggota),
          jabatan: values.jabatan.trim(),
          urutan: values.urutan ? Number(values.urutan) : 0,
          periode: values.periode.trim(),
        },
      };
  }
}

function getId(row: AdminRow, field: string) {
  const value = Object.entries(row).find(([key]) => key === field)?.[1];
  return typeof value === "number" ? value : undefined;
}

const definitions: Record<AdminResourceKey, AdminResourceConfig> = {
  anggota: {
    key: "anggota",
    title: "Anggota",
    description: "Kelola direktori anggota dan data divisi.",
    path: "/anggota",
    idField: "id_anggota",
    columns: [
      { key: "nama", label: "Nama" },
      { key: "nim", label: "NIM" },
      { key: "id_divisi", label: "ID Divisi" },
    ],
    fields: [
      { name: "nama", label: "Nama", required: true, maxLength: 100 },
      { name: "nim", label: "NIM", maxLength: 30 },
      { name: "id_divisi", label: "ID Divisi", type: "number" },
      { name: "foto", label: "URL Foto" },
    ],
  },
  divisi: {
    key: "divisi",
    title: "Divisi",
    description: "Kelola daftar divisi organisasi.",
    path: "/divisi",
    idField: "id_divisi",
    columns: [
      { key: "nama_divisi", label: "Nama divisi" },
      { key: "deskripsi", label: "Deskripsi" },
    ],
    fields: [
      { name: "nama_divisi", label: "Nama divisi", required: true, maxLength: 100 },
      { name: "deskripsi", label: "Deskripsi", type: "textarea" },
    ],
  },
  proker: {
    key: "proker",
    title: "Program kerja",
    description: "Kelola program kerja untuk setiap divisi.",
    path: "/proker",
    idField: "id_proker",
    columns: [
      { key: "nama_proker", label: "Program" },
      { key: "id_divisi", label: "Divisi" },
      { key: "status", label: "Status" },
      { key: "tanggal_mulai", label: "Mulai" },
    ],
    fields: [
      { name: "nama_proker", label: "Nama program", required: true, maxLength: 150 },
      {
        name: "id_divisi",
        label: "Nama divisi",
        type: "select",
        required: true,
        optionsSource: {
          path: "/divisi",
          value: "id_divisi",
          label: "nama_divisi",
        },
      },
      { name: "deskripsi", label: "Deskripsi", type: "richtext", wide: true },
      { name: "tanggal_mulai", label: "Tanggal mulai", type: "date" },
      { name: "tanggal_selesai", label: "Tanggal selesai", type: "date" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { label: "Rencana", value: "rencana" },
          { label: "Berjalan", value: "berjalan" },
          { label: "Selesai", value: "selesai" },
        ],
      },
    ],
  },
  berita: {
    key: "berita",
    title: "Berita",
    description: "Kelola artikel dan informasi HIMATIKA.",
    path: "/berita",
    apiCategory: "berita",
    idField: "id_berita",
    columns: [
      { key: "gambar_sampul", label: "Sampul" },
      { key: "judul", label: "Judul" },
      { key: "tanggal", label: "Tanggal" },
      { key: "status", label: "Status" },
    ],
    fields: [
      { name: "judul", label: "Judul", required: true, maxLength: 200, wide: true },
      { name: "isi", label: "Isi", type: "textarea", required: true },
      { name: "gambar_sampul", label: "Gambar sampul", type: "image", wide: true },
      { name: "tanggal", label: "Tanggal", type: "date" },
      {
        name: "status",
        label: "Status publikasi",
        type: "select",
        options: [
          { label: "Draf", value: "draf" },
          { label: "Terbit", value: "terbit" },
        ],
      },
    ],
  },
  event: {
    key: "event",
    title: "Event",
    description: "Kelola agenda dan informasi event HIMATIKA.",
    path: "/event",
    idField: "id_event",
    columns: [
      { key: "gambar_sampul", label: "Poster" },
      { key: "judul", label: "Nama event" },
      { key: "lokasi", label: "Tempat" },
      { key: "waktu_mulai", label: "Waktu mulai" },
      { key: "status", label: "Status" },
    ],
    fields: [
      { name: "judul", label: "Nama event", required: true, maxLength: 200, wide: true },
      { name: "deskripsi", label: "Deskripsi", type: "textarea" },
      { name: "gambar_sampul", label: "Poster / Gambar sampul", type: "image", wide: true },
      { name: "lokasi", label: "Tempat", maxLength: 200 },
      {
        name: "waktu_mulai",
        label: "Waktu mulai (tanggal & jam)",
        type: "datetime",
        required: true,
      },
      {
        name: "waktu_selesai",
        label: "Waktu selesai (opsional)",
        type: "datetime",
      },
      { name: "link_pendaftaran", label: "Link pendaftaran", maxLength: 500 },
      {
        name: "status",
        label: "Status publikasi",
        type: "select",
        options: [
          { label: "Draf", value: "draf" },
          { label: "Terbit", value: "terbit" },
        ],
      },
    ],
  },
  galeri: {
    key: "galeri",
    title: "Galeri",
    description: "Kelola foto dokumentasi galeri kegiatan HIMATIKA.",
    path: "/galeri",
    idField: "id_galeri",
    columns: [
      { key: "gambar", label: "Foto" },
      { key: "judul", label: "Judul" },
      { key: "tanggal_kegiatan", label: "Tanggal kegiatan" },
    ],
    fields: [
      { name: "judul", label: "Judul", required: true, maxLength: 150, wide: true },
      {
        name: "gambar",
        label: "Gambar",
        type: "image",
        required: true,
        wide: true,
      },
      { name: "deskripsi", label: "Deskripsi", type: "textarea" },
      { name: "tanggal_kegiatan", label: "Tanggal kegiatan", type: "date" },
    ],
  },
  hero: {
    key: "hero",
    title: "Hero slide",
    description: "Kelola slide hero (judul, deskripsi, dan gambar) untuk tampilan beranda.",
    path: "/hero",
    idField: "id_hero_slide",
    columns: [
      { key: "gambar", label: "Foto" },
      { key: "judul", label: "Judul" },
      { key: "urutan", label: "Urutan" },
      { key: "aktif", label: "Aktif" },
    ],
    fields: [
      { name: "judul", label: "Judul", required: true, maxLength: 150, wide: true },
      { name: "deskripsi_singkat", label: "Deskripsi singkat", type: "textarea" },
      {
        name: "gambar",
        label: "Gambar",
        type: "image",
        required: true,
        wide: true,
      },
      { name: "urutan", label: "Urutan", type: "number" },
      {
        name: "aktif",
        label: "Status tampil",
        type: "select",
        options: [
          { label: "Aktif", value: "true" },
          { label: "Nonaktif", value: "false" },
        ],
      },
    ],
  },
  prestasi: {
    key: "prestasi",
    title: "Prestasi",
    description: "Kelola pencapaian dan prestasi HIMATIKA.",
    path: "/prestasi",
    idField: "id_prestasi",
    columns: [
      { key: "foto", label: "Foto" },
      { key: "nama_prestasi", label: "Prestasi" },
      { key: "tingkat", label: "Tingkat" },
      { key: "penyelenggara", label: "Penyelenggara" },
      { key: "tanggal", label: "Tanggal" },
    ],
    fields: [
      { name: "nama_prestasi", label: "Nama prestasi", required: true, maxLength: 200 },
      { name: "tingkat", label: "Tingkat", maxLength: 50 },
      { name: "penyelenggara", label: "Penyelenggara", maxLength: 150 },
      { name: "tanggal", label: "Tanggal", type: "date" },
      { name: "deskripsi", label: "Deskripsi", type: "textarea" },
      {
        name: "foto",
        label: "Foto",
        type: "image",
        wide: true,
      },
    ],
  },
  "struktur-organisasi": {
    key: "struktur-organisasi",
    title: "Struktur organisasi",
    description: "Atur jabatan dan periode kepengurusan anggota.",
    path: "/struktur-organisasi",
    idField: "id_struktur",
    columns: [
      { key: "id_anggota", label: "ID Anggota" },
      { key: "jabatan", label: "Jabatan" },
      { key: "urutan", label: "Urutan" },
      { key: "periode", label: "Periode" },
    ],
    fields: [
      { name: "id_anggota", label: "ID Anggota", type: "number", required: true },
      { name: "jabatan", label: "Jabatan", required: true, maxLength: 100 },
      { name: "urutan", label: "Urutan", type: "number" },
      { name: "periode", label: "Periode", required: true, maxLength: 20 },
    ],
  },
};

export function getAdminResourceDefinition(key: AdminResourceKey) {
  const definition = definitions[key];
  return {
    ...definition,
    toCreate: (values: Record<string, string>) => mutationInput(key, values),
    toUpdate: (id: number, values: Record<string, string>) => ({
      ...mutationInput(key, values),
      id,
    }),
  };
}

export function readAdminRowField(row: AdminRow, field: string) {
  const value = Object.entries(row).find(([key]) => key === field)?.[1];
  if (value === undefined || value === null || value === "") return "—";
  return String(value);
}

export function readAdminRowId(row: AdminRow, key: AdminResourceKey) {
  return getId(row, definitions[key].idField);
}

export function adminRowToForm(row: AdminRow, fields: AdminField[]) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = Object.entries(row).find(([key]) => key === field.name)?.[1];
      if (field.type === "datetime" && typeof value === "string" && value) {
        const d = new Date(value);
        if (!Number.isNaN(d.getTime())) {
          const pad = (n: number) => String(n).padStart(2, "0");
          return [
            field.name,
            `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
              d.getDate(),
            )}T${pad(d.getHours())}:${pad(d.getMinutes())}`,
          ];
        }
      }
      return [
        field.name,
        value === null || value === undefined ? "" : String(value),
      ];
    }),
  );
}

export type { AdminRow };
