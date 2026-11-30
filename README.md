# HIMATIKA

Repository ini khusus untuk aplikasi frontend HIMATIKA. Backend akan
dikelola di repository terpisah.

## Struktur repository

```text
frontend/  Aplikasi Next.js, dokumentasi frontend, dan kontrak OpenAPI
PRD-HIMATIKA.md
AGENTS.md
```

### Analisis kondisi proyek

- Frontend menggunakan Next.js App Router, React, TypeScript, Tailwind CSS,
  dan ESLint. Halaman publik, dashboard admin, dan modul TOKRAF berada di
  `frontend/src/`.
- Route `frontend/src/app/api/` adalah route handler Next.js untuk login,
  logout, dan proxy/BFF ke API. Ini bagian dari frontend, bukan layanan backend
  terpisah.
- Kontrak endpoint backend berada di
  [`frontend/openapi/himatika_openapi.yaml`](./frontend/openapi/himatika_openapi.yaml).
  Implementasi server dikelola di
  [repository backend terpisah](https://github.com/lanjib13/himatika).
- Sebagian fitur TOKRAF masih menggunakan data demo di `localStorage`; backend
  perlu menyediakan endpoint dan otorisasi sebelum fitur tersebut siap
  digunakan secara produksi.

Catatan kondisi sebelum/sesudah konfigurasi dan langkah menjalankan lokal ada
di [`DEVELOPMENT-SETUP.md`](./DEVELOPMENT-SETUP.md).

## Menjalankan frontend

```powershell
Set-Location frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Panduan lengkap dan pemeriksaan tersedia di
[`frontend/README.md`](./frontend/README.md). Atur `HIMATIKA_API_URL` di
`frontend/.env.local` agar menunjuk ke backend yang dijalankan dari repository
terpisah.
