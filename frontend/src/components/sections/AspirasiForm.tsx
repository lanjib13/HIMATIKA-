"use client";

import { useState, type FormEvent } from "react";
import { ApiRequestError, sendAspirasi } from "@/lib/api/queries";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  MegaphoneIcon,
  MessageSquareIcon,
  StarIcon,
} from "@/components/ui/Icons";

const ASPIRATION_CATEGORIES = [
  "Konsultasi Akademik",
  "Aspirasi Mahasiswa",
  "Kritik dan Saran",
  "Program Kerja HIMATIKA",
  "Fasilitas & Layanan Kampus",
  "Lainnya",
];

const INFO_ITEMS = [
  {
    title: "Konsultasi Akademik",
    description:
      "Tanyakan seputar perkuliahan, mata kuliah, atau kesulitan belajar kepada pengurus dan kakak tingkat.",
    Icon: MessageSquareIcon,
  },
  {
    title: "Aspirasi Mahasiswa",
    description:
      "Sampaikan ide, usulan kegiatan, dan harapan agar HIMATIKA semakin bermanfaat.",
    Icon: MegaphoneIcon,
  },
  {
    title: "Kritik dan Saran",
    description:
      "Berikan masukan terbuka untuk perbaikan layanan, kegiatan, dan kepengurusan.",
    Icon: StarIcon,
  },
];

export default function AspirationSection({
  hideHeader = false,
}: {
  hideHeader?: boolean;
}) {
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [emailKampus, setEmailKampus] = useState("");
  const [kategori, setKategori] = useState(ASPIRATION_CATEGORIES[0]);
  const [pesan, setPesan] = useState("");
  const [formStatus, setFormStatus] = useState({
    pending: false,
    message: null as string | null,
    error: null as string | null,
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = emailKampus.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormStatus({
        pending: false,
        message: null,
        error: "Email kampus wajib diisi dengan format email yang valid.",
      });
      return;
    }

    if (!kategori) {
      setFormStatus({
        pending: false,
        message: null,
        error: "Jenis pesan wajib dipilih.",
      });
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

    const cleanNama = nama.trim();
    const cleanNim = nim.trim();
    const combinedNama =
      cleanNama && cleanNim
        ? `${cleanNama} (${cleanNim})`.slice(0, 100)
        : (cleanNama || cleanNim || null);

    setFormStatus({ pending: true, message: null, error: null });
    try {
      const result = await sendAspirasi({
        kategori,
        pesan: pesan.trim(),
        nama: combinedNama,
        kontak: trimmedEmail.slice(0, 100),
      });
      setFormStatus({
        pending: false,
        message:
          result.message ??
          "Pesan berhasil dikirim. Terima kasih atas masukanmu!",
        error: null,
      });
      setNama("");
      setNim("");
      setEmailKampus("");
      setKategori(ASPIRATION_CATEGORIES[0]);
      setPesan("");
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
      className="relative overflow-hidden bg-[#FFF7EC] pb-24 pt-14 sm:pt-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {!hideHeader && (
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="type-h2 text-[#630100]">
              Konsultasi dan Aspirasi
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-700 sm:text-[15px]">
              Suaramu penting bagi HIMATIKA. Sampaikan pertanyaan, ide, atau
              masukan, dan pengurus akan menindaklanjutinya.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri: Panel Info Maroon */}
          <aside className="flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#5E0105] to-[#410002] p-8 text-white shadow-xl shadow-[#630100]/15 sm:p-10 lg:col-span-5">
            <ul className="space-y-7">
              {INFO_ITEMS.map(({ title, description, Icon }) => (
                <li key={title} className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F3CBA5]/55 bg-white/5 text-[#F3CBA5]"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-bold leading-snug text-white">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-10 border-t border-white/20 pt-5">
              <p className="text-xs leading-relaxed text-white/80">
                Lebih suka bertemu langsung? Kunjungi Sekretariat HIMATIKA atau
                hubungi pengurus secara langsung.
              </p>
            </div>
          </aside>

          {/* Kolom Kanan: Form Kirim Pesan */}
          <div className="glass-card flex flex-col justify-center p-7 sm:p-9 lg:col-span-7">
            <h3 className="text-lg font-bold text-[#630100] sm:text-xl">
              Kirim Pesan
            </h3>

            {formStatus.message && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-[#630100]/20 bg-[#630100]/10 px-4 py-3 text-xs font-medium text-[#630100]"
              >
                {formStatus.message}
              </div>
            )}
            {formStatus.error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
              >
                {formStatus.error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="aspirasi-nama"
                  className="block text-xs font-semibold text-[#630100]"
                >
                  Nama
                </label>
                <input
                  id="aspirasi-nama"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama Lengkap"
                  maxLength={70}
                  className="mt-1.5 w-full rounded-xl border border-neutral-300/90 bg-white px-4 py-2.5 text-xs text-neutral-800 placeholder:text-neutral-400 transition focus:border-[#630100] focus:ring-2 focus:ring-[#630100]/15 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="aspirasi-nim"
                  className="block text-xs font-semibold text-[#630100]"
                >
                  NIM / Angkatan
                </label>
                <input
                  id="aspirasi-nim"
                  type="text"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  placeholder="NIM / Angkatan"
                  maxLength={30}
                  className="mt-1.5 w-full rounded-xl border border-neutral-300/90 bg-white px-4 py-2.5 text-xs text-neutral-800 placeholder:text-neutral-400 transition focus:border-[#630100] focus:ring-2 focus:ring-[#630100]/15 focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="aspirasi-email"
                  className="block text-xs font-semibold text-[#630100]"
                >
                  Email Kampus <span className="text-red-600">*</span>
                </label>
                <input
                  id="aspirasi-email"
                  type="email"
                  required
                  value={emailKampus}
                  onChange={(e) => setEmailKampus(e.target.value)}
                  placeholder="email-kampus@student.ac.id"
                  maxLength={100}
                  className="mt-1.5 w-full rounded-xl border border-neutral-300/90 bg-white px-4 py-2.5 text-xs text-neutral-800 placeholder:text-neutral-400 transition focus:border-[#630100] focus:ring-2 focus:ring-[#630100]/15 focus:outline-none sm:text-sm"
                />
                <p className="mt-1 text-[11px] text-neutral-500">
                  Wajib menggunakan email kampus.
                </p>
              </div>

              <div>
                <label
                  htmlFor="aspirasi-kategori"
                  className="block text-xs font-semibold text-[#630100]"
                >
                  Jenis Pesan
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="aspirasi-kategori"
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full cursor-pointer appearance-none rounded-xl border border-neutral-300/90 bg-white py-2.5 pl-4 pr-10 text-xs text-neutral-800 transition focus:border-[#630100] focus:ring-2 focus:ring-[#630100]/15 focus:outline-none sm:text-sm"
                  >
                    {ASPIRATION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-neutral-500"
                  >
                    <ChevronDownIcon className="h-4 w-4" />
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="aspirasi-pesan"
                  className="block text-xs font-semibold text-[#630100]"
                >
                  Pesan
                </label>
                <textarea
                  id="aspirasi-pesan"
                  rows={5}
                  required
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  placeholder="Tuliskan pesanmu di sini"
                  className="mt-1.5 w-full resize-none rounded-xl border border-neutral-300/90 bg-white px-4 py-3 text-xs text-neutral-800 placeholder:text-neutral-400 transition focus:border-[#630100] focus:ring-2 focus:ring-[#630100]/15 focus:outline-none sm:text-sm"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={formStatus.pending}
                  className="group inline-flex cursor-pointer items-center gap-3.5 rounded-full bg-[#630100] py-2.5 pl-7 pr-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#630100]/20 transition hover:bg-[#4A0100] disabled:cursor-wait disabled:opacity-70 sm:text-sm"
                >
                  <span>
                    {formStatus.pending ? "Mengirim…" : "Kirim Pesan"}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/80 transition-colors group-hover:bg-white group-hover:text-[#630100]"
                  >
                    <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
