const MAX_UPLOAD_MB = 5;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Mengunggah gambar ke backend (Supabase Storage) dan mengembalikan URL publik.
 * Token admin disuntikkan oleh proxy Next.js (/api/v1/[...path]).
 */
export async function uploadResourceImage(
  file: File | Blob,
  folder: string,
  fileName?: string,
): Promise<string> {
  const type = file.type;
  if (!ALLOWED_IMAGE_TYPES.has(type)) {
    throw new Error("Tipe file harus JPEG, PNG, atau WebP.");
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new Error(`Ukuran file maksimal ${MAX_UPLOAD_MB} MB.`);
  }

  const formData = new FormData();
  formData.append("folder", folder);
  formData.append(
    "file",
    file,
    fileName ?? (file instanceof File ? file.name : "image"),
  );

  let response: Response;
  try {
    response = await fetch("/api/v1/upload", { method: "POST", body: formData });
  } catch {
    throw new Error("Upload gagal. Periksa koneksi jaringan.");
  }

  if (response.status === 401) {
    throw new Error("Sesi admin berakhir. Silakan login kembali.");
  }

  if (!response.ok) {
    let message = "Upload gambar gagal.";
    try {
      const body = (await response.json()) as { message?: string };
      if (typeof body?.message === "string" && body.message) message = body.message;
    } catch {
      /* pakai pesan default */
    }
    throw new Error(message);
  }

  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: { url?: string };
  };

  if (payload?.success !== true || typeof payload.data?.url !== "string") {
    throw new Error(payload?.message ?? "Upload gambar gagal.");
  }

  return payload.data.url;
}
