# Air Hangat Indonesia — Company Profile & CMS

Aplikasi web **company profile + content management system (CMS)** untuk **PT Air Hangat Indonesia**, dibangun ulang dari nol sebagai SPA modern dengan **React 19 + Vite 8** dan **clean architecture**. Fokusnya bukan menyalin tampilan situs lama, melainkan menghadirkan pengalaman premium yang segar, profesional, dan mudah dikelola.

## Fitur Utama

### Situs publik
- **Beranda editorial** — hero dengan kartu visual mengambang, statistik pencapaian, marquee merek, solusi/kategori, cerita perusahaan, katalog unggulan dengan tab, layanan, testimoni, dan jurnal terbaru.
- **Katalog produk** — 273 produk dengan pencarian langsung (fuzzy + autocomplete), chip kategori, filter merek, dan popover **Filter** untuk rentang harga, rating, diskon, serta ketersediaan stok; ditambah pengurutan rekomendasi/terlaris/termurah/termahal/terbaru/rating. Chip kategori tersinkron ke query string (`?kategori=<slug>`).
- **Detail produk** — galeri visual bertema, harga & harga coret, quick specs, keunggulan, spesifikasi teknis, kategori terkait, CTA WhatsApp, dan produk terkait.
- **Layanan** — kartu layanan end-to-end, alur kerja 4 langkah, jaminan layanan, dan FAQ.
- **Tentang Kami** — cerita perusahaan, pita statistik, visi & misi, nilai perusahaan, serta galeri foto instalasi.
- **Jurnal** — artikel unggulan, pencarian, filter kategori, dan daftar artikel.
- **Detail artikel** — hero gelap, cover, artikel panjang yang nyaman dibaca, tag, aside sticky, berbagi WhatsApp, dan artikel terkait.
- **Kontak** — formulir yang tersimpan ke kotak masuk CMS, dukungan `?produk=<nama>` untuk menanyakan produk tertentu, kartu kontak cepat, detail kantor, dan peta ilustratif.
- **Legal & 404** — Kebijakan Privasi, Syarat & Ketentuan, dan halaman 404 yang tetap mengarahkan pengunjung ke tujuan berguna.
- **Tema aksen dinamis** — `magenta`, `biru`, `langit`, dan `samudra` diterapkan lewat CSS variables ke situs publik maupun CMS.
- Semua rute lama (`/shop`, `/jasa-servis`, `/blog`, `/kontak-kami`, `/privacy-policy`) dialihkan ke rute baru.

### CMS Admin (`/admin`)
- **Autentikasi & RBAC** — login dengan sesi tersimpan dan dukungan "Ingat saya", perlindungan rute, serta 4 role: **Super Admin** (akses penuh), **Admin** (konten & akun terbatas), **Editor** (halaman, jurnal, media), dan **Subscriber** (hanya profil sendiri). Menu dan aksi menyesuaikan izin masing-masing role.
- **Dashboard** — ringkasan statistik sesuai role, pipeline publikasi, sebaran pengguna, pesan terbaru, aksi cepat, dan artikel terbaru.
- **Hero & Beranda** — sunting pesan utama, tombol aksi, visual, kartu mengambang, dan angka pencapaian dengan pratinjau langsung.
- **Tentang Kami** — kelola cerita, visi, misi, foto, nilai, dan statistik.
- **Testimoni** — tambah, sunting, hapus, atur rating, warna avatar, dan status tayang/draf.
- **Produk** — tabel 273 produk dengan pencarian, filter kategori & status, drawer editor lengkap (harga, label, gambar, spesifikasi, keunggulan, penempatan).
- **Kategori** — kartu visual bertema dengan jumlah produk, status tampil di beranda, dan editor drawer.
- **Layanan** — kelola layanan, ikon, ringkasan, detail, poin keunggulan, dan status.
- **Jurnal** — tulis/sunting artikel, kategori, penulis, tanggal, estimasi baca, gambar, ringkasan, isi, artikel unggulan, dan status.
- **Pesan Masuk** — kotak masuk dua panel, cari/filter, tandai dibaca, balas via email/WhatsApp/telepon, dan hapus.
- **Komentar** — moderasi komentar artikel (setujui, tolak, kembalikan ke antrean, hapus) dengan filter status dan artikel.
- **Media Library** — kelola aset gambar, unggah dari perangkat (dikompres otomatis ke WebP), cari, dan salin tautan.
- **Pengguna** — kelola akun CMS, role, status aktif/nonaktif, dan atur ulang kata sandi sesuai izin.
- **Log Aktivitas** — jejak audit aksi penting (login, perubahan konten, pengguna, pengaturan) dengan pencarian dan filter.
- **Profil Saya** — ubah nama, kontak, bio, dan kata sandi akun sendiri.
- **Pengaturan** — identitas perusahaan, tema warna, kontak & lokasi, media sosial, kanal marketplace, serta reset seluruh data demo.
- **Penyimpanan lokal** — seluruh perubahan disimpan di `localStorage` browser (`ahi-cms-content-v1`, `ahi-cms-users-v1`, `ahi-cms-session-v1`) dan langsung tercermin di situs publik. Tidak ada backend yang diperlukan.

## Teknologi

- **React 19** + **Vite 8**
- **React Router 7** (nested routes)
- **Lucide React** untuk ikon
- **CSS murni** dengan design tokens & variabel tema (tanpa framework CSS)
- **Fontsource**: Plus Jakarta Sans (display), DM Sans (body), Instrument Serif (aksen italic)
- **ESLint 10** dengan flat config, `react-hooks`, dan `react-refresh`

## Menjalankan Proyek

```bash
npm install
npm run dev       # server pengembangan di http://localhost:5173
npm run build     # build produksi ke dist/
npm run preview   # pratinjau hasil build
npm run lint      # pemeriksaan kualitas kode
```

## Deploy Gratis (GitHub Pages)

Situs ini ter-deploy otomatis ke GitHub Pages melalui workflow `.github/workflows/deploy.yml` setiap kali branch `main` di-push.

- **URL publik:** https://muhammadrobitzainulhaq.github.io/
- **Repo:** https://github.com/muhammadrobitzainulhaq/muhammadrobitzainulhaq.github.io
- **Build:** `npm ci` → `npm run build` → `node scripts/prepare-pages.mjs` (membuat `404.html`, `.nojekyll`, dan folder rute agar tautan dalam tetap HTTP 200) → deploy artefak `dist/`.
- **Deploy manual:** push ke `main` atau jalankan workflow **Deploy ke GitHub Pages** dari tab Actions.

## Arsitektur

Proyek mengikuti **clean architecture** dengan ketergantungan satu arah:

```
src/
  domain/                 # Entitas, aturan bisnis, kontrak repositori, tema, RBAC
    content.js            # Bentuk state konten, seed helpers, THEMES, helper murni
    rbac.js               # Role, permission, dan aturan akses murni
    ContentRepository.js  # Port repositori konten (load/save/reset)
    AuthRepository.js     # Port repositori autentikasi (users/session)
  application/            # Use case / orkestrasi
    ContentService.js     # Operasi CRUD konten, validasi, persistensi
    AuthService.js        # Login, sesi, manajemen pengguna, log aktivitas
  infrastructure/         # Detail teknis yang dapat diganti
    seedContent.js        # Data awal situs (termasuk katalog 273 produk)
    seedUsers.js          # Akun demo & kredensial awal
    LocalStorageContentRepository.js
    LocalStorageAuthRepository.js
    container.js          # Komposisi dependensi
  presentation/           # UI (React)
    components/
      brand/              # BrandLogo, WhatsAppIcon
      ui/                 # Button, ProductCard, ArticleCard, dll.
      public/             # Header, Footer, Hero, CTA, dll.
      admin/              # Shell, Drawer, Field, Toggle, ImagePicker, dll.
    layouts/              # PublicLayout, AdminLayout
    pages/
      public/             # Halaman situs publik
      admin/              # Halaman CMS
    providers/            # ContentProvider, ToastProvider
    hooks/                # useContent, useToast, usePageTitle, useReveal, ...
    utils/                # format.js, icons.js, image.js (di dalam presentation/)
  styles/                 # tokens, base, components, layout, home, pages, admin
  App.jsx                 # Definisi rute
  main.jsx                # Entry point
public/
  images/                 # Aset gambar produk, proyek, merek, marketplace, logo & favicon
```

Alur data: `presentation → application (ContentService/AuthService) → domain (ContentRepository/AuthRepository port) ← infrastructure (LocalStorage*Repository)`. Presentasi tidak pernah menyentuh `localStorage` secara langsung.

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
| `/kebijakan-privasi` | Kebijakan Privasi |
| `/syarat-ketentuan` | Syarat & Ketentuan |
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
| `/admin/pengaturan` | Pengaturan & tema |

## Tema & Desain

- **Palet root**: primer `#005CB9`, sekunder `#009FE3`, aksen `#E6007E`, latar `#F0F8FF`, teks utama `#172B4D`, teks sekunder `#64748B`, border `#DCE7F0`, dan gradien merek `linear-gradient(135deg, #005CB9, #009FE3)`.
- **Empat tema aksen**: **Magenta** (default, `#E6007E`), **Biru** (`#005CB9`), **Langit** (`#009FE3`), dan **Samudra** (`#0B3B75`) — dapat diganti langsung dari `/admin/pengaturan` dan tersinkron ke situs publik maupun CMS.
- **Tone kategori & avatar** memakai palet biru–sian–magenta (biru langit, biru primer, sian, indigo, abu kebiruan, magenta, merah muda).
- Tipografi editorial: Plus Jakarta Sans, DM Sans, dan Instrument Serif italic untuk aksen.
- Komponen besar dengan radius lembut, tombol pill, bayangan halus, dan dukungan `prefers-reduced-motion`.

## Akun Demo CMS

| Role | Email | Kata sandi |
|------|-------|------------|
| Super Admin | `superadmin@airhangatindonesia.com` | `SuperAdmin123!` |
| Admin | `admin@airhangatindonesia.com` | `Admin12345!` |
| Editor | `editor@airhangatindonesia.com` | `Editor123!` |
| Subscriber | `subscriber@airhangatindonesia.com` | `Subscriber123!` |

## Catatan CMS Demo

- Autentikasi, RBAC, dan seluruh konten berjalan **lokal di browser** (tanpa backend) dan disimpan di `localStorage`. Cocok untuk demo, prototipe, dan pengelolaan konten lokal.
- Data awal dapat dikembalikan kapan saja melalui **Pengaturan → Reset ke data awal** (termasuk akun demo).
- Gambar dapat dipilih dari galeri aset bawaan, ditempel sebagai URL, atau diunggah dari perangkat (dikompres otomatis menjadi WebP/data URL di browser).
- Konten berstatus **Draf** tidak ditampilkan di situs publik. Testimoni berstatus draf juga disembunyikan.
- Untuk produksi, ganti `LocalStorageContentRepository` dan `LocalStorageAuthRepository` dengan adapter backend (REST/GraphQL/CMS headless) tanpa mengubah lapisan presentasi maupun use case.

## Lisensi & Atribusi

Nama merek, logo, dan gambar produk adalah milik pemiliknya masing-masing. Proyek ini dibuat untuk kebutuhan company profile PT Air Hangat Indonesia.
