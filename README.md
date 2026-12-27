# Ngulik Web

Frontend React untuk **Ngulik**, marketplace jasa IT oleh mahasiswa. Repository ini terpisah dari backend `0003_Ngulik_PWS`.

## Teknologi

- React + Vite
- React Router
- Tailwind CSS
- `fetch` untuk REST API
- Vitest + Testing Library untuk test komponen

## Menjalankan di lokal

1. Jalankan `npm install`.
2. Salin `.env.example` menjadi `.env`.
3. Pastikan `VITE_API_URL` mengarah ke backend ditambah `/api`, contoh:
   ```env
   VITE_API_URL=https://0003-ngulik-pws.vercel.app/api
   ```
4. Jalankan `npm run dev` dan buka URL yang ditampilkan Vite.
5. Jalankan test dan production build:
   ```bash
   npm test
   npm run build
   ```

## Halaman dan hak akses

| Route | Akses | Fungsi |
|---|---|---|
| `/` | Publik | Beranda Ngulik |
| `/jasa` | Publik | Daftar, cari, filter, detail jasa, dan portofolio penyedia; penyedia pemilik dapat CRUD jasa |
| `/portofolio` | Publik | Daftar, cari, detail portofolio; penyedia pemilik dapat CRUD portofolio |
| `/pesanan` | `klien`, `penyedia` | Pesanan terkait, pencarian/filter, detail, dan aksi status sesuai role |
| `/milestone` | `klien`, `penyedia` | Milestone terkait, pengajuan, persetujuan/revisi, dan kelola sesuai role |
| `/ulasan` | `klien` | Ulasan untuk pesanan milik klien yang berstatus `selesai` |
| `/login`, `/register` | Publik | Autentikasi dan pendaftaran |
| `/klien`, `/penyedia` | Sesuai role | Dashboard masing-masing role |

Backend tetap menjadi penegak otorisasi. Menu dan route frontend hanya membatasi tampilan.

## Perilaku API client

- Semua endpoint mengikuti `openapi.json` backend; field dan response tidak dikarang.
- Access token kedaluwarsa memicu `/refresh` sekali dengan mekanisme single-flight, lalu request diulang sekali.
- Jika refresh gagal, sesi dibersihkan dan pengguna diarahkan ke login.
- Logout memanggil `/logout` dan membersihkan token lokal.
- Setiap halaman memiliki state loading, kosong, dan error. Form memakai modal validasi, hapus memakai konfirmasi, dan daftar mendukung pencarian debounce serta pagination.

## Asisten mencari jasa

- Widget **Asisten Ngulik** tersedia di semua halaman dan dapat membuka detail jasa melalui `/jasa?service=<id>`.
- Frontend mengirim `POST /chat` dengan body `{ "message": "..." }`; response berupa `{ "reply": "...", "services": [...] }`.
- Secara default endpoint mengikuti `VITE_API_URL`. Jika backend chat dipisah, atur `VITE_CHAT_API_URL` sebagai base URL backend ditambah `/api`.
- Backend memerlukan `GEMINI_API_KEY` untuk Google Gemini; API key tetap berada di server dan tidak diekspos ke browser.

## Audit UI/UX browser

Selain test unit, frontend telah diuji dengan Chromium headless menggunakan response API tiruan (tanpa mengubah data Supabase). **16 skenario lulus**, mencakup:

- Beranda desktop dan HP tanpa horizontal overflow.
- Menu hamburger HP, direct URL login/register, dan guard route per role.
- Detail jasa beserta portofolio penyedia serta detail portofolio.
- Validasi dan create jasa/pesanan/ulasan.
- Search, konfirmasi hapus, perubahan status order, dan persetujuan milestone.
- State loading, empty, error, serta tombol coba lagi.
- Register, login, logout, dan pembersihan sesi lokal.
- Console error pada alur normal: tidak ditemukan.

Perbaikan UI yang ditemukan audit: favicon 404 dihapus dengan favicon SVG, validasi form memakai pesan Indonesia yang konsisten, dan navbar HP dirapikan dengan menu hamburger.

## Deployment Vercel

`vercel.json` berisi rewrite SPA agar direct URL React Router tidak kembali 404. Set environment variable `VITE_API_URL` di proyek Vercel, lalu deploy dari branch yang berisi perubahan ini.

## Catatan keamanan dan aturan bisnis

- Jangan menulis password, token, JWT secret, `POSTGRES_URL`, atau isi `.env` ke repository.
- Harga order diambil backend dari Service, bukan dari form.
- Transisi status order dan milestone divalidasi backend.
- Order hanya dapat `selesai` jika minimal satu milestone ada dan semuanya `disetujui`.
- Data yang memiliki turunan tidak boleh dihapus sembarangan; backend mengembalikan `409`.
- Joki tugas akademik dilarang.

## Catatan progres

- Auth, route per role, refresh token, dan logout sudah tersedia.
- UI/UX bersama dan test komponen sudah ditambahkan.
- Halaman Jasa, Portofolio, Pesanan, Milestone, dan Ulasan telah dibuat mengikuti OpenAPI.
- Detail jasa menampilkan portofolio penyedia melalui endpoint yang sudah ada.
- Test lokal terakhir: **15 test lulus**; production build berhasil; `npm audit` penuh: **0 vulnerabilities**.
- Perubahan belum di-commit, di-push, atau di-deploy oleh agent.
