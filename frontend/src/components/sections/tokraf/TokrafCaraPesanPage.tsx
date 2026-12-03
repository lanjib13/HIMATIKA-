"use client";

import { useTokrafStore } from "@/components/sections/tokraf/demo-store";
import Button from "@/components/ui/Button";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { formatWhatsAppNumber } from "@/components/sections/tokraf/tokraf-subnav";

const STEPS = [
  {
    num: "01",
    title: "SUSUN NOTA ESTIMASI",
    desc: "Buka Katalog atau Kalkulator Nota, pilih produk beserta varian bahan/ukuran, lalu tentukan jumlah pesanan untuk mendapatkan estimasi harga bertingkat.",
  },
  {
    num: "02",
    title: "KIRIM NOTA VIA WHATSAPP",
    desc: "Isi nama pemesan/organisasi serta catatan desain atau ukuran. Klik tombol Pesan via WhatsApp untuk mengirim rincian nota beserta Order ID ke Admin TOKRAF.",
  },
  {
    num: "03",
    title: "KONFIRMASI DESAIN & DP",
    desc: "Admin TOKRAF memvalidasi file desain, ketersediaan bahan, estimasi waktu produksi, serta kesepakatan uang muka (DP) untuk pesanan custom partai besar.",
  },
  {
    num: "04",
    title: "PRODUKSI & PENGAMBILAN COD",
    desc: "Setelah produksi selesai, pelunasan dan serah terima barang dilakukan secara COD di Sekretariat HIMATIKA atau sesuai kesepakatan pengiriman.",
  },
];

const TERMS = [
  "Pesanan custom (seperti korsa, kaos sablon/bordir, dan cetak media) memerlukan konfirmasi final desain sebelum masuk antrean produksi.",
  "Harga pada kalkulator merupakan estimasi otomatis berdasarkan tier kuantitas dan varian standar yang dipilih.",
  "Untuk pesanan organisasi atau kepanitiaan di atas tier tertinggi, silakan hubungi Admin WhatsApp untuk penyesuaian harga khusus.",
  "Pembayaran dan pengambilan langsung (COD) dilayani di Sekretariat HIMATIKA pada hari kerja kuliah.",
];

export default function TokrafCaraPesanPage() {
  const { profile } = useTokrafStore();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF7EC] pt-8 pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 -right-24 h-72 w-72 rounded-full bg-[#FF6467]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <Breadcrumb current="Cara Pesan" />

        <div className="max-w-2xl">
          <span className="type-eyebrow text-[#630100]">Panduan Pemesanan</span>
          <h1 className="type-h1 font-display mt-1 tracking-wide text-[#630100] uppercase">
            Cara Pemesanan &amp; Ketentuan COD
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">
            Ikuti empat langkah praktis berikut untuk memesan merchandise resmi
            maupun kebutuhan produksi organisasi melalui {profile.nama_toko}.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <div key={step.num} className="glass-card flex flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#630100] text-xs font-bold text-white">
                  {step.num}
                </span>
                <span className="font-display text-3xl text-[#630100]/20">
                  {step.num}
                </span>
              </div>

              <h2 className="type-h3 font-display mt-4 tracking-wide text-[#630100] uppercase">
                {step.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Ketentuan & CTA */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-card p-6 sm:p-8 lg:col-span-8">
            <h2 className="type-h2 font-display tracking-wide text-[#630100] uppercase">
              Syarat &amp; Ketentuan Layanan
            </h2>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-neutral-600 sm:text-sm">
              {TERMS.map((term, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#630100]" />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-4">
            <div>
              <span className="type-eyebrow text-[#630100]">Siap Order?</span>
              <h3 className="type-h2 font-display mt-1 tracking-wide text-neutral-900 uppercase">
                Mulai Hitung Estimasi Sekarang
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                Gunakan kalkulator nota untuk menyiapkan rincian pesananmu
                sebelum menghubungi admin.
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              <Button
                href="/tokraf/kalkulator"
                variant="primary"
                size="tall"
                className="w-full"
              >
                Buka Kalkulator Nota
              </Button>
              <Button
                href={`https://wa.me/${formatWhatsAppNumber(profile.whatsapp_number)}`}
                variant="outline"
                size="md"
                className="w-full"
              >
                Tanya Admin WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
