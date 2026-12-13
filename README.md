# 🚗 Sagara Daily Checkup

Sistem manajemen kendaraan harian berbasis web untuk pengelolaan operasional kendaraan, driver, dan mekanik.

> **Basis frontend UTS untuk pengembangan Tugas Besar II (UAS) | Kelompok Sagara**

---

## 📸 Screenshots

| Halaman | Deskripsi |
|---------|-----------|
| Landing Page | Pilih role login (Admin / Driver / Mekanik) |
| Login | Autentikasi per role dengan validasi form |
| Admin Dashboard | Statistik sistem, chart perbaikan, aktivitas terbaru |
| Admin Kendaraan | CRUD data kendaraan + pencarian |
| Admin Generate Key | Manajemen user & key akses |
| Admin Pengajuan Perbaikan | Approve/assign mekanik ke pengajuan |
| Admin Laporan Biaya | Rekap bill perbaikan |
| Driver Dashboard | Status kendaraan & menu cepat |
| Driver Laporan Kerusakan | Buat & lihat laporan kerusakan |
| Driver Struk Bensin | Upload & manage struk BBM |
| Driver Request Towing | Ajukan permintaan derek |
| Mekanik Dashboard | Daftar pekerjaan perbaikan |
| Mekanik Detail Kerusakan | Detail + submit bill perbaikan |

---

## 🛠️ Tech Stack Saat Ini

| Layer | Teknologi |
|-------|-----------|
| **Framework** | React 19 + Vite |
| **Routing** | React Router DOM v7 |
| **UI Library** | Material UI (MUI) v9 |
| **HTTP Client** | Axios (Dummy API) + Mock data |
| **Charts** | Recharts |
| **Notifications** | React Toastify |
| **Styling** | MUI + Custom CSS (Flexbox, Grid, Media Queries) |
| **State** | React Context API + useState/useEffect |
| **Linter** | Oxlint |

### Target Tugas Besar II (UAS)

Frontend React yang dibuat saat UTS tetap digunakan. Backend lokal saat ini masih
menggunakan HTTP server Node.js dan penyimpanan `db.json`; teknologi di bawah ini
adalah pekerjaan yang harus diselesaikan untuk memenuhi spesifikasi UAS, bukan
fitur yang sudah tersedia.

| Requirement UAS | Target |
|-----------------|--------|
| Backend REST API | Express.js (atau NestJS), HTTP methods/status codes yang tepat |
| Database | PostgreSQL di Neon dengan Prisma ORM |
| Authentication | JWT dan authorization berbasis role |
| Validasi dan error | Validasi DTO, sanitization, dan error handling terpusat |
| Testing | Jest/Vitest untuk unit dan integration test |
| API documentation | Swagger/OpenAPI |
| LLM/AI | Groq, Gemini, atau provider lain melalui backend |
| Deployment | Backend Render, frontend Vercel, database Neon |

### Status terhadap Checklist UAS

| Requirement | Status di repository saat ini |
|-------------|-------------------------------|
| Frontend dari UTS | Sudah ada; halaman operasional terhubung ke API lokal |
| REST API dan CRUD | Sebagian sudah ada di API lokal, perlu dipindahkan/diterapkan pada backend UAS |
| Prisma + PostgreSQL/Neon | Belum; data API lokal tersimpan di `db.json` |
| JWT authentication/authorization | Belum; login lokal belum menerbitkan atau memvalidasi JWT |
| DTO validation dan sanitization | Validasi dasar ada di sejumlah endpoint; belum menggunakan DTO |
| Error handling | Sudah ada penanganan dasar; perlu diseragamkan pada backend UAS |
| Jest/Vitest | Belum ada test runner/test suite backend |
| Swagger/OpenAPI | Belum ada |
| LLM/AI | Belum ada; contoh API publik di frontend bukan integrasi LLM |
| CORS dan environment variables | Environment frontend tersedia; konfigurasi backend UAS perlu dibuat |
| Optimization | Perlu diterapkan dan diverifikasi pada backend dan frontend |
| Deployment production | Belum dikonfigurasi |

---

## 📁 Struktur Folder

```
src/
├── components/
│   ├── AppLayout.jsx       # Sidebar + AppBar layout (responsive)
│   ├── ProtectedRoute.jsx  # Route guard berdasarkan role
│   └── StateComponents.jsx # LoadingSkeleton, ErrorState, EmptyState
├── contexts/
│   └── AuthContext.jsx     # Global auth state (Context API)
├── data/
│   └── mockData.js         # Mock data (di-fetch via service layer)
├── pages/
│   ├── Landing.jsx         # Role selection page
│   ├── LoginPage.jsx       # Login form (dengan validasi)
│   ├── admin/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminKendaraan.jsx
│   │   ├── AdminGenerateKey.jsx
│   │   ├── AdminPengajuanPerbaikan.jsx
│   │   └── AdminLaporanBiaya.jsx
│   ├── driver/
│   │   ├── DriverDashboard.jsx
│   │   ├── DriverReport.jsx
│   │   ├── DriverBensin.jsx
│   │   └── DriverTowing.jsx
│   └── mekanik/
│       ├── MekanikDashboard.jsx
│       └── MekanikDetailKerusakan.jsx
├── services/
│   └── api.js              # Service layer (semua data di-fetch)
├── App.jsx                 # Routes + ProtectedRoute setup
├── main.jsx                # Entry point + MUI Theme + ToastContainer
└── index.css               # Global CSS, design tokens, animasi
```

---

## 🚀 Setup & Menjalankan Proyek

### Prerequisites
- Node.js >= 18
- npm >= 9

### Instalasi

```bash
# Clone repository
git clone https://github.com/[your-org]/sagara-fe.git
cd sagara-fe

# Install dependencies
npm install

# Jalankan development server
npm run dev

# Di terminal terpisah, jalankan API dummy
npm run api
```

Aplikasi akan berjalan di: **http://localhost:5173**
Dummy API autentikasi berjalan di **http://localhost:3001/api/auth/login**, dashboard di **http://localhost:3001/api/dashboard**, akun di **http://localhost:3001/api/users**, kendaraan di **http://localhost:3001/api/kendaraans**, laporan kerusakan di **http://localhost:3001/api/kerusakan**, bill perbaikan di **http://localhost:3001/api/bills**, struk bensin di **http://localhost:3001/api/bensin**, dan towing di **http://localhost:3001/api/towing**. Data disimpan di `db.json`.

Router HTTP ada di `api-server.js`; handler endpoint dipisah ke `api/vehicles.js`, `api/fuel.js`, dan `api/towing.js`. Helper database dan HTTP ada di `api/database.js` serta `api/http.js`.
Endpoint struk bensin: `GET /api/bensin?driver_id=<id>`, `POST /api/bensin`, dan `PATCH /api/bensin/<id>/cancel?driver_id=<id>`. Foto struk menerima JPEG, PNG, atau WebP hingga 1 MB.
Endpoint towing: `GET /api/towing?driver_id=<id>`, `POST /api/towing`, dan `PATCH /api/towing/<id>/cancel?driver_id=<id>`. Lokasi harus 10–300 karakter dan catatan maksimal 250 karakter.
Workflow perbaikan: `GET /api/kerusakan` (opsional `driver_id`, `mekanik_id`, `status`), `POST /api/kerusakan`, `PATCH /api/kerusakan/<id>/approve`, dan `PATCH /api/kerusakan/<id>/complete?mekanik_id=<id>`. Laporan Pending dapat dibatalkan dengan `PATCH /api/kerusakan/<id>/cancel?driver_id=<id>`. Bill menggunakan `GET /api/bills` dan `POST /api/bills`.
Manajemen akun menggunakan `GET /api/users` (opsional `search` dan `role`), `POST /api/users`, `PUT /api/users/<id>`, dan `DELETE /api/users/<id>`. Username harus unik (3–32 karakter), role harus Admin/Driver/Mekanik, dan key harus unik dengan 8 karakter alfanumerik. User yang masih terhubung dengan data operasional tidak dapat dihapus atau berpindah role.
Login menggunakan `POST /api/auth/login` dengan body `{ "role": "Driver", "username": "budi_driver", "key": "DRV98765" }`. Endpoint mengembalikan profil sesi tanpa key akses. Autentikasi ini hanya untuk demo lokal dan belum menggantikan sistem autentikasi produksi.
Dashboard admin menggunakan `GET /api/dashboard` yang mengembalikan ringkasan statistik, tren pengajuan enam bulan terakhir, dan lima aktivitas operasional terbaru dari data di `db.json`.

Untuk konfigurasi lain, salin `.env.example` ke `.env` lalu ubah `VITE_API_BASE_URL` atau `VITE_API_TARGET` sesuai kebutuhan.

### Build Production

```bash
npm run build
npm run preview
```

---

## 🔑 Akun Demo

| Role | Username | Key |
|------|----------|-----|
| Admin | `admin_sagara` | `ADM12345` |
| Driver | `budi_driver` | `DRV98765` |
| Driver | `andi_driver` | `DRV11111` |
| Mekanik | `rizki_mekanik` | `MEK22222` |
| Mekanik | `sani_mekanik` | `MEK33333` |

---

## ✅ Fitur & Spesifikasi

### Halaman (13 halaman terkoneksi)
- ✅ Landing page dengan role selector
- ✅ Login page per role (Admin, Driver, Mekanik)
- ✅ 5 halaman Admin (Dashboard, Kendaraan, Generate Key, Pengajuan Perbaikan, Laporan Biaya)
- ✅ 4 halaman Driver (Dashboard, Laporan Kerusakan, Struk Bensin, Towing)
- ✅ 2 halaman Mekanik (Dashboard, Detail Kerusakan)

### Fondasi Frontend UTS yang Sudah Tersedia
- ✅ React 19 + Vite (modern JS framework)
- ✅ React Router DOM v7 (navigasi antar halaman)
- ✅ Axios + Mock Fetch (semua data di-fetch, tidak hardcoded langsung di render)
- ✅ Material UI v9 (modern CSS component library)
- ✅ Custom CSS: Flexbox, Grid, Media Queries, CSS Variables
- ✅ Responsive Design (mobile-first, breakpoints xs/sm/md/lg)
- ✅ Semantic HTML5 (section, main, nav, article, ul/li, form, label)
- ✅ Accessibility: aria-label, aria-current, aria-live, role="alert", keyboard navigation
- ✅ Form validation client-side (login, tambah kendaraan, dll.)
- ✅ Loading state (Skeleton, Spinner)
- ✅ Error state (ErrorState component + try-catch di semua fetch)
- ✅ Empty state (EmptyState component)
- ✅ Protected routes berdasarkan role
- ✅ Toast notifications (react-toastify)
- ✅ Context API untuk global auth state
- ✅ Recharts untuk visualisasi data

---

## 👥 Pembagian Tugas Tugas Besar II (UAS)

Pembagian berikut menggunakan nama anggota yang sudah tercantum di repository.
Setiap pemilik fitur bertanggung jawab atas API REST, Prisma CRUD, validasi/
sanitization, error handling, dan test untuk fitur miliknya. Untuk memenuhi
penilaian individu, setiap anggota juga menambahkan satu use case LLM yang relevan
melalui service LLM bersama; jangan mengirim token, key, atau data sensitif ke
provider LLM.

| Anggota | Branch | Tanggung Jawab |
|---------|--------|----------------|
| Reza | `feature/reza-auth-api` | Fondasi Express, konfigurasi CORS/env, error handler, Swagger/OpenAPI, JWT + role authorization, user API; LLM: FAQ/panduan umum yang tidak memakai data akun |
| Bintang | `feature/bintang-prisma-kendaraan` | Prisma schema/migration Neon dan CRUD kendaraan; LLM: pencarian kendaraan berbasis bahasa alami |
| Nadya | `feature/nadya-dashboard` | Dashboard admin, endpoint statistik, optimasi query; LLM: ringkasan statistik tanpa data sensitif |
| Delvin | `feature/delvin-perbaikan-bill` | Workflow pengajuan/perbaikan dan bill; LLM: estimasi/ringkasan perbaikan sebagai rekomendasi, bukan penentu tagihan |
| Duhan | `feature/duhan-driver-llm` | Laporan kerusakan dan bensin; service/provider LLM bersama serta klasifikasi/ringkasan laporan kerusakan |
| Farras | `feature/farras-mekanik-towing` | Workflow mekanik dan towing, integrasi halaman frontend terkait; LLM: rekomendasi tindak lanjut perawatan/towing; koordinasi deployment Render/Vercel |

### Urutan Commit per Fitur

Commit dilakukan kecil dan fokus setelah fitur terkait selesai serta lolos test.
Gunakan Conventional Commits; contoh pesan commit yang disarankan:

| Urutan | Pemilik | Fitur | Contoh commit |
|--------|---------|-------|---------------|
| 1 | Reza | Fondasi backend, env, CORS, Swagger, error handler | `chore(api): bootstrap Express, CORS, Swagger, and error handling` |
| 2 | Bintang | Prisma schema, migration, dan koneksi Neon | `feat(db): add Prisma schema and Neon migrations` |
| 3 | Reza | Login JWT, role authorization, dan user API | `feat(auth): add JWT authentication and role authorization` |
| 4 | Bintang | CRUD kendaraan + validasi dan test | `feat(vehicles): add validated Prisma CRUD and tests` |
| 5 | Nadya | API dashboard, integrasi UI, optimasi, dan ringkasan LLM | `feat(dashboard): add admin metrics and AI summary` |
| 6 | Delvin | API perbaikan/bill, validasi, test, dan estimasi LLM | `feat(repairs): add repair and bill workflows` |
| 7 | Duhan | API laporan/bensin, test, dan klasifikasi LLM | `feat(driver): add damage and fuel workflows with AI triage` |
| 8 | Farras | API towing/mekanik dan integrasi UI | `feat(mechanic): add towing and repair workflows` |
| 9 | Semua pemilik fitur | Test unit/integrasi untuk fitur masing-masing | `test(api): cover <nama-fitur> endpoints` |
| 10 | Farras (koordinator), semua anggota review | Konfigurasi deployment Render/Vercel dan verifikasi Neon | `chore(deploy): configure production deployment` |
| 11 | Reza (koordinator), semua anggota kontribusi | Setup, dokumentasi API, laporan, screenshot, dan presentasi | `docs: document UAS setup and feature ownership` |

Jika satu fitur memerlukan beberapa commit, pecah berdasarkan perubahan yang
bermakna (misalnya `feat`, `test`, lalu `docs`) dan tetap gunakan prefix fitur
yang sama. Jangan gabungkan perubahan fitur berbeda dalam satu commit.

### Cara Branch, Commit, dan Push

Jalankan dari root repository. Ganti `<nama-branch>` dengan branch pada tabel
pembagian tugas.

```bash
# Sinkronkan branch utama, lalu buat branch fitur sendiri
git switch main
git pull origin main
git switch -c <nama-branch>

# Setelah mengerjakan satu fitur, periksa perubahan dan test
git status
npm run lint
npm run build

# Stage hanya file untuk fitur ini, kemudian commit
git add <file-yang-diubah>
git commit -m "feat(<scope>): <ringkasan fitur>"

# Kirim branch ke GitHub dan buat Pull Request ke main
git push -u origin <nama-branch>
```

Contoh untuk fitur API kendaraan:

```bash
git switch main
git pull origin main
git switch -c feature/bintang-prisma-kendaraan
# Kerjakan fitur, lalu jalankan test backend yang sudah disediakan.
git add api/vehicles.js prisma/
git commit -m "feat(vehicles): add validated Prisma CRUD and tests"
git push -u origin feature/bintang-prisma-kendaraan
```

Sebelum merge, buat Pull Request, minta minimal satu anggota melakukan review,
pastikan test/build lolos, dan selesaikan konflik dengan perubahan terbaru dari
`main`. Jangan commit file `.env` atau secret; simpan key provider/deployment di
environment variables masing-masing platform. Simpan hanya nama variabel tanpa
nilainya di `.env.example`.

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik — Tugas Besar UTS Web Programming.

© 2025 Kelompok Sagara
