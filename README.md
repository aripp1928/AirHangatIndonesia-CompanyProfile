# Air Hangat Indonesia — Company Profile & CMS

Situs **company profile + content management system (CMS)** produksi untuk **PT Air Hangat Indonesia**. Dibangun dengan **React 19 + Vite 8** di sisi frontend, **Cloudflare Workers + Static Assets** sebagai lapisan hosting/edge, dan **Supabase** (Auth, Postgres + Row Level Security, Storage) sebagai backend data. Deployment utama: **Cloudflare**; deployment lama **GitHub Pages** tetap tersedia sebagai fallback/arsip.

Aplikasi berjalan dalam dua mode yang ditentukan otomatis dari environment:

| Mode | Kondisi | Penyimpanan | Keterangan |
|------|---------|-------------|------------|
| **Produksi (Supabase)** | `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` terisi | Supabase Auth, Postgres (RLS), Storage bucket `media` | Dipakai di situs live |
| **Demo lokal** | Keduanya kosong | `localStorage` browser | Untuk pengembangan/eksplorasi tanpa backend |

---

## Fitur Utama

### Situs publik
- **Beranda editorial** — hero dengan kartu mengambang, statistik, marquee merek, kategori/solusi, cerita perusahaan, katalog unggulan, layanan, testimoni, dan jurnal terbaru.
- **Katalog produk** — 273 produk dengan pencarian langsung, chip kategori tersinkron query string (`?kategori=<slug>`), filter merek, rentang harga, rating, diskon, ketersediaan stok, dan pengurutan.
- **Detail produk** — galeri, harga & harga coret, quick specs, keunggulan, spesifikasi teknis, CTA WhatsApp, dan produk terkait.
- **Layanan, Tentang Kami, Jurnal, Detail Artikel, Kontak, Legal, dan 404** — seluruhnya dikelola dari CMS dan memakai SEO per halaman.
- **Tema aksen dinamis** — `magenta`, `biru`, `langit`, `samudra` diterapkan lewat CSS variables ke situs publik dan CMS.
- **Alih rute lama** — `/shop`, `/jasa-servis`, `/blog`, `/kontak-kami`, `/privacy-policy`.
- **Komentar artikel & formulir kontak** — tersimpan ke Supabase dan tampil di CMS setelah lolos moderasi/status baca.

### CMS Admin (`/admin`)
- **Autentikasi asli** — Supabase Auth (email + kata sandi), sesi "Ingat saya", validasi sesi berkala, ganti kata sandi sendiri, dan reset kata sandi oleh Super Admin lewat menu Pengguna.
- **RBAC 4 peran** — ditegakkan di UI, application service, **RLS Postgres**, dan Edge Function:

  | Peran | Akses |
  |-------|-------|
  | `super_admin` | Akses penuh: konten, pengguna, pengaturan situs & SEO, log aktivitas |
  | `admin` | Kelola seluruh konten, moderasi pesan/komentar, kelola editor & subscriber |
  | `editor` | Halaman (hero/tentang), jurnal miliknya (draf → ajukan), media miliknya, profil |
  | `subscriber` | Hanya profil sendiri |

- **Content workflow** — status `draft`, `published`, `scheduled` (dengan `publish_at`), `archived`; artikel draf editor diajukan untuk ditinjau sebelum diterbitkan.
- **Dashboard** — ringkasan statistik sesuai peran, pipeline publikasi, pesan terbaru, aksi cepat.
- **Konten lengkap** — Produk, Kategori, Layanan, Testimoni, Jurnal, Hero & Beranda, Tentang Kami.
- **Pesan Masuk & Komentar** — kotak masuk dua panel, cari/filter, tandai dibaca, balas email/WhatsApp/telepon; moderasi komentar (setujui/tolak/antrean/hapus).
- **Media Library** — unggah gambar (dikompres otomatis ke WebP di browser, maks. 5 MB) ke Supabase Storage `media/<user-id>/<file>`, salin URL publik, atau pilih galeri aset bawaan.
- **Pengguna** - buat/ubah/nonaktifkan/hapus akun, atur peran, atur ulang kata sandi lewat Edge Function `admin-users` (di Cloudflare melalui proxy same-origin `/api/admin-users`; service role tidak pernah menyentuh browser). Super Admin aktif terakhir dilindungi.
- **Log Aktivitas & Revisi Konten** — audit aksi penting (login, CRUD, publikasi, pengguna, pengaturan) plus riwayat revisi otomatis di Postgres.
- **Pengaturan Situs & SEO** — identitas, tema, kontak, media sosial, marketplace, dan SEO (lihat bagian SEO).

### SEO
- **Pengaturan SEO di CMS** (`/admin/pengaturan`): meta title, meta description, keywords, URL kanonis situs, gambar Open Graph/Twitter, akun Twitter/X, kode verifikasi Google Search Console, dan saklar **izinkan indeks mesin pencari** — dilengkapi pratinjau hasil pencarian.
- **Runtime** (`usePageSeo`) — setiap halaman publik memperbarui `title`, meta description/keywords, canonical, Open Graph, Twitter Card, robots, Google verification, dan JSON-LD (Organization, WebSite, BreadcrumbList, Product, Article) dari `settings.seo` + data halaman.
- **Build-time** (`scripts/prepare-pages.mjs`) - menulis blok SEO statis per rute (penting untuk crawler/WhatsApp), `sitemap.xml`, `robots.txt` (mengikuti `allowIndexing`), folder HTML per rute, `404.html`, dan `.nojekyll`. Jika env Supabase tersedia saat build, script membaca settings/artikel/produk terbaru dari Supabase; jika tidak, memakai data seed. HTML per rute ditulis sebagai `<rute>/index.html` sehingga cocok dengan `html_handling: auto-trailing-slash` di Cloudflare.
- **Noindex** untuk seluruh halaman `/admin`, `/login`, dan 404.
- Domain kanonis diatur dari `settings.seo.siteUrl` di CMS (default seed masih URL GitHub Pages; setelah pindah ke Cloudflare, ubah ke URL final Cloudflare).

---

## Teknologi

- **React 19** + **Vite 8** (route publik & admin di-*code-split*, vendor dipecah per chunk)
- **React Router 7** (nested routes, `basename` mengikuti `VITE_BASE_PATH`)
- **Cloudflare Workers + Static Assets** (`wrangler.jsonc`, `worker/index.js`, `public/_headers`, `public/_redirects`)
- **Supabase**: `@supabase/supabase-js` (Auth, Postgres + RLS, Storage, Edge Function Deno)
- **Lucide React** untuk ikon, **CSS murni** dengan design tokens & variabel tema
- **Fontsource**: Plus Jakarta Sans, DM Sans, Instrument Serif
- **ESLint 10** (flat config, `react-hooks`, `react-refresh`)

---

## Menjalankan Proyek (Lokal)

```bash
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
npm run dev               # http://localhost:5173 (mode demo jika env Supabase kosong)
npm run lint              # pemeriksaan kualitas kode
npm run build             # build produksi ke dist/ (subpath GitHub Pages)
npm run build:pages       # build + siapkan rute SPA, SEO statis, sitemap, robots (GitHub Pages)
npm run build:cloudflare  # build root `/` + route SEO + endpoint /api/admin-users (Cloudflare)
npm run preview           # pratinjau build di http://localhost:4173/AirHangatIndonesia-CompanyProfile/
npm run preview:cloudflare # pratinjau Worker + static assets secara lokal (wrangler dev)
npm run deploy:cloudflare # build Cloudflare lalu wrangler deploy (butuh login/token)
```

> `npm run dev` selalu berjalan di root (`/`). Build GitHub Pages memakai subpath `/AirHangatIndonesia-CompanyProfile/`; `build:cloudflare` otomatis memaksa `VITE_BASE_PATH=/` agar situs dilayani di root Worker/domain.

---

## Menyiapkan Produksi dengan Supabase

### 1. Buat proyek & jalankan migrasi
1. Buat proyek di [supabase.com](https://supabase.com) (catat **Project URL**, **publishable key** `sb_publishable_...`, dan **secret key** `sb_secret_...` dari Project Settings → API Keys).
2. Jalankan migrasi berurutan di **SQL Editor** (atau `supabase db push`):
   - `supabase/migrations/0001_schema.sql` — tabel, indeks, trigger `updated_at`, sinkronisasi `auth.users → profiles`, trigger audit revisi.
   - `supabase/migrations/0002_rls.sql` — helper role & RLS seluruh tabel.
   - `supabase/migrations/0003_storage.sql` — bucket publik `media` + policy baca/unggah/hapus.
   - `supabase/migrations/0004_service_role_grants.sql` — hak akses `service_role` untuk seed & Edge Function.
   - `supabase/migrations/0005_fix_profiles_grant.sql` — grant `SELECT` tabel `profiles` untuk pengguna login.

### 2. Deploy Edge Function
```bash
supabase link --project-ref <project-ref>
supabase functions deploy admin-users
# Opsional: batasi CORS ke domain produksi
supabase secrets set ALLOWED_ORIGIN=https://aripp1928.github.io
```
`admin-users` memverifikasi JWT pemanggil, memeriksa peran di tabel `profiles`, lalu memakai secret key yang tersedia otomatis di runtime Edge Function (`SUPABASE_SECRET_KEYS.default`, fallback `SUPABASE_SERVICE_ROLE_KEY`) untuk membuat/mengubah/menghapus akun Auth.

### 3. Isi `.env` lokal & seed data
Isi variabel berikut di `.env` (jangan di-commit):

```bash
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
SEED_SUPER_ADMIN_EMAIL=superadmin@airhangatindonesia.com
SEED_SUPER_ADMIN_PASSWORD=<kata-sandi-kuat-min-8-karakter>
# SEED_EXTRA_ACCOUNTS=true                  # opsional: ikut buat akun admin/editor/subscriber
```

```bash
npm run seed:dry     # validasi jumlah baris tanpa koneksi
npm run seed         # tulis 273 produk, konten, settings/SEO, halaman, dan akun super admin
# npm run seed -- --force   # timpa baris seed yang sudah ada & reset settings/pages ke seed
```

Catatan seed:
- ID memakai ID deterministik seed; `--force` melakukan upsert penuh, tanpa `--force` baris yang sudah ada dilewati.
- `settings`/`pages` selalu digabung dengan data CMS yang sudah ada (kecuali `--force`).
- Akun tambahan (`SEED_EXTRA_ACCOUNTS=true`) memakai kata sandi demo default bila env password tidak diisi — ganti setelah login pertama.
- Secret key / service role **hanya** dipakai script seed dan Edge Function, tidak pernah masuk bundle frontend. Kunci legacy `anon`/`service_role` sudah dinonaktifkan setelah migrasi ke publishable/secret key.

### 4. Deploy ke Cloudflare Workers + Static Assets (utama, paket gratis)
Arsitektur: **Cloudflare Workers** menyajikan aset statis `dist/` sekaligus endpoint edge same-origin; **Supabase** tetap menyimpan Auth, Postgres (RLS), Storage, dan Edge Function `admin-users`.

Endpoint edge di `worker/index.js`:
- `GET /api/health` - status runtime dan konfigurasi Supabase (tanpa rahasia).
- `POST /api/admin-users` - proxy terautentikasi ke Supabase Edge Function `admin-users`; hanya meneruskan JWT pengguna, tidak menyimpan service role key. Frontend memakai endpoint ini bila `VITE_ADMIN_USERS_ENDPOINT=/api/admin-users` (diatur otomatis oleh `build:cloudflare`).

Langkah deploy (setelah disetujui):
```bash
npx wrangler login                 # atau set CLOUDFLARE_API_TOKEN di environment
npm run build:cloudflare           # build root `/` + prepare-pages + _headers/_redirects ke dist/
npm run preview:cloudflare         # opsional: uji lokal Worker + static assets
npm run deploy:cloudflare          # build lalu deploy Worker `air-hangat-indonesia`
```
- Env build yang dibutuhkan: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (ambil dari `.env` lokal atau env CI). Opsional: `VITE_SEO_SITE_URL` untuk override URL kanonis saat build.
- `wrangler.jsonc` memakai `assets.html_handling: auto-trailing-slash` (sesuai canonical bertrailing slash), `not_found_handling: 404-page` (memakai `404.html`), dan `run_worker_first: ["/api/*"]`.
- URL produksi aktif: **https://air-hangat-indonesia.airhangatindonesia.workers.dev** (paket gratis). **Site URL** di `/admin/pengaturan` -> Pengaturan SEO dan **Supabase Auth Site URL / Redirect URLs** sudah diarahkan ke URL ini (GitHub Pages dan localhost tetap diizinkan). Jika memakai custom domain, ubah keduanya lalu deploy ulang agar canonical, `sitemap.xml`, dan `robots.txt` konsisten.
- Karena origin berubah, pengguna CMS perlu login ulang sekali di domain baru (sesi lama tersimpan per-origin).
- Custom domain: tambahkan domain lewat dashboard **Workers & Pages -> air-hangat-indonesia -> Settings -> Domains & Routes** (atau `routes` di `wrangler.jsonc`), aktifkan SSL gratis, lalu set `VITE_SEO_SITE_URL=https://domain-anda` dan perbarui Pengaturan SEO.

### 5. Deploy ke GitHub Pages (fallback/arsip)
Workflow `.github/workflows/deploy.yml` berjalan setiap push ke `main` (atau manual dari tab Actions):
1. Set **Repository variables/secrets** (opsional, menimpa nilai fallback):
   - Secrets: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (atau variables dengan nama sama)
   - Variable opsional: `VITE_SEO_SITE_URL` (override URL kanonis saat build)
   - Workflow menyertakan fallback URL + publishable key proyek publik, sehingga build tetap terhubung ke Supabase tanpa konfigurasi tambahan.
2. Set **Settings -> Pages -> Source: GitHub Actions**.
3. Workflow menjalankan `npm ci` -> `npm run build` -> `node scripts/prepare-pages.mjs` -> unggah `dist/`.

- **URL publik lama:** https://aripp1928.github.io/AirHangatIndonesia-CompanyProfile/
- **Repo:** https://github.com/aripp1928/AirHangatIndonesia-CompanyProfile

Catatan: build GitHub Pages tetap memakai subpath `/AirHangatIndonesia-CompanyProfile/` dan memanggil Edge Function `admin-users` langsung dari browser. Jangan hapus workflow ini sebelum situs Cloudflare terverifikasi live.

### Custom domain
1. Untuk Cloudflare, atur di dashboard Workers & Pages lalu set `VITE_SEO_SITE_URL`/Pengaturan SEO ke `https://domain-anda`.
2. Untuk GitHub Pages (opsional): set `VITE_BASE_PATH: /` di `.github/workflows/deploy.yml`, tambahkan `public/CNAME` berisi domain, dan ubah Pengaturan SEO.

---

## Environment Variables

| Variabel | Dipakai di | Wajib | Keterangan |
|----------|-----------|-------|------------|
| `VITE_SUPABASE_URL` | Frontend, prepare-pages | Produksi | Project URL Supabase |
| `VITE_SUPABASE_ANON_KEY` | Frontend, prepare-pages | Produksi | Publishable key `sb_publishable_...` (aman di browser, dilindungi RLS) |
| `VITE_BASE_PATH` | Vite build | Tidak | Default build `/AirHangatIndonesia-CompanyProfile/`; `npm run dev` tetap `/` |
| `VITE_SEO_SITE_URL` | prepare-pages | Tidak | Override URL kanonis untuk sitemap/robots/HTML statis |
| `VITE_ADMIN_USERS_ENDPOINT` | Frontend | Tidak | Bila diisi (mis. `/api/admin-users`), manajemen pengguna lewat endpoint edge same-origin; kosong = langsung Supabase Edge Function |
| `CLOUDFLARE_BASE_PATH` | `build:cloudflare` | Tidak | Override base path Cloudflare (default `/`) |
| `SUPABASE_URL` | Script seed, Worker var (`wrangler.jsonc`) | Seed / Worker | Alternatif `VITE_SUPABASE_URL`; di Worker dipakai untuk proxy `/api/admin-users` |
| `SUPABASE_SERVICE_ROLE_KEY` | Script seed | Seed | **Rahasia** — secret key `sb_secret_...` (atau alias `SUPABASE_SECRET_KEY`); jangan beri prefix `VITE_` |
| `SEED_SUPER_ADMIN_EMAIL` / `SEED_SUPER_ADMIN_PASSWORD` | Script seed | Seed | Akun super admin awal (password min. 8 karakter) |
| `SEED_EXTRA_ACCOUNTS` | Script seed | Tidak | `true` untuk membuat akun admin/editor/subscriber |
| `SEED_ADMIN_*`, `SEED_EDITOR_*`, `SEED_SUBSCRIBER_*` | Script seed | Tidak | Email/password kustom untuk akun tambahan |
| `ALLOWED_ORIGIN` | Edge Function | Tidak | Origin CORS yang diizinkan (default `*`) |

Contoh lengkap tersedia di `.env.example`.

---

## Arsitektur

Clean architecture dengan ketergantungan satu arah:

```
src/
  domain/                 # Aturan bisnis murni & kontrak
    content.js            # Bentuk state, THEMES, helper status/konten
    rbac.js               # Role, permission, aturan akses
    ContentRepository.js  # Port repositori konten
    AuthRepository.js     # Port repositori autentikasi
  application/            # Use case / orkestrasi (async)
    ContentService.js     # CRUD konten, validasi, upload media, pengaturan, SEO
    AuthService.js        # Login, sesi, manajemen pengguna, RBAC
  infrastructure/         # Adapter teknis yang dapat ditukar
    SupabaseContentRepository.js / SupabaseAuthRepository.js
    LocalStorageContentRepository.js / LocalStorageAuthRepository.js   # mode demo
    mediaStorage.js       # SupabaseMediaStorage (bucket `media`) / LocalMediaStorage
    imageCompression.js   # Kompresi gambar → WebP di browser
    supabaseClient.js     # Klien browser (anon key + storage sesi "Ingat saya")
    supabaseErrors.js     # Pesan error ramah
    container.js          # Composition root + `runtimeMode` ('supabase' | 'demo')
    seedContent.js, importedCatalog.js, seedUsers.js
  presentation/           # UI React
    components/{brand,ui,public,admin}/
    layouts/              # PublicLayout, AdminLayout
    pages/{public,admin}/
    providers/            # AuthProvider, ContentProvider, ToastProvider
    hooks/                # usePageSeo, usePageTitle, useContent, useAuth, ...
    utils/                # assetUrl (subpath), format, image, icons
  styles/                 # tokens, base, components, layout, home, pages, admin
  App.jsx, main.jsx
scripts/
  prepare-pages.mjs       # Rute SPA, SEO statis, sitemap, robots, 404.html
  build-cloudflare.mjs    # Build root `/` + endpoint /api/admin-users untuk Cloudflare
  seed-supabase.mjs       # Seed Postgres + Auth dari seedContent/seedUsers
worker/
  index.js                # Cloudflare Worker: /api/health, proxy /api/admin-users, fallback aset
public/
  _headers, _redirects    # Header keamanan/cache + redirect 301 rute lama (Cloudflare)
supabase/
  migrations/0001_schema.sql … 0005_fix_profiles_grant.sql
  functions/admin-users/index.ts
  config.toml
wrangler.jsonc            # Cloudflare Workers + Static Assets (paket gratis)
```

Alur data: `presentation → application → domain (port) ← infrastructure (Supabase/Local adapter)`. Presentasi tidak pernah menyentuh Supabase/`localStorage` secara langsung. 

### Panduan pengembangan
- **Menambah kolom/entitas**: tambahkan di `0001_schema.sql` + policy `0002_rls.sql`, lalu petakan snake_case↔camelCase di `SupabaseContentRepository.js` (dan adapter lokal + seed agar mode demo tetap jalan).
- **Menambah halaman admin**: buat halaman di `src/presentation/pages/admin/`, daftarkan rute lazy + guard permission di `App.jsx`, tambahkan menu di `AdminSidebar.jsx`, dan izin di `domain/rbac.js` bila perlu.
- **Mengganti backend**: cukup buat adapter baru yang mengimplementasikan `ContentRepository`/`AuthRepository`, lalu daftarkan di `container.js`.
- **Aset gambar**: gunakan `assetUrl()` untuk `<img>`/unduhan dan `absoluteAssetUrl()` untuk meta SEO agar tetap benar di subpath.

---

## Peta Rute

### Publik
| Rute | Halaman |
|------|---------|
| `/` | Beranda |
| `/produk` | Katalog produk (`?kategori=<slug>`) |
| `/produk/:slug` | Detail produk |
| `/layanan` | Layanan & solusi |
| `/tentang-kami` | Tentang Kami |
| `/jurnal` | Jurnal & artikel |
| `/jurnal/:slug` | Detail artikel |
| `/kontak` | Kontak (`?produk=<nama>`) |
| `/kebijakan-privasi`, `/syarat-ketentuan` | Legal |
| `*` | Halaman 404 |

Alih rute: `/shop → /produk`, `/jasa-servis → /layanan`, `/blog → /jurnal`, `/kontak-kami → /kontak`, `/privacy-policy → /kebijakan-privasi`.

### CMS
| Rute | Halaman |
|------|---------|
| `/admin/login` | Login CMS |
| `/admin` | Dashboard |
| `/admin/beranda` | Hero & Beranda |
| `/admin/tentang` | Tentang Kami |
| `/admin/testimoni` | Testimoni |
| `/admin/produk` | Produk |
| `/admin/kategori` | Kategori |
| `/admin/layanan` | Layanan |
| `/admin/jurnal` | Jurnal |
| `/admin/pesan` | Pesan Masuk |
| `/admin/komentar` | Komentar |
| `/admin/media` | Media Library |
| `/admin/pengguna` | Pengguna |
| `/admin/aktivitas` | Log Aktivitas |
| `/admin/profil` | Profil Saya |
| `/admin/pengaturan` | Pengaturan situs, tema & SEO |

---

## Tema & Desain

- **Palet root**: primer `#005CB9`, sekunder `#009FE3`, aksen `#E6007E`, latar `#F0F8FF`, teks utama `#172B4D`, teks sekunder `#64748B`, border `#DCE7F0`.
- **Empat tema aksen**: **Magenta** (default), **Biru**, **Langit**, **Samudra** — diatur dari `/admin/pengaturan` dan tersinkron ke publik + CMS.
- **Tipografi**: Plus Jakarta Sans, DM Sans, Instrument Serif italic untuk aksen.
- Dukungan `prefers-reduced-motion`, fokus keyboard, dan layout responsif.

---

## Keamanan & Operasional

- **Publishable key hanya untuk browser** dan seluruh akses data dibatasi RLS (`0002_rls.sql`); tidak ada data sensitif yang bisa diakses tanpa hak. Kunci legacy `anon`/`service_role` dan legacy JWT secret sudah dinonaktifkan/dicabut.
- **Secret key** hanya di script seed lokal, Edge Function `admin-users` (Supabase secret), dan tidak pernah di browser/Worker. Worker Cloudflare hanya mem-proxy JWT pengguna. Tidak ada env `VITE_*` rahasia; `.env.example` hanya berisi placeholder/publishable key publik.
- **Sesi** divalidasi ulang berkala dan saat tab kembali fokus; akun nonaktif/terhapus langsung keluar.
- **Upload media** dibatasi 5 MB dan tipe gambar `webp/jpeg/png/gif/svg`; objek disimpan di folder UUID milik pengunggah.
- **Error boundary & bootstrap gate** menampilkan status memuat/error yang ramah dan tombol coba lagi.
- **Rahasia** (secret key, password, access token) hanya di `.env` lokal / Supabase secrets, tidak pernah di-commit. `VITE_SUPABASE_ANON_KEY` berisi publishable key publik (dibatasi RLS) dan memang ikut ke bundle browser.
- `index.html` dan `public/robots.txt` + `public/sitemap.xml` berisi default deploy; `scripts/prepare-pages.mjs` menimpanya saat build sesuai data Supabase/seed.

---

## Mode Demo Lokal & Akun Demo

Bila env Supabase kosong, aplikasi memakai adapter `localStorage` (`ahi-cms-content-v1`, `ahi-cms-users-v1`, `ahi-cms-session-v1`). Panel akun demo hanya tampil di mode ini, dan reset data tersedia di **Pengaturan → Reset data demo**.

| Role | Email | Kata sandi |
|------|-------|------------|
| Super Admin | `superadmin@airhangatindonesia.com` | `SuperAdmin123!` |
| Admin | `admin@airhangatindonesia.com` | `Admin12345!` |
| Editor | `editor@airhangatindonesia.com` | `Editor123!` |
| Subscriber | `subscriber@airhangatindonesia.com` | `Subscriber123!` |

Di mode Supabase, kata sandi diatur lewat `SEED_SUPER_ADMIN_PASSWORD` (dan env password tambahan) atau menu **Pengguna**.

---

## Lisensi & Atribusi

Nama merek, logo, dan gambar produk adalah milik pemiliknya masing-masing. Proyek ini dibuat untuk kebutuhan company profile PT Air Hangat Indonesia.
