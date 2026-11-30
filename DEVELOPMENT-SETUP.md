# Konfigurasi Development Frontend dan Backend Terpisah

Dokumen ini mencatat cara menjalankan frontend dan backend secara terpisah
untuk development lokal. Backend berada di
[repository HIMATIKA](https://github.com/lanjib13/himatika), bukan di dalam
repository frontend ini.

## Sebelum konfigurasi

- Frontend menggunakan Next.js dan sudah memiliki proxy same-origin di
  `/api/v1/*`. Browser mengakses proxy tersebut, lalu route handler Next.js
  meneruskan request ke backend.
- `frontend/.env.example` sudah menetapkan URL default
  `http://localhost:5000/api/v1`, tetapi `frontend/.env.local` belum ada.
- Backend perlu di-clone tersendiri. File `.env` lokal pada checkout backend
  berisi variabel Supabase, PostgreSQL, dan server; nilainya tidak dimasukkan
  ke dokumentasi atau Git.
- Backend mendengarkan pada port `5000`, tetapi `CORS_ORIGIN` lokal masih
  menggunakan wildcard `*`.
- Backend memuat Swagger dari `docs/himatika_openapi.yaml`, tetapi file
  tersebut belum tersedia di checkout backend sehingga server gagal start.
- Dependensi backend belum terpasang.

## Sesudah konfigurasi

- Dibuat `frontend/.env.local` dengan
  `HIMATIKA_API_URL=http://localhost:5000/api/v1`. Variabel ini hanya dibaca di
  server Next.js, tidak diberi prefix `NEXT_PUBLIC_`, dan tidak dikirim ke
  browser.
- File `.env` pada checkout backend tetap menyimpan konfigurasi rahasia milik
  mesin lokal.
  `PORT=5000` dan `NODE_ENV=development` dipertahankan; `CORS_ORIGIN` diubah
  menjadi `http://localhost:3000`.
- `.env.example` di repository backend juga menggunakan origin lokal eksplisit
  agar setup baru konsisten.
- Spesifikasi OpenAPI yang sama dengan frontend disalin ke
  `docs/himatika_openapi.yaml` di repository backend. Jaga kedua salinan tetap
  sinkron saat kontrak API berubah.
- Dependensi backend dipasang dari lockfile dengan `npm ci`.
- Prisma Client dibuat dengan `npm run db:generate`.
- Health check backend `GET /api/v1/health` berhasil pada port `5000`, termasuk
  pemeriksaan CORS untuk origin `http://localhost:3000`.
- Request end-to-end melalui frontend
  `http://localhost:3127/api/v1/health` berhasil diteruskan ke backend.
- Form admin sekarang menerima username dan meneruskan autentikasi ke backend;
  mode login demo hardcoded development dihapus.
- Kontrak OpenAPI dan tipe API frontend sekarang menerima `username` untuk
  login, sambil tetap mendokumentasikan dukungan `email` untuk kompatibilitas.
- Akun Supabase Auth tetap dipakai sebagai identitas/UUID yang ditautkan ke
  tabel `admin`; kata sandi login aplikasi berasal dari `ADMIN_HIMA_PASSWORD`
  dan `ADMIN_TOKRAF_PASSWORD`, lalu disimpan sebagai hash scrypt di database.
- Setelah migrasi database, tautkan kedua UUID akun Supabase lewat
  `npm run admin:provision -- <EMAIL_HIMA> <EMAIL_TOKRAF>` dari root checkout
  repository backend. Script mencari atau membuat identitas Auth berdasarkan
  email, lalu mengisi username/role/hash dari `.env`.
- Script provisioning membuat `ADMIN_JWT_SECRET` acak jika belum ada; pertahankan
  nilainya agar token sesi tetap dapat diverifikasi setelah backend dimulai ulang.
- Tidak ada migrasi database yang dijalankan. Pastikan variabel Supabase dan
  database di `.env` backend mengarah ke layanan yang benar sebelum menjalankan
  endpoint yang memerlukan data.

## Menjalankan lokal

Jalankan backend dan frontend di dua terminal terpisah:

```powershell
npm run dev
```

Jalankan perintah backend dari root checkout repository backend.

```powershell
Set-Location frontend
npm run dev
```

- Frontend: `http://localhost:3000`
- Health API: `http://localhost:5000/api/v1/health`
- Dokumentasi API: `http://localhost:5000/api-docs`

Request dari browser melewati proxy Next.js, sehingga koneksi frontend ke
backend bersifat server-to-server. `CORS_ORIGIN` membatasi origin untuk
request browser langsung; ubah ke origin frontend production saat deployment.

## File environment dan keamanan

- `frontend/.env.local` dan `.env` pada checkout backend adalah konfigurasi
  lokal dan tidak boleh di-commit.
- Gunakan `frontend/.env.example` serta `.env.example` di repository backend
  sebagai template.
- Jangan menaruh `SUPABASE_SERVICE_ROLE_KEY`, password database, atau token
  admin pada variabel `NEXT_PUBLIC_*`.
- Untuk deployment, atur `HIMATIKA_API_URL` ke base URL backend production
  lengkap dengan prefix `/api/v1`, dan atur `CORS_ORIGIN` ke origin frontend
  production yang spesifik.
