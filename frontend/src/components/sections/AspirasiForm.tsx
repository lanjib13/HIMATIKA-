"use client";

import { useState, type FormEvent } from "react";
import { ApiRequestError, sendAspirasi } from "@/lib/api/queries";
import Button from "@/components/ui/Button";

const ASPIRATION_CATEGORIES = [
  "Akademik & Perkuliahan",
  "Program Kerja HIMATIKA",
  "Fasilitas & Layanan Kampus",
  "Konsultasi Mahasiswa",
  "Lainnya",
];

export default function AspirationSection() {
  const [kategori, setKategori] = useState("");
  const [pesan, setPesan] = useState("");
  const [kontak, setKontak] = useState("");
  const [nama, setNama] = useState("");
  const [formStatus, setFormStatus] = useState({
    pending: false,
    message: null as string | null,
    error: null as string | null,
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!kategori) {
      setFormStatus({ pending: false, message: null, error: "Kategori wajib diisi." });
      return;
    }
    if (pesan.trim().length < 5) {
      setFormStatus({
        pending: false,
        message: null,
        error: "Pesan harus berisi minimal 5 karakter.",
      });
      return;
    }

    setFormStatus({ pending: true, message: null, error: null });
    try {
      const result = await sendAspirasi({
        kategori,
        pesan: pesan.trim(),
        nama: nama.trim() || null,
        kontak: kontak.trim() || null,
      });
      setFormStatus({
        pending: false,
        message: result.message ?? "Aspirasi berhasil dikirim. Terima kasih atas masukanmu!",
        error: null,
      });
      setKategori("");
      setPesan("");
      setNama("");
      setKontak("");
    } catch (error) {
      setFormStatus({
        pending: false,
        message: null,
        error:
          error instanceof ApiRequestError
            ? error.message
            : error instanceof Error
              ? `Tidak dapat terhubung ke API HIMATIKA: ${error.message}`
              : "Tidak dapat terhubung ke API HIMATIKA.",
      });
    }
  }

  return (
    <section
      id="aspirasi"
      className="relative overflow-hidden bg-[#FFF7EC] pb-24 pt-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-6 h-72 w-72 -translate-x-1/2 rounded-full bg-[#FF6467]/25 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-2xl px-4 sm:px-6">
        <div className="glass-card p-7 sm:p-10">
          <div className="text-center">
            <h2 className="type-h2 text-neutral-900">
              Ruang Aspirasi &amp; Konsultasi
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-neutral-500 sm:text-sm">
              Sampaikan saran, kritik, atau pertanyaanmu. Identitas boleh
              dikosongkan jika ingin anonim.
            </p>
          </div>

          {formStatus.message && (
            <div className="mt-6 rounded-2xl border border-[#630100]/20 bg-[#630100]/10 px-4 py-3 text-center text-xs font-medium text-[#630100]">
              {formStatus.message}
            </div>
          )}
          {formStatus.error && (
            <div className="mt-6 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-center text-xs font-medium text-red-700">
              {formStatus.error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="aspirasi-kategori"
                className="block text-xs font-semibold text-neutral-800"
              >
                Kategori
              </label>
              <select
                id="aspirasi-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="mt-2 w-full cursor-pointer rounded-full border border-[#630100]/15 bg-white/80 px-4 py-3 text-xs text-neutral-700 focus:border-[#630100] focus:outline-none sm:text-sm"
              >
                <option value="">Pilih kategori</option>
                {ASPIRATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="aspirasi-pesan"
                className="block text-xs font-semibold text-neutral-800"
              >
                Pesan
              </label>
              <textarea
                id="aspirasi-pesan"
                rows={4}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                placeholder="Tulis aspirasi atau pertanyaanmu di sini..."
                className="mt-2 w-full resize-none rounded-[18px] border border-[#630100]/15 bg-white/80 px-4 py-3 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-[#630100] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="aspirasi-nama"
                className="block text-xs font-semibold text-neutral-800"
              >
                Nama{" "}
                <span className="font-normal text-neutral-400">(opsional)</span>
              </label>
              <input
                id="aspirasi-nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama Anda"
                maxLength={100}
                className="mt-2 w-full rounded-full border border-[#630100]/15 bg-white/80 px-4 py-3 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-[#630100] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="aspirasi-kontak"
                className="block text-xs font-semibold text-neutral-800"
              >
                Kontak{" "}
                <span className="font-normal text-neutral-400">(opsional)</span>
              </label>
              <input
                id="aspirasi-kontak"
                type="text"
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
                placeholder="Nama atau email / WhatsApp"
                maxLength={100}
                className="mt-2 w-full rounded-full border border-[#630100]/15 bg-white/80 px-4 py-3 text-xs text-neutral-800 placeholder:text-neutral-400 focus:border-[#630100] focus:outline-none sm:text-sm"
              />
            </div>

            <Button
              type="submit"
              disabled={formStatus.pending}
              variant="primary"
              size="xl"
              className="mt-2 w-full shadow-lg shadow-[#630100]/20 disabled:cursor-wait disabled:opacity-70"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-4 w-4"
              >
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
              <span>{formStatus.pending ? "Mengirim…" : "Kirim Aspirasi"}</span>
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
