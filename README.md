# Sistem Informasi TPA — Kelompok 10 (RPL 52338)

Aplikasi web responsif lokal untuk pengelolaan operasional satu Taman Pendidikan Al-Qur'an (TPA), dibangun berdasarkan spesifikasi kebutuhan di [`docs/gambar/SRS.md`](docs/gambar/SRS.md), daftar asumsi di [`docs/asumsi-ai.md`](docs/asumsi-ai.md), model data di [`docs/model-data.md`](docs/model-data.md), dan stack teknologi di [`docs/gambar/teknologi.md`](docs/gambar/teknologi.md).

---

## Teknologi yang Digunakan

| Komponen | Teknologi |
| :--- | :--- |
| Platform & Runtime | Aplikasi web responsif lokal — Node.js LTS (`>= 20`) |
| Bahasa & Framework | TypeScript, Next.js (App Router) |
| Database & ORM | SQLite, Prisma |
| Antarmuka | Tailwind CSS, shadcn/ui |
| Validasi & Autentikasi | Zod, `bcryptjs`, `iron-session` |
| Penjadwal & Waktu | `node-cron`, `date-fns`, `date-fns-tz` (zona waktu `Asia/Jakarta` / WIB) |
| Pengujian | Vitest (unit/integrasi) & Playwright (E2E desktop 1280×720 & ponsel 360×800) |
| Package Manager | `npm` |

---

## Prasyarat

- **Node.js** versi LTS terbaru (disarankan v20 / v22 / v24) dan **npm**.
- *(Khusus Windows PowerShell)* Jika eksekusi skrip PowerShell dibatasi oleh *Execution Policy*, jalankan perintah dengan `npm.cmd` dan `npx.cmd` (atau gunakan Command Prompt / Git Bash).

---

## Cara Memasang dan Menjalankan Secara Lokal

1. **Pasang seluruh dependensi:**
   ```bash
   npm install
   ```
   *(Khusus npm v12+, jika muncul peringatan `install-scripts` terblokir untuk Prisma/esbuild, setujui dengan:)*
   ```bash
   npm install-scripts approve @prisma/client prisma @prisma/engines esbuild
   ```

2. **Siapkan variabel lingkungan:**
   Salin berkas `.env.example` menjadi `.env` (jika belum ada):
   ```bash
   cp .env.example .env
   ```
   *(Di Windows PowerShell: `Copy-Item .env.example .env`)*

   Nilai bawaan di `.env`:
   ```env
   DATABASE_URL="file:./dev.db"
   SESSION_SECRET="sistem-informasi-tpa-kelompok10-secret-key-minimal-32-chars"
   BACKUP_DIR="./backups"
   ```

3. **Jalankan migrasi database SQLite dan generate Prisma Client:**
   ```bash
   npm run db:migrate
   ```
   *(Atau `npm run db:deploy` bila hanya menerapkan migrasi yang sudah ada tanpa membuat migrasi baru.)*

4. **Isi data contoh (*seed*) untuk pengujian Acceptance Criteria:**
   ```bash
   npm run db:seed
   ```
   *(Untuk mengulang database dari awal beserta migrasi dan seed: `npm run db:reset`.)*

5. **Jalankan server pengembangan lokal:**
   ```bash
   npm run dev
   ```
   Buka peramban dan akses **`http://localhost:3000`**.

6. **Perintah tambahan:**
   - Pemeriksaan tipe TypeScript: `npm run typecheck`
   - Build produksi: `npm run build` lalu `npm run start`
   - Menjalankan pengujian unit (Vitest): `npm test`
   - Menjalankan pengujian E2E (Playwright): `npx playwright install chromium` (sekali saja), lalu `npm run test:e2e`
   - Menguji pengingat jatuh tempo akhir bulan (`UC-08`, `AC-15.1`/`AC-15.2`/`AC-16.1`) tanpa mengubah jam sistem operasi: atur variabel lingkungan opsional `APP_SYSTEM_DATE` sebelum `npm run dev` (mis. di PowerShell: `$env:APP_SYSTEM_DATE="2026-11-28"; npm.cmd run dev` untuk rentang jatuh tempo, atau `$env:APP_SYSTEM_DATE="2026-11-10"; npm.cmd run dev` untuk sebelum tanggal 25).
   - Melihat isi database SQLite secara visual: `npm run db:studio`

---

## Struktur Direktori Kerangka Proyek

```text
.
├── docs/
│   ├── asumsi-ai.md            # Catatan asumsi implementasi & ID kebutuhan terkait
│   ├── model-data.md           # Model data (7 entitas, ERD, ketertelusuran SRS)
│   └── gambar/                 # SRS.md, teknologi.md, diagram use case, & 7 wireframe
├── prisma/
│   ├── schema.prisma           # Skema 7 entitas sesuai docs/model-data.md
│   ├── migrations/             # Riwayat migrasi SQLite
│   └── seed.ts                 # Skrip data contoh untuk menguji AC di SRS
├── backups/                    # Direktori penyimpanan arsip cadangan lokal (JSON)
├── src/
│   ├── app/
│   │   ├── page.tsx            # Layar Masuk & Consent (UC-01)
│   │   ├── pengurus/
│   │   │   ├── santri/         # Data Santri & Tahun Ajaran (UC-02)
│   │   │   ├── iuran/          # Status & Rekap Iuran Bulanan (UC-03, UC-08)
│   │   │   └── pencadangan/    # Pencadangan & Ekspor Data (UC-07)
│   │   ├── pengajar/
│   │   │   ├── presensi/       # Presensi Metode Pengecualian (UC-04)
│   │   │   └── hafalan/        # Riwayat & Log Hafalan Harian (UC-05)
│   │   └── orangtua/           # Dasbor Pemantauan Orang Tua (UC-06, UC-08)
│   ├── components/ui/          # Komponen shadcn/ui
│   └── lib/
│       ├── prisma.ts           # Singleton PrismaClient
│       ├── session.ts          # Konfigurasi iron-session
│       ├── date.ts             # Utilitas tanggal WIB & rentang jatuh tempo
│       ├── scheduler.ts        # Kerangka penjadwal node-cron 23:59 WIB
│       └── utils.ts            # Utilitas class Tailwind (cn)
└── tests/
    ├── unit/                   # Uji unit & verifikasi model data (Vitest)
    └── e2e/                    # Uji antarmuka & responsivitas (Playwright)
```

---

## Data Contoh (*Seed*) untuk Menguji Acceptance Criteria SRS

Menjalankan `npm run db:seed` (bersifat *idempotent*, aman dijalankan berulang) mengisi data contoh berikut:

### 1. Akun Pengguna (`Pengguna`)
| Peran | Nama Pengguna / No. WA | Kata Sandi / Kode Akses | Status Consent UU PDP | Tujuan Pengujian AC |
| :--- | :--- | :--- | :--- | :--- |
| **Pengurus TPA** | `pengurus01` | `pengurus123` | — | `AC-01.1`, `UC-02`, `UC-03`, `UC-07` |
| **Pengajar** | `pengajar01` | `pengajar123` | — | `AC-01.1`, `UC-04`, `UC-05`, `AC-13.2`, `AC-N02.2` |
| **Orang Tua** (`Ahmad Fauzan`) | `081234567890` | `123456` | Sudah disetujui | `AC-01.2`, `AC-12.1` |
| **Orang Tua** (`Siti Aisyah`) | `081398765432` | `123456` | **Belum disetujui** | `AC-03.1`, `AC-03.2`, `AC-12.1`, `AC-15.1`, `AC-16.1`, `AC-N02.1` |
| **Orang Tua** (`Muhammad Rizky`) | `085211223344` | `123456` | Sudah disetujui | `AC-07.1`, `AC-15.1` |
| **Orang Tua** (`Zaid`) | `081900000001` | `123456` | Sudah disetujui | `UC-06` Skenario Tidak Normal 1 (tanpa presensi & hafalan) |
| **Orang Tua** (`Budi Santoso`, `Aina Zahra`) | `081900000002`, `081900000003` | `123456` | Sudah disetujui | `AC-05.1` (santri Tahun Ajaran `2025/2026`) |

> Untuk menguji `AC-02.1` (penolakan login), gunakan nomor tidak terdaftar seperti `089999999999` atau kata sandi salah.

### 2. Tahun Ajaran & Daftar Santri
- **`2025/2026`** (non-aktif): 2 santri (`Budi Santoso`, `Aina Zahra`) — untuk menguji filter Tahun Ajaran (`AC-05.1`) dan kondisi semua lunas pada November 2026 (`AC-07.2`).
- **`2026/2027`** (**aktif**): 4 santri (`Ahmad Fauzan`, `Siti Aisyah`, `Muhammad Rizky`, `Zaid`) — untuk menguji `AC-04.1`, `AC-06.1`, `AC-07.1`, `AC-10.1`, `AC-10.2`, `AC-12.1`.

### 3. Iuran Bulanan, Presensi, Log Hafalan, & Arsip Cadangan
- **Iuran Bulanan (`2026-11` & `2026-12` pada `2026/2027`):** `Ahmad Fauzan` dan `Zaid` berstatus `Lunas`; `Siti Aisyah` dan `Muhammad Rizky` berstatus `Belum Lunas` (tepat **2 santri Belum Lunas** untuk `AC-07.1`, `AC-06.1`, `AC-15.1`, `AC-16.1`).
- **Presensi:** Tersedia riwayat `2026-11-29` dan `2026-11-30` untuk `Ahmad Fauzan`, `Siti Aisyah`, dan `Muhammad Rizky`. Tanggal **`2026-12-01` sengaja dikosongkan** agar langsung siap untuk menguji status bawaan `Hadir` dan metode pengecualian (`AC-08.1`, `AC-09.1`, `AC-09.2`).
- **Log Hafalan:**
  - `Ahmad Fauzan`: terakhir `2026-11-30 — An-Naba — Ayat 1-15 — Mengulang` (`AC-10.1`, Wireframe 5).
  - `Siti Aisyah`: `2026-11-30 — Iqra Jilid 3 — Halaman 14-16 — Lancar` dan `2026-11-29 — Iqra Jilid 3 — Halaman 12-14 — Mengulang` (Wireframe 6).
  - `Zaid`: **belum memiliki log hafalan** (`AC-10.2`).
- **Arsip Cadangan:** 1 arsip terjadwal `BKP-20261130-2359` tersimpan di database dan berkas `backups/BKP-20261130-2359.json` (`AC-13.1`, `AC-N04.1`, Wireframe 7).
