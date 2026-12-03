"use client";

import { useTokrafStore } from "@/components/sections/tokraf/demo-store";
import Button from "@/components/ui/Button";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { ProductMonogram } from "@/components/sections/tokraf/tokraf-subnav";

const PILLARS = [
  {
    title: "Merchandise Resmi",
    desc: "Menyediakan atribut kebanggaan mahasiswa Informatika mulai dari korsa, kaos komunitas, hoodie, hingga aksesori harian.",
  },
  {
    title: "Produksi & Cetak Event",
    desc: "Mendukung kebutuhan produksi kepanitiaan kampus seperti lanyard, ID card, banner, dan merchandise seminar.",
  },
  {
    title: "Transparansi Estimasi",
    desc: "Sistem kalkulator harga bertingkat memudahkan mahasiswa dan panitia merencanakan anggaran produksi secara mandiri.",
  },
];

export default function TokrafTentangPage() {
  const { profile, products, categories } = useTokrafStore();
  const activeCount = products.filter((p) => p.status === "terbit").length;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF7EC] pt-8 pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -left-24 h-80 w-80 rounded-full bg-[#FF6467]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <Breadcrumb current="Tentang" />

        <div className="glass-card grid grid-cols-1 items-center gap-8 p-7 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="type-eyebrow text-[#630100]">
              Divisi Ekonomi Kreatif HIMATIKA
            </span>
            <h1 className="type-h1 font-display mt-1 tracking-wide text-[#630100] uppercase">
              Tentang {profile.nama_toko || "TOKRAF HIMATIKA"}
            </h1>
            <p className="mt-4 text-xs leading-relaxed text-neutral-600 sm:text-sm">
              {profile.deskripsi ||
                "TOKRAF (Toko Kreatif) merupakan unit usaha dan kewirausahaan mahasiswa di bawah naungan HIMATIKA yang menyediakan merchandise resmi serta layanan produksi atribut organisasi."}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-neutral-600 sm:text-sm">
              Seluruh pengelolaan katalog dan layanan pemesanan dirancang untuk
              melatih kemandirian finansial organisasi sekaligus memberikan
              kemudahan akses produksi bagi mahasiswa Informatika.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/tokraf/katalog" variant="primary" size="lg">
                Lihat Katalog Produk
              </Button>
              <Button href="/tokraf/kontak" variant="outline" size="lg">
                Hubungi Kami
              </Button>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <ProductMonogram
              nama={profile.nama_toko || "TOKRAF HIMATIKA"}
              kategori="Official Creative Store"
              aspectClass="aspect-[16/10]"
              sizeClass="text-5xl"
            />

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-[18px] border border-[#630100]/15 bg-white/75 p-4 text-center">
                <p className="font-display text-3xl text-[#630100]">
                  {activeCount}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Katalog Tersedia
                </p>
              </div>
              <div className="rounded-[18px] border border-[#630100]/15 bg-white/75 p-4 text-center">
                <p className="font-display text-3xl text-[#630100]">
                  {categories.length}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Lini Produk
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((item, idx) => (
            <div key={item.title} className="glass-card p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#630100] text-xs font-bold text-white">
                0{idx + 1}
              </span>
              <h2 className="type-h3 font-display mt-4 tracking-wide text-[#630100] uppercase">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
