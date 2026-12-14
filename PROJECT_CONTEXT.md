# Project Context — Aplikasi Pengajuan Bantuan Pendidikan

Dokumen ini menjelaskan seluruh konteks project secara teknis: arsitektur, keputusan desain, kesulitan yang ditemui, dan hal-hal yang perlu diperhatikan saat membaca kode. Dibuat sebagai referensi bagi siapapun yang ingin memahami project ini secara menyeluruh.

---

## 1. Latar Belakang Project

Project ini adalah take home test dengan deadline 24 jam. Kasusnya: sebuah sekolah dengan 1.000+ siswa menjalankan program bantuan biaya pendidikan secara manual menggunakan Microsoft Excel. Prosesnya:

1. Siswa mengumpulkan dokumen (termasuk SKTM)
2. Siswa menyerahkan ke operator sekolah
3. Operator input data ke Excel
4. Asesor menilai secara manual
5. Yang direkomendasikan dilanjutkan ke survei rumah
6. Hasil survei menentukan keputusan akhir

Masalah utama: rawan kesalahan input, penilaian tidak konsisten, tidak ada visibilitas status.

Solusinya: aplikasi web multi-role yang mendigitalisasi seluruh alur tersebut.

---

## 2. Tech Stack

| Layer | Teknologi | Alasan Dipilih |
|---|---|---|
| Backend | Go + Gin | Performa tinggi, kode eksplisit, cocok untuk REST API |
| ORM | GORM | AutoMigrate memudahkan setup, mempercepat development |
| Database | PostgreSQL | Relasional, mendukung JSONB untuk score details |
| Frontend | React + Vite + TypeScript | Type safety, build tool modern |
| Styling | Tailwind CSS | Utility-first, cepat prototipe UI |
| Auth | JWT (stateless, 24 jam) | Cukup untuk demo, tidak perlu refresh token |
| Containerization | Docker + Docker Compose | Setup satu perintah untuk reviewer |

---

## 3. Struktur Project

```
ARM_Solusi/
├── backend/
│   ├── cmd/server/main.go              ← entry point, auto-migrate, seed flag
│   ├── internal/
│   │   ├── config/config.go            ← load .env, koneksi DB
│   │   ├── middleware/
│   │   │   ├── auth.go                 ← JWT middleware + RequireRole
│   │   │   └── cors.go                 ← CORS config
│   │   ├── models/                     ← GORM struct definitions
│   │   │   ├── user.go
│   │   │   ├── application.go          ← juga berisi StudentProfile
│   │   │   ├── document.go
│   │   │   └── assessment.go           ← juga berisi SurveyResult
│   │   ├── handlers/                   ← HTTP handler (thin layer)
│   │   │   ├── auth_handler.go
│   │   │   ├── application_handler.go
│   │   │   ├── document_handler.go
│   │   │   └── dashboard_handler.go
│   │   ├── services/                   ← business logic
│   │   │   ├── auth_service.go         ← register, login, JWT generate
│   │   │   ├── application_service.go  ← state machine, semua flow utama
│   │   │   └── scoring_engine.go       ← auto-scoring 6 kriteria
│   │   ├── repository/                 ← KOSONG (lihat penjelasan di bawah)
│   │   └── routes/routes.go            ← semua route registration
│   ├── seeds/seed.go                   ← 25 siswa + 3 staff user
│   ├── uploads/                        ← folder simulasi file storage
│   ├── Dockerfile
│   ├── .env.example
│   ├── go.mod
│   └── go.sum
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                 ← reusable: Badge, Toast, ScoreBar, dll
│   │   │   └── layout/                 ← AppLayout, Sidebar, ProtectedRoute
│   │   ├── pages/
│   │   │   ├── auth/LoginPage.tsx
│   │   │   ├── siswa/                  ← Dashboard + Form multi-step
│   │   │   ├── operator/               ← List pengajuan + verifikasi
│   │   │   ├── asesor/                 ← List + Assessment page
│   │   │   ├── admin/                  ← Dashboard statistik + Survey + List
│   │   │   └── shared/                 ← ApplicationDetailPage (dipakai semua role)
│   │   ├── services/api.ts             ← axios instance + semua API calls
│   │   ├── context/AuthContext.tsx     ← global auth state
│   │   ├── hooks/useApplicationList.ts ← custom hook untuk fetch list
│   │   ├── types/index.ts              ← semua TypeScript interfaces
│   │   └── utils/helpers.ts            ← format currency, date, label mapper
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts                  ← proxy /api → localhost:8080
│
├── docker-compose.yml                  ← production (3 service)
├── docker-compose.dev.yml              ← development (DB only)
├── README.md
└── SYSTEM_DESIGN.md
```

---

## 4. Penjelasan Folder Kosong

### `backend/internal/repository/`
Folder ini **sengaja dibuat** mengikuti clean architecture pattern (Handler → Service → Repository → DB), tapi tidak diisi karena waktu terbatas. Saat ini query database ditulis langsung di `services/` menggunakan GORM. Untuk production, semua query seharusnya dipindah ke repository layer agar mudah di-mock saat testing.

### `backend/uploads/`
Hanya berisi `.gitkeep` agar folder ter-commit ke git. Folder ini digunakan sebagai simulasi file storage saat upload dokumen. Di production seharusnya diganti dengan object storage (MinIO / AWS S3).

### `frontend/src/components/forms/`
Dibuat di awal setup tapi tidak diisi karena form langsung ditulis di dalam halaman masing-masing (inline). Untuk production yang lebih besar, komponen form bisa diekstrak ke sini.

---

## 5. Kenapa User ID Bukan Angka 1?

Staff user (admin, operator, asesor) menggunakan UUID yang "cantik":
- Admin: `00000000-0000-0000-0000-000000000001`
- Operator: `00000000-0000-0000-0000-000000000002`
- Asesor: `00000000-0000-0000-0000-000000000003`

**Alasan teknis menggunakan UUID:**
1. Kolom `id` di semua tabel bertipe `uuid` bukan `integer` — ini keputusan arsitektur dari awal
2. UUID tidak bisa ditebak, lebih aman untuk API endpoint (`/applications/1` mudah ditebak, UUID tidak)
3. Tidak ada masalah collision kalau data digabung dari beberapa sumber
4. Best practice untuk aplikasi web modern

**Kenapa staff pakai UUID yang predictable?**
Murni untuk kemudahan seed data — di `seed.go`, UUID staff di-hardcode agar bisa direferensikan saat membuat assessment (assessor_id) dan survey_result (admin_id) tanpa perlu query database dulu.

Siswa menggunakan UUID random yang di-generate otomatis oleh GORM via `BeforeCreate` hook.

---

## 6. Alur State Machine Pengajuan

Ini bagian terpenting dari business logic. Setiap pengajuan punya status yang berjalan satu arah:

```
DRAFT → SUBMITTED → UNDER_REVIEW → RECOMMENDED → APPROVED
                         └─────────────────────────→ REJECTED
                                   └──────────────→ REJECTED
```

Transisi dijaga ketat di `application_service.go`:
- Hanya `DRAFT` yang bisa di-submit
- Hanya `SUBMITTED` yang bisa di-verify operator
- Hanya `UNDER_REVIEW` yang bisa di-assess asesor
- Hanya `RECOMMENDED` yang bisa di-survey admin

Kalau ada request transisi yang tidak valid, service mengembalikan error dan HTTP 400.

---

## 7. Auto-Scoring Engine

File: `backend/internal/services/scoring_engine.go`

Ini fitur utama yang membedakan solusi ini dari CRUD biasa. Setiap kali pengajuan dibuat, skor dihitung otomatis berdasarkan 6 kriteria:

| Kriteria | Bobot | Logika |
|---|---|---|
| Penghasilan total keluarga | 35% | < 500rb = 100 poin, makin tinggi makin rendah |
| Jumlah tanggungan | 20% | ≥ 6 orang = 100 poin |
| Kepemilikan aset | 15% | Punya mobil = 10 poin, motor = 50, tidak = 100 |
| Kondisi bangunan | 15% | Tidak permanen = 100, permanen = 20 |
| Sumber air | 10% | Air lainnya = 100, sumur = 70, PDAM = 30 |
| SKTM | 5% | Ada = 100, tidak = 0 |

Skor final = weighted sum dari semua komponen (0-100). Disimpan sebagai JSONB di tabel `assessments` kolom `score_details`.

**Kategori:**
- 70-100 → Prioritas Tinggi (high)
- 40-69 → Perlu Review (medium)
- 0-39 → Prioritas Rendah (low)

**Penting:** `score_details` disimpan sebagai `string` di Go model (tipe `string` dengan tag `gorm:"type:jsonb"`), bukan struct. Ini menyebabkan satu issue di frontend — saat dirender, nilainya adalah JSON string bukan object. Solusinya: di frontend selalu parse dulu: `typeof score_details === 'string' ? JSON.parse(score_details) : score_details`.

---

## 8. Kesulitan yang Ditemui Selama Development

### 8.1 Docker — Go Version Mismatch
**Masalah:** `go.mod` menggunakan Go 1.27 (versi lokal), tapi Docker image hanya tersedia sampai Go 1.24. Dependency `gin-contrib/cors` versi terbaru juga memerlukan Go 1.26+.

**Solusi:** Tambahkan `ENV GOTOOLCHAIN=auto` di Dockerfile agar Go 1.24 bisa otomatis download toolchain yang lebih baru saat build.

```dockerfile
ENV GOTOOLCHAIN=auto
RUN go mod download  # akan download go1.26.x otomatis
```

### 8.2 Halaman Detail Kosong (White Screen)
**Masalah:** Halaman `/operator/applications/:id` menampilkan layar putih kosong tanpa error.

**Root cause 1:** `useState` dan `useEffect` tidak diimport di `ApplicationDetailPage.tsx` — file ada tapi React crash saat render.

**Root cause 2:** `score_details` dari backend adalah JSON string, tapi kode frontend memanggil `Object.entries()` langsung pada string. Ini menyebabkan React crash tanpa pesan error yang jelas di UI.

**Fix:**
```tsx
// Selalu parse dulu sebelum Object.entries()
const details = typeof assessment.score_details === 'string'
  ? JSON.parse(assessment.score_details)
  : assessment.score_details
Object.entries(details)...
```

**Root cause 3:** `.catch(() => navigate(-1))` di useEffect menyebabkan halaman langsung navigate back bahkan saat loading belum selesai. Diganti dengan error state yang menampilkan pesan.

### 8.3 Vite Port Conflict
**Masalah:** Vite default port 5173 sudah dipakai, Vite otomatis pindah ke 5174. CORS backend hanya allow 5173.

**Solusi:** Tambahkan port 5174 ke `AllowOrigins` di `cors.go`.

### 8.4 TypeScript `baseUrl` Deprecated
**Masalah:** `tsconfig.app.json` menggunakan `baseUrl` + `paths` untuk alias `@/*`, menyebabkan warning di IDE karena deprecated di TypeScript 5.6+.

**Solusi:** Hapus `baseUrl` dan `paths` karena tidak ada satupun file di project yang benar-benar menggunakannya.

### 8.5 `noUncheckedSideEffectImports` Error
**Masalah:** Opsi TypeScript baru di TS 5.6 ini tidak dikenali oleh TypeScript language server yang lama di beberapa IDE.

**Solusi:** Dihapus dari `tsconfig.app.json` karena tidak digunakan secara aktif di project ini.

### 8.6 Import Duplikat
**Masalah:** Saat memperbaiki `ApplicationDetailPage.tsx` yang tidak punya import React hooks, baris import ditambahkan tapi file sudah punya baris yang sama, menghasilkan error Babel: `Identifier 'useEffect' has already been declared`.

**Solusi:** Hapus salah satu baris import yang duplikat.

### 8.7 Vite Interactive Mode Timeout
**Masalah:** `npm create vite@latest` memunculkan prompt interaktif (pilih linter, dll) yang tidak bisa dijawab secara otomatis, menyebabkan timeout.

**Solusi:** Scaffold frontend secara manual — buat `package.json`, `vite.config.ts`, `tsconfig`, dan semua file konfigurasi satu per satu, lalu jalankan `npm install`.

### 8.8 Alert() Mengganggu
**Masalah:** Beberapa aksi (verifikasi gagal di halaman operator) menggunakan `window.alert()` yang memblokir UI.

**Solusi:** Dibuat komponen `Toast` dengan hook `useToast()` — notifikasi muncul di pojok kanan bawah, hilang otomatis setelah 4 detik.

---

## 9. Keputusan Desain yang Perlu Diketahui

### Service Layer Langsung Query DB
Karena waktu terbatas, query GORM ditulis langsung di service, bukan melalui repository interface. Folder `repository/` sudah dibuat tapi kosong. Ini technical debt yang disadari.

### Seed Melalui Service Layer
`seeds/seed.go` memanggil `ApplicationService.Create()`, `Submit()`, `Verify()`, dst — bukan INSERT langsung ke DB. Ini memastikan data seed melewati validasi dan scoring yang sama dengan data production, sehingga skor di seed data benar-benar akurat.

### Satu Pengajuan Per Periode Per Siswa
Di `application_service.go`, sebelum membuat pengajuan baru, service mengecek apakah siswa sudah punya pengajuan aktif (status bukan `rejected`) untuk periode yang sama. Ini mencegah duplikasi.

### Score Details Sebagai JSONB String
Field `score_details` di model Go bertipe `string` dengan GORM tag `type:jsonb`. Ini karena GORM tidak secara otomatis marshal/unmarshal struct ke JSONB — harus dilakukan manual. Sebagai shortcuts, field disimpan sebagai JSON string yang sudah di-marshal sebelum disimpan. Frontend harus parse string ini sebelum menggunakannya.

### JWT Tanpa Refresh Token
Token berlaku 24 jam. Kalau expired, user harus login ulang. Cukup untuk demo, tidak untuk production.

---

## 10. Data Seed

25 siswa dengan distribusi status:
- 4 Draft
- 4 Submitted
- 5 Under Review
- 4 Recommended (menunggu survei)
- 3 Approved
- 5 Rejected (3 ditolak asesor, 2 ditolak setelah survei)

3 staff user dengan UUID predictable:
- `admin@sekolah.id` / `password123`
- `operator@sekolah.id` / `password123`
- `asesor@sekolah.id` / `password123`

Siswa contoh:
- `budi@student.id` / `password123` (status: draft, skor tinggi)
- `tiara@student.id` / `password123` (status: approved)
- `gunawan@student.id` / `password123` (status: rejected)

---

## 11. Cara Menjalankan

### Dengan Docker Compose (direkomendasikan)
```bash
# Jalankan semua service
docker compose up --build

# Seed data dummy (jalankan setelah semua service up)
docker compose exec backend ./server --seed

# Akses di browser
# Frontend: http://localhost:3000
# Backend:  http://localhost:8080
```

### Manual (tanpa Docker)

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env sesuai kredensial PostgreSQL Anda
go run ./cmd/server/main.go --seed
# Server berjalan di http://localhost:8080
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Berjalan di http://localhost:5173
```

**Database:**
Butuh PostgreSQL running. Buat database:
```sql
CREATE DATABASE education_aid;
```

---

## 12. API Endpoints Lengkap

```
# Auth
POST   /api/v1/auth/login
POST   /api/v1/auth/register
GET    /api/v1/auth/me

# Applications
GET    /api/v1/applications              ← hasil berbeda per role
POST   /api/v1/applications              ← siswa only
GET    /api/v1/applications/:id
PUT    /api/v1/applications/:id          ← siswa only, hanya draft
POST   /api/v1/applications/:id/submit   ← siswa only
POST   /api/v1/applications/:id/verify   ← operator only
POST   /api/v1/applications/:id/assess   ← asesor only
POST   /api/v1/applications/:id/survey   ← admin only

# Documents
POST   /api/v1/applications/:id/documents
GET    /api/v1/applications/:id/documents
DELETE /api/v1/applications/:id/documents/:docId

# Dashboard
GET    /api/v1/dashboard/stats           ← operator/asesor/admin only
GET    /api/v1/dashboard/applications    ← operator/asesor/admin only
```

---

## 13. Yang Belum Diimplementasikan (Technical Debt)

1. **Repository layer** — folder ada tapi kosong, query langsung di service
2. **Unit test** — tidak ada test sama sekali karena waktu terbatas
3. **Refresh token** — JWT expire setelah 24 jam, user harus login ulang
4. **Real file storage** — upload disimpan di folder lokal, tidak persisten di Docker
5. **Email notifikasi** — tidak ada notifikasi saat status berubah
6. **Pagination di tabel** — list pengajuan belum ada navigasi halaman
7. **Export data** — tidak bisa export ke Excel/CSV
