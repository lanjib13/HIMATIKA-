"use client";

import { useTokrafStore } from "@/components/sections/tokraf/demo-store";
import Button from "@/components/ui/Button";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { formatWhatsAppNumber } from "@/components/sections/tokraf/tokraf-subnav";

export default function TokrafKontakPage() {
  const { profile } = useTokrafStore();
  const waHref = `https://wa.me/${formatWhatsAppNumber(profile.whatsapp_number)}?text=${encodeURIComponent(
    `Halo Admin ${profile.nama_toko || "TOKRAF HIMATIKA"}, saya ingin berkonsultasi mengenai pemesanan merchandise.`
  )}`;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF7EC] pt-8 pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-0 h-72 w-72 rounded-full bg-[#FF6467]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <Breadcrumb current="Kontak" />

        <div className="max-w-2xl">
          <span className="type-eyebrow text-[#630100]">Layanan Pelanggan</span>
          <h1 className="type-h1 font-display mt-1 tracking-wide text-[#630100] uppercase">
            Kontak &amp; Sekretariat TOKRAF
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">
            Hubungi tim Ekonomi Kreatif {profile.nama_toko} untuk konsultasi
            desain, cek ketersediaan stok merchandise, atau konfirmasi pesanan
            partai besar.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Contact Details Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            <div className="glass-card p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#630100] text-xs font-bold text-white">
                WA
              </span>
              <h2 className="type-h3 font-display mt-4 tracking-wide text-[#630100] uppercase">
                WhatsApp Admin TOKRAF
              </h2>
              <p className="mt-1.5 text-sm font-semibold text-neutral-900">
                {profile.whatsapp_number || "+62 812-3456-7890"}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Respon cepat untuk konfirmasi Nota &amp; Order ID.
              </p>
            </div>

            <div className="glass-card p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#630100] text-xs font-bold text-white">
                ID
              </span>
              <h2 className="type-h3 font-display mt-4 tracking-wide text-[#630100] uppercase">
                Info Kontak Resmi
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed font-medium text-neutral-800 sm:text-sm">
                {profile.kontak || "Sekretariat HIMATIKA — Divisi Ekraf"}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Layanan COD &amp; pengambilan barang.
              </p>
            </div>

            <div className="glass-card p-6 sm:col-span-2">
              <h2 className="type-h3 font-display tracking-wide text-[#630100] uppercase">
                Jam Operasional Layanan
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 text-xs text-neutral-600 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#630100]/10 bg-white/70 p-3.5">
                  <p className="font-semibold text-neutral-900">
                    Senin &ndash; Jumat
                  </p>
                  <p className="mt-0.5 text-neutral-500">
                    09.00 &ndash; 17.00 WIB (Online &amp; Sekretariat)
                  </p>
                </div>
                <div className="rounded-2xl border border-[#630100]/10 bg-white/70 p-3.5">
                  <p className="font-semibold text-neutral-900">
                    Sabtu &ndash; Minggu
                  </p>
                  <p className="mt-0.5 text-neutral-500">
                    Konsultasi via WhatsApp (Slow Response)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Direct WhatsApp Action Card */}
          <div className="glass-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="type-eyebrow text-[#630100]">
                Konsultasi Cepat
              </span>
              <h2 className="type-h2 font-display mt-1 tracking-wide text-neutral-900 uppercase">
                Chat Langsung dengan Admin
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                Sudah punya daftar kebutuhan korsa atau merchandise acara? Anda
                bisa langsung menyusun nota di kalkulator atau menghubungi admin
                sekarang.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              <Button
                href={waHref}
                variant="primary"
                size="xl"
                className="w-full shadow-lg shadow-[#630100]/20"
              >
                Hubungi via WhatsApp
              </Button>
              <Button
                href="/tokraf/kalkulator"
                variant="outline-soft"
                size="xl"
                className="w-full"
              >
                Susun Nota di Kalkulator
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
