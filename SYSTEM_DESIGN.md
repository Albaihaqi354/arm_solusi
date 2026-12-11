# System Design: Aplikasi Pengajuan Bantuan Pendidikan

## 1. Pemahaman Masalah

Sebuah sekolah dengan lebih dari 1.000 siswa menjalankan program bantuan biaya pendidikan secara manual melalui Excel. Proses ini memiliki tiga masalah utama:

| Masalah | Dampak |
|---|---|
| Input data manual ke Excel oleh operator | Rawan kesalahan, membutuhkan waktu besar |
| Penilaian asesor tanpa standar terkomputasi | Inkonsistensi antar pengajuan |
| Tidak ada visibilitas status pengajuan | Siswa dan sekolah tidak bisa memantau progres |

**Solusi:** Aplikasi web multi-role yang mendigitalisasi seluruh alur dari pengajuan siswa → penilaian awal otomatis → rekomendasi survei → keputusan akhir.

---

## 2. Tech Stack

| Layer | Teknologi | Alasan |
|---|---|---|
| **Frontend** | React + Vite + TypeScript | Type safety, build tool modern, DX yang baik |
| **Styling** | Tailwind CSS | Utility-first, cepat untuk prototipe UI |
| **Backend** | Golang + Gin | Performa tinggi, kode eksplisit dan mudah dibaca |
| **Database** | PostgreSQL | Relasional, cocok untuk data terstruktur dan reporting |
| **ORM** | GORM | Mempercepat development tanpa tulis raw SQL berulang |
| **Auth** | JWT (Access Token) | Stateless, sederhana untuk demo multi-role |
| **Containerization** | Docker + Docker Compose | Setup satu perintah untuk reviewer |

---

## 3. Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT                               │
│              React + Vite + TypeScript                      │
│                    (port 5173)                              │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP/REST (JSON)
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                     BACKEND                                 │
│                  Golang + Gin                               │
│                   (port 8080)                               │
│                                                             │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐  │
│  │   Routes   │  │  Handlers  │  │      Services        │  │
│  │  (Gin)     │→ │            │→ │  - AuthService       │  │
│  └────────────┘  └────────────┘  │  - ApplicationSvc    │  │
│                                  │  - ScoringEngine     │  │
│                                  │  - DocumentService   │  │
│                                  └──────────┬───────────┘  │
└─────────────────────────────────────────────┼───────────────┘
                                              │
                      ┌───────────────────────▼───────────────┐
                      │            DATABASE                    │
                      │           PostgreSQL                   │
                      │            (port 5432)                 │
                      └───────────────────────────────────────┘
```

---

## 4. Aktor & Role

```
┌──────────┬──────────────────────────────────────────────────────────┐
│  Role    │  Akses                                                   │
├──────────┼──────────────────────────────────────────────────────────┤
│ Siswa    │ Buat pengajuan, upload dokumen, pantau status            │
│ Operator │ Verifikasi kelengkapan dokumen pengajuan                 │
│ Asesor   │ Review skor otomatis, beri rekomendasi survei atau tolak │
│ Admin    │ Input hasil survei, keputusan akhir, dashboard statistik │
└──────────┴──────────────────────────────────────────────────────────┘
```

---

## 5. Alur Proses

```
[Siswa] Isi form pengajuan + upload SKTM/dokumen pendukung
    │
    ▼
[Sistem] Auto-scoring berdasarkan data ekonomi keluarga
    │
    ▼
[Operator] Verifikasi kelengkapan dokumen (approve/reject kelengkapan)
    │
    ▼
[Asesor] Review skor otomatis + catatan → Rekomendasikan Survei / Tolak
    │
    ├── Tolak → Status: REJECTED (selesai)
    │
    └── Rekomendasikan Survei
            │
            ▼
        [Admin] Input hasil survei lapangan
            │
            ├── Tidak Layak → Status: REJECTED
            │
            └── Layak → Status: APPROVED ✓
```

### Status State Machine

```
DRAFT → SUBMITTED → UNDER_REVIEW → RECOMMENDED → SURVEYED → APPROVED
                                └──────────────────────────→ REJECTED
```

---

## 6. Data Model (Database Schema)

### users
```sql
id            UUID PRIMARY KEY
name          VARCHAR(255) NOT NULL
email         VARCHAR(255) UNIQUE NOT NULL
password_hash VARCHAR(255) NOT NULL
role          ENUM('siswa', 'operator', 'asesor', 'admin')
created_at    TIMESTAMP
updated_at    TIMESTAMP
```

### applications (pengajuan)
```sql
id           UUID PRIMARY KEY
student_id   UUID REFERENCES users(id)
status       ENUM('draft','submitted','under_review','recommended','surveyed','approved','rejected')
period       VARCHAR(20)   -- e.g. "2024/2025"
submitted_at TIMESTAMP
created_at   TIMESTAMP
updated_at   TIMESTAMP
```

### student_profiles (data ekonomi siswa)
```sql
id                  UUID PRIMARY KEY
application_id      UUID REFERENCES applications(id)
-- Data Siswa
nis                 VARCHAR(20)
kelas               VARCHAR(10)
-- Data Orang Tua/Wali
nama_ayah           VARCHAR(255)
pekerjaan_ayah      VARCHAR(255)
penghasilan_ayah    INTEGER         -- dalam rupiah/bulan
nama_ibu            VARCHAR(255)
pekerjaan_ibu       VARCHAR(255)
penghasilan_ibu     INTEGER
-- Data Ekonomi
jumlah_tanggungan   INTEGER
kondisi_rumah       ENUM('milik_sendiri','kontrak','menumpang')
kondisi_bangunan    ENUM('permanen','semi_permanen','tidak_permanen')
sumber_air          ENUM('pdam','sumur','lainnya')
kepemilikan_motor   BOOLEAN
kepemilikan_mobil   BOOLEAN
memiliki_sktm       BOOLEAN
```

### documents
```sql
id             UUID PRIMARY KEY
application_id UUID REFERENCES applications(id)
type           ENUM('sktm','kartu_keluarga','rapor','foto_rumah','lainnya')
file_name      VARCHAR(255)
file_path      VARCHAR(500)
uploaded_at    TIMESTAMP
```

### assessments (penilaian asesor)
```sql
id                   UUID PRIMARY KEY
application_id       UUID REFERENCES applications(id)
assessor_id          UUID REFERENCES users(id)
auto_score           DECIMAL(5,2)      -- 0.00 - 100.00
auto_category        ENUM('high','medium','low')
assessor_note        TEXT
assessor_decision    ENUM('recommend_survey','reject')
assessed_at          TIMESTAMP
```

### survey_results (hasil survei)
```sql
id              UUID PRIMARY KEY
application_id  UUID REFERENCES applications(id)
admin_id        UUID REFERENCES users(id)
catatan_survei  TEXT
final_decision  ENUM('approved','rejected')
survey_date     DATE
created_at      TIMESTAMP
```

---

## 7. Auto-Scoring Engine

Poin kunci dari solusi ini — mengotomasi penilaian awal berdasarkan kriteria yang terstandarisasi.

### Kriteria & Bobot

| Kriteria | Bobot | Keterangan |
|---|---|---|
| Penghasilan total keluarga | 35% | Total ayah + ibu per bulan |
| Jumlah tanggungan | 20% | Semakin banyak = skor lebih tinggi |
| Kepemilikan aset (motor/mobil) | 15% | Punya mobil = skor lebih rendah |
| Kondisi bangunan rumah | 15% | Tidak permanen = skor lebih tinggi |
| Sumber air / fasilitas dasar | 10% | Air non-PDAM = skor lebih tinggi |
| Kepemilikan SKTM | 5% | Ada SKTM = skor lebih tinggi |

### Skala Penghasilan (komponen terbesar)

```
< Rp 500.000 / bulan        → 100 poin
Rp 500.000 - 1.000.000      → 80 poin
Rp 1.000.000 - 2.500.000    → 60 poin
Rp 2.500.000 - 5.000.000    → 30 poin
> Rp 5.000.000              → 10 poin
```

### Kategori Hasil Skor

```
70 - 100  →  Prioritas Tinggi   → Otomatis direkomendasikan survei
40 - 69   →  Perlu Review       → Asesor memutuskan
0  - 39   →  Prioritas Rendah   → Dapat ditolak di tahap awal
```

---

## 8. API Endpoints

### Auth
```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
GET    /api/v1/auth/me
```

### Applications
```
POST   /api/v1/applications                    ← buat pengajuan baru (siswa)
GET    /api/v1/applications                    ← list pengajuan (filter by role)
GET    /api/v1/applications/:id                ← detail pengajuan
PUT    /api/v1/applications/:id                ← update draft (siswa)
POST   /api/v1/applications/:id/submit         ← submit ke operator (siswa)
```

### Documents
```
POST   /api/v1/applications/:id/documents      ← upload dokumen
GET    /api/v1/applications/:id/documents      ← list dokumen
DELETE /api/v1/applications/:id/documents/:docId
```

### Scoring & Assessment
```
GET    /api/v1/applications/:id/score          ← lihat auto-score
POST   /api/v1/applications/:id/verify         ← operator verifikasi kelengkapan
POST   /api/v1/applications/:id/assess         ← asesor beri keputusan
```

### Survey & Final Decision
```
POST   /api/v1/applications/:id/survey         ← admin input hasil survei
```

### Dashboard
```
GET    /api/v1/dashboard/stats                 ← statistik keseluruhan (admin)
GET    /api/v1/dashboard/applications          ← list dengan filter & pagination
```

---

## 9. Struktur Project

```
/
├── backend/
│   ├── cmd/
│   │   └── server/
│   │       └── main.go
│   ├── internal/
│   │   ├── config/
│   │   │   └── config.go
│   │   ├── middleware/
│   │   │   ├── auth.go          ← JWT middleware
│   │   │   └── cors.go
│   │   ├── models/
│   │   │   ├── user.go
│   │   │   ├── application.go
│   │   │   ├── student_profile.go
│   │   │   ├── document.go
│   │   │   ├── assessment.go
│   │   │   └── survey_result.go
│   │   ├── handlers/
│   │   │   ├── auth_handler.go
│   │   │   ├── application_handler.go
│   │   │   ├── document_handler.go
│   │   │   ├── assessment_handler.go
│   │   │   └── dashboard_handler.go
│   │   ├── services/
│   │   │   ├── auth_service.go
│   │   │   ├── application_service.go
│   │   │   ├── scoring_engine.go  ← logika auto-scoring
│   │   │   └── document_service.go
│   │   ├── repository/
│   │   │   ├── user_repo.go
│   │   │   └── application_repo.go
│   │   └── routes/
│   │       └── routes.go
│   ├── migrations/
│   │   └── 001_init.sql
│   ├── seeds/
│   │   └── seed.go              ← data dummy
│   ├── uploads/                 ← folder simulasi file storage
│   ├── .env.example
│   ├── go.mod
│   └── go.sum
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          ← Button, Input, Badge, Modal
│   │   │   ├── layout/          ← Navbar, Sidebar
│   │   │   └── forms/           ← ApplicationForm, AssessmentForm
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   └── LoginPage.tsx
│   │   │   ├── siswa/
│   │   │   │   ├── DashboardPage.tsx
│   │   │   │   └── ApplicationFormPage.tsx
│   │   │   ├── operator/
│   │   │   │   └── ApplicationListPage.tsx
│   │   │   ├── asesor/
│   │   │   │   └── AssessmentPage.tsx
│   │   │   └── admin/
│   │   │       ├── DashboardPage.tsx
│   │   │       └── SurveyPage.tsx
│   │   ├── services/
│   │   │   └── api.ts           ← axios instance + API calls
│   │   ├── context/
│   │   │   └── AuthContext.tsx  ← global auth state
│   │   ├── types/
│   │   │   └── index.ts         ← TypeScript interfaces
│   │   ├── utils/
│   │   │   └── helpers.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── package.json
│
├── docker-compose.yml
├── SYSTEM_DESIGN.md
└── README.md
```

---

## 10. Halaman UI

| Halaman | Role | Fungsi |
|---|---|---|
| Login | Semua | Autentikasi dengan role |
| Dashboard Siswa | Siswa | Status pengajuan, tombol buat baru |
| Form Pengajuan (multi-step) | Siswa | Input data diri, keluarga, upload dokumen |
| List Pengajuan | Operator/Asesor/Admin | Tabel dengan filter status + search |
| Detail Pengajuan | Operator/Asesor/Admin | Lihat semua data + skor otomatis |
| Form Verifikasi | Operator | Centang kelengkapan dokumen |
| Form Assessment | Asesor | Lihat skor, tambah catatan, beri keputusan |
| Form Survei | Admin | Input hasil survei lapangan |
| Dashboard Statistik | Admin | Jumlah per status, grafik distribusi skor |

---

## 11. Docker Compose Setup

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: education_aid
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: education_aid
      DB_USER: postgres
      DB_PASSWORD: postgres
      JWT_SECRET: your-secret-key
    depends_on:
      - postgres

  frontend:
    build: ./frontend
    ports:
      - "5173:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

Jalankan dengan:
```bash
docker compose up --build
```

---

## 12. Asumsi Teknis

1. **Satu periode aktif per siswa** — siswa hanya bisa memiliki satu pengajuan aktif dalam satu tahun ajaran.
2. **Upload dokumen** disimulasikan dengan menyimpan file ke folder lokal (`/uploads`), tanpa verifikasi keaslian dokumen.
3. **Skoring otomatis** dijalankan saat siswa men-submit pengajuan, bukan real-time saat mengisi form.
4. **JWT tanpa refresh token** — cukup untuk kebutuhan demo, session expired setelah 24 jam.
5. **Tidak ada notifikasi email/SMS** — perubahan status hanya bisa dilihat melalui dashboard.
6. **Data dummy** mencakup minimal 20 siswa dengan variasi status dan skor untuk keperluan demonstrasi.

---

## 13. Prioritas Implementasi (24 jam)

### ✅ Core (harus selesai)
- [ ] Setup project + Docker Compose
- [ ] Database schema + migration
- [ ] Auth multi-role (login, JWT middleware)
- [ ] CRUD pengajuan + profil siswa
- [ ] Upload dokumen (simulasi)
- [ ] Auto-scoring engine
- [ ] Alur status: submit → verify → assess
- [ ] UI: Login, Form Pengajuan, List & Detail, Assessment
- [ ] Seed data dummy (20+ siswa)
- [ ] README lengkap

### ⭐ Nice to Have (jika waktu cukup)
- [ ] Dashboard statistik dengan chart
- [ ] Alur survei + keputusan akhir
- [ ] Filter & pagination di tabel pengajuan
- [ ] Export data ke CSV

---

## 14. Keterbatasan & Potensi Pengembangan

| Keterbatasan Saat Ini | Potensi Pengembangan |
|---|---|
| Dokumen tidak diverifikasi keasliannya | Integrasi e-KTP atau Dukcapil API |
| Skoring hanya berbasis data yang diinput siswa | Machine learning model berbasis data historis |
| Tidak ada notifikasi | Push notification / email via SMTP |
| Single server, tidak ada load balancing | Kubernetes deployment dengan HPA |
| File disimpan lokal | Object storage (MinIO / AWS S3) |
| Tidak ada audit trail lengkap | Event sourcing untuk riwayat perubahan |
