# Analisis & Model Data — Sistem Informasi TPA

Dokumen ini menganalisis data yang **harus disimpan** oleh Sistem Informasi TPA berdasarkan [SRS.md](gambar/SRS.md) (beserta diagram dan wireframe di `docs/gambar/`) serta asumsi pendukung pada [asumsi-ai.md](asumsi-ai.md). Tidak ada entitas atau atribut tambahan di luar kebutuhan SRS.

---

## 1. Analisis Data yang Harus Disimpan vs. Tidak Disimpan

### A. Data yang Harus Disimpan (Persisten)
Berdasarkan Bab 1.2 (Lingkup), Bab 1.3 (Glosarium), Bab 3 (FR-01 s.d. FR-16), Bab 4 (NFR-01 s.d. NFR-05), dan Bab 5.1 (Wireframe 1–7), sistem harus menyimpan **7 entitas data**:

1. **`Pengguna`** — menyimpan akun terautentikasi berbasis peran (`Pengurus TPA`, `Pengajar`, `Orang Tua Santri`) serta catatan persetujuan tertulis pemrosesan data pribadi anak sesuai UU No. 27/2022 (`FR-01`, `FR-02`, `FR-03`, `NFR-02`).
2. **`TahunAjaran`** — menyimpan periode pengelompokan angkatan/masa belajar aktif santri (`FR-04`, `FR-05`, `FR-08`, Glosarium *Tahun Ajaran*).
3. **`Santri`** — menyimpan biodata peserta didik baru beserta relasi ke Tahun Ajaran dan nomor WhatsApp Orang Tua Santri (`FR-04`, `FR-05`, `FR-12`, `FR-13`, `NFR-04`, Glosarium *Santri*).
4. **`IuranBulanan`** — menyimpan status pembayaran iuran bulanan per santri per bulan (`Lunas` / `Belum Lunas`) beserta tanggal pembaruan terakhir (`FR-06`, `FR-07`, `FR-12`, `FR-13`, `FR-14`, `FR-15`, `FR-16`, `NFR-04`, Glosarium *Iuran Bulanan*).
5. **`Presensi`** — menyimpan catatan kehadiran harian santri hasil pencatatan metode pengecualian (`Hadir`, `Tidak Hadir`, `Sakit`, `Izin`) per tanggal (`FR-08`, `FR-09`, `FR-12`, `FR-13`, `FR-14`, `NFR-04`, Glosarium *Metode Pengecualian*).
6. **`LogHafalan`** — menyimpan catatan setoran hafalan/bacaan harian santri (`Surah/Jilid`, `Ayat/Halaman`, `Status Lancar/Mengulang`, dan tanggal) (`FR-10`, `FR-11`, `FR-12`, `FR-13`, `NFR-04`, Glosarium *Log Hafalan Harian*, *Status Hafalan*).
7. **`ArsipCadangan`** — menyimpan metadata riwayat pencadangan harian terjadwal (23:59 WIB) dan manual beserta referensi berkas arsip JSON yang disimpan secara lokal (`FR-13`, `FR-14`, `NFR-04`, `UC-07`, Glosarium *Arsip Cadangan*).

### B. Data yang Tidak Perlu Disimpan sebagai Entitas Terpisah
- **Pengingat Jatuh Tempo Iuran (`UC-08`, `FR-15`, `FR-16`):** Tidak memerlukan tabel tersendiri karena merupakan **status turunan (*derived state*)** yang dihitung langsung dari tanggal kalender sistem WIB (rentang tanggal 25–akhir bulan) dan entitas `IuranBulanan` (status `BELUM_LUNAS` pada bulan berjalan). SRS tidak mensyaratkan histori notifikasi, status baca, maupun pengiriman pesan ke sistem eksternal (Bab 5.2).
- **Sesi Autentikasi (`UC-01`, `FR-01`):** Dikelola melalui cookie terenkripsi *stateless* (`iron-session` sesuai `teknologi.md`) sehingga tidak memerlukan tabel sesi di database.
- **Data yang Eksplisit Dikecualikan SRS:**
  - Lembaga/cabang TPA (*multi-tenant*) — dikecualikan oleh Lingkup Bab 1.2 & Batasan Bab 2.3 #1.
  - Nominal uang iuran, transaksi pembayaran daring (*payment gateway*), nomor rekening — dikecualikan oleh `NFR-05`, `AC-N05.1`, `UR-12`, dan tidak tercantum di `FR-06` maupun Wireframe 3.
  - Kurikulum, ujian akademik, nilai, dan rapor formal — dikecualikan oleh `NFR-05`, `AC-N05.1`, `UR-12`.
  - Entitas `Kelas` terpisah — tidak ada pada `FR-04` maupun Wireframe 2; pengelompokan seluruhnya memakai `TahunAjaran` (lihat [asumsi-ai.md](asumsi-ai.md) **A-06**).

---

## 2. Diagram Relasi Entitas (ERD)

```mermaid
erDiagram
    PENGGUNA ||--o{ SANTRI : "memiliki (sebagai Orang Tua)"
    TAHUN_AJARAN ||--o{ SANTRI : "mengelompokkan"
    SANTRI ||--o{ IURAN_BULANAN : "memiliki tagihan"
    SANTRI ||--o{ PRESENSI : "memiliki kehadiran"
    SANTRI ||--o{ LOG_HAFALAN : "memiliki setoran"

    PENGGUNA {
        int id PK
        string identifier UK
        string kataSandiHash
        string peran
        boolean persetujuanDataDisetujui
        datetime tanggalPersetujuan
        datetime createdAt
    }

    TAHUN_AJARAN {
        int id PK
        string nama UK
        boolean aktif
    }

    SANTRI {
        int id PK
        string namaLengkap
        string asal
        string alamat
        string alasanMasuk
        string nomorWaOrangTua
        int tahunAjaranId FK
        int orangTuaId FK
        datetime createdAt
    }

    IURAN_BULANAN {
        int id PK
        int santriId FK
        string bulan
        string status
        datetime tanggalPembaruan
    }

    PRESENSI {
        int id PK
        int santriId FK
        string tanggal
        string status
        datetime updatedAt
    }

    LOG_HAFALAN {
        int id PK
        int santriId FK
        string tanggal
        string surahJilid
        string ayatHalaman
        string status
        datetime createdAt
    }

    ARSIP_CADANGAN {
        int id PK
        string kodeArsip UK
        datetime waktuPencadangan
        string pemicu
        string cakupanData
        string status
        string namaBerkas
        string keteranganGagal
    }
```

> Catatan: `ARSIP_CADANGAN` berdiri independen tanpa *foreign key* ke entitas operasional agar arsip cadangan tetap utuh dan tidak ikut terhapus/berubah apabila data operasional mengalami perubahan atau kegagalan (`UC-07` Skenario Tidak Normal 1, `NFR-04`).

---

## 3. Rincian Entitas, Atribut, dan Ketertelusuran ke SRS

### 3.1 Entitas `Pengguna`
- **Dasar entitas:** `FR-01`, `FR-02`, `FR-03`, `NFR-02`, `UC-01`, `AC-01.1`, `AC-01.2`, `AC-02.1`, `AC-03.1`, `AC-03.2`, `AC-N02.1`, `AC-N02.2`, Glosarium (*Pengurus TPA*, *Pengajar*, *Orang Tua Santri*, *Formulir Persetujuan Data*), Wireframe 1.

| Atribut | Tipe & Batasan | Deskripsi | Dasar Kebutuhan / Glosarium |
| :--- | :--- | :--- | :--- |
| `id` | Integer, PK, Auto-increment | Pengenal unik internal akun pengguna. | `FR-01`, `NFR-02` |
| `identifier` | String, Unique, Not Null | Nama pengguna (`pengurus01`, `pengajar01`) untuk Pengurus/Pengajar, atau nomor WhatsApp terdaftar (`081234567890`) untuk Orang Tua Santri. | `FR-01`, `FR-02`, `AC-01.1`, `AC-01.2`, `AC-02.1`, Glosarium *Orang Tua Santri*, Wireframe 1 |
| `kataSandiHash` | String, Not Null | Hash kata sandi atau kode akses untuk verifikasi autentikasi. | `FR-01`, `FR-02`, `NFR-02`, `AC-01.2`, `AC-02.1`, Wireframe 1, Asumsi A-02 |
| `peran` | Enum (`PENGURUS_TPA`, `PENGAJAR`, `ORANG_TUA`), Not Null | Peran pengguna yang menentukan beranda dan hak akses fitur. | `FR-01`, `NFR-02`, `AC-01.1`, `AC-N02.2`, Glosarium *Pengurus TPA*, *Pengajar*, *Orang Tua Santri* |
| `persetujuanDataDisetujui` | Boolean, Not Null, Default `false` | Status apakah Orang Tua Santri telah menyetujui formulir persetujuan pemrosesan data anak (UU No. 27/2022). | `FR-03`, `NFR-02`, `AC-03.1`, `AC-03.2`, `AC-N02.1`, Glosarium *Formulir Persetujuan Data* |
| `tanggalPersetujuan` | DateTime, Nullable | Tanggal/waktu saat persetujuan tertulis diberikan (terisi saat disetujui). | `FR-03`, `AC-03.1`, `UC-01` Skenario Normal 2 |
| `createdAt` | DateTime, Not Null, Default `now()` | Penanda waktu pembuatan akun. | `FR-01`, `NFR-02` |

---

### 3.2 Entitas `TahunAjaran`
- **Dasar entitas:** `FR-04`, `FR-05`, `FR-07`, `FR-08`, `UC-02`, `UC-03`, `UC-04`, `UC-05`, `AC-04.1`, `AC-05.1`, `AC-07.1`, `AC-08.1`, Asumsi 2.4 #4, Glosarium (*Tahun Ajaran*), Wireframe 2–6.

| Atribut | Tipe & Batasan | Deskripsi | Dasar Kebutuhan / Glosarium |
| :--- | :--- | :--- | :--- |
| `id` | Integer, PK, Auto-increment | Pengenal unik internal Tahun Ajaran. | `FR-04`, `FR-05` |
| `nama` | String, Unique, Not Null | Label periode Tahun Ajaran (contoh: `2025/2026`, `2026/2027`). | `FR-04`, `FR-05`, `AC-04.1`, `AC-05.1`, Glosarium *Tahun Ajaran* |
| `aktif` | Boolean, Not Null, Default `false` | Penanda Tahun Ajaran aktif bawaan yang dipilih otomatis pada layar operasional harian. | `FR-08`, `AC-08.1`, `UC-04`, Asumsi 2.4 #4, Asumsi A-06 |

---

### 3.3 Entitas `Santri`
- **Dasar entitas:** `FR-04`, `FR-05`, `FR-12`, `FR-13`, `NFR-04`, `UC-02`, `AC-04.1`, `AC-04.2`, `AC-05.1`, `AC-12.1`, `AC-N04.1`, Glosarium (*Santri*), Wireframe 2.

| Atribut | Tipe & Batasan | Deskripsi | Dasar Kebutuhan / Glosarium |
| :--- | :--- | :--- | :--- |
| `id` | Integer, PK, Auto-increment | Pengenal unik internal santri. | `FR-04`, `AC-12.1`, `AC-N02.1` |
| `namaLengkap` | String, Not Null | Nama lengkap santri (kolom wajib). | `FR-04`, `AC-04.1`, `AC-04.2`, Wireframe 2 |
| `asal` | String, Not Null | Asal sekolah atau daerah santri (kolom wajib). | `FR-04`, `AC-04.1`, Wireframe 2 |
| `alamat` | String, Not Null | Alamat tempat tinggal santri (kolom wajib). | `FR-04`, `AC-04.1`, Wireframe 2 |
| `alasanMasuk` | String, Not Null | Alasan santri masuk TPA (kolom wajib). | `FR-04`, `AC-04.1`, Wireframe 2 |
| `nomorWaOrangTua` | String, Not Null | Nomor WhatsApp orang tua/wali santri (kolom wajib; tampil di tabel santri dan iuran). | `FR-04`, `FR-12`, `AC-04.1`, `AC-04.2`, `AC-12.1`, `UC-03`, Wireframe 2 & 3 |
| `tahunAjaranId` | Integer, FK → `TahunAjaran.id`, Not Null | Tahun Ajaran tempat santri terdaftar dan dikelompokkan. | `FR-04`, `FR-05`, `AC-04.1`, `AC-05.1`, Glosarium *Santri*, *Tahun Ajaran* |
| `orangTuaId` | Integer, FK → `Pengguna.id`, Not Null | Tautan langsung ke akun `Pengguna` (peran `ORANG_TUA`) yang memiliki nomor WhatsApp tersebut untuk menjamin isolasi data anak. | `FR-12`, `NFR-02`, `AC-12.1`, `AC-N02.1`, Asumsi A-02 & A-08 |
| `createdAt` | DateTime, Not Null, Default `now()` | Penanda waktu pendaftaran santri. | `FR-04`, `FR-13` |

---

### 3.4 Entitas `IuranBulanan`
- **Dasar entitas:** `FR-06`, `FR-07`, `FR-12`, `FR-13`, `FR-14`, `FR-15`, `FR-16`, `NFR-04`, `UC-03`, `UC-06`, `UC-07`, `UC-08`, `AC-06.1`, `AC-06.2`, `AC-07.1`, `AC-07.2`, `AC-14.1`, `AC-15.1`, `AC-15.2`, `AC-16.1`, `AC-N04.1`, Glosarium (*Iuran Bulanan*), Wireframe 3 & 6.

| Atribut | Tipe & Batasan | Deskripsi | Dasar Kebutuhan / Glosarium |
| :--- | :--- | :--- | :--- |
| `id` | Integer, PK, Auto-increment | Pengenal unik internal catatan iuran bulanan. | `FR-06`, `FR-13`, `AC-N04.1` |
| `santriId` | Integer, FK → `Santri.id`, Not Null | Santri pemilik tagihan iuran bulanan. | `FR-06`, `FR-07`, `FR-12`, `FR-15` |
| `bulan` | String (`YYYY-MM`), Not Null | Periode bulan tagihan (contoh: `2026-11` untuk November 2026). | `FR-06`, `FR-07`, `FR-15`, `FR-16`, `AC-06.1`, `AC-07.1`, `AC-15.1`, Glosarium *Iuran Bulanan*, Asumsi A-09 |
| `status` | Enum (`LUNAS`, `BELUM_LUNAS`), Not Null, Default `BELUM_LUNAS` | Status pembayaran iuran pada bulan tersebut. | `FR-06`, `FR-07`, `FR-15`, `FR-16`, `AC-06.1`, `AC-06.2`, Glosarium *Iuran Bulanan* |
| `tanggalPembaruan` | DateTime, Nullable | Tanggal/waktu terakhir status pembayaran diubah oleh Pengurus TPA. | `FR-06`, `AC-06.1`, `UC-03` Skenario Normal 1, Wireframe 3, Asumsi A-09 |

- **Batasan unik:** `UNIQUE(santriId, bulan)` — satu santri hanya memiliki satu catatan status iuran per bulan tagihan (`FR-06`, `AC-06.1`, `AC-06.2`).

---

### 3.5 Entitas `Presensi`
- **Dasar entitas:** `FR-08`, `FR-09`, `FR-12`, `FR-13`, `FR-14`, `NFR-01`, `NFR-04`, `UC-04`, `UC-06`, `UC-07`, `AC-08.1`, `AC-09.1`, `AC-09.2`, `AC-12.1`, `AC-14.1`, `AC-N04.1`, Glosarium (*Metode Pengecualian*), Wireframe 4 & 6.

| Atribut | Tipe & Batasan | Deskripsi | Dasar Kebutuhan / Glosarium |
| :--- | :--- | :--- | :--- |
| `id` | Integer, PK, Auto-increment | Pengenal unik internal catatan presensi harian. | `FR-09`, `FR-13`, `AC-N04.1` |
| `santriId` | Integer, FK → `Santri.id`, Not Null | Santri yang dicatat kehadirannya. | `FR-08`, `FR-09`, `FR-12` |
| `tanggal` | String (`YYYY-MM-DD`), Not Null | Tanggal sesi belajar TPA (zona waktu WIB). | `FR-08`, `FR-09`, `AC-08.1`, `AC-09.1`, `AC-09.2`, Wireframe 4 & 6 |
| `status` | Enum (`HADIR`, `TIDAK_HADIR`, `SAKIT`, `IZIN`), Not Null, Default `HADIR` | Status kehadiran harian santri berdasarkan metode pengecualian. | `FR-08`, `FR-09`, `AC-08.1`, `AC-09.1`, Glosarium *Metode Pengecualian*, Wireframe 4 |
| `updatedAt` | DateTime, Not Null, Auto-update | Stempel waktu penyimpanan atau koreksi terakhir presensi. | `FR-09`, `AC-09.2`, `UC-04` Skenario Tidak Normal 1 |

- **Batasan unik:** `UNIQUE(santriId, tanggal)` — mencegah duplikasi catatan presensi ketika Pengajar menyimpan ulang untuk koreksi pada tanggal yang sama (`FR-09`, `AC-09.2`, `UC-04` Skenario Tidak Normal 1, Asumsi A-11).

---

### 3.6 Entitas `LogHafalan`
- **Dasar entitas:** `FR-10`, `FR-11`, `FR-12`, `FR-13`, `NFR-01`, `NFR-04`, `UC-05`, `UC-06`, `UC-07`, `AC-10.1`, `AC-10.2`, `AC-11.1`, `AC-11.2`, `AC-12.1`, `AC-N04.1`, Glosarium (*Log Hafalan Harian*, *Status Hafalan*), Wireframe 5 & 6.

| Atribut | Tipe & Batasan | Deskripsi | Dasar Kebutuhan / Glosarium |
| :--- | :--- | :--- | :--- |
| `id` | Integer, PK, Auto-increment | Pengenal unik internal catatan log hafalan. | `FR-11`, `FR-13`, `AC-N04.1` |
| `santriId` | Integer, FK → `Santri.id`, Not Null | Santri yang menyetor bacaan/hafalan. | `FR-10`, `FR-11`, `FR-12` |
| `tanggal` | String (`YYYY-MM-DD`), Not Null | Tanggal pencatatan setoran hafalan (otomatis tanggal hari ini WIB). | `FR-11`, `AC-10.1`, `AC-11.1`, Glosarium *Log Hafalan Harian*, Wireframe 5 & 6, Asumsi A-12 |
| `surahJilid` | String, Not Null | Nama Surah atau Jilid bacaan/hafalan (contoh: `An-Naba`, `Iqra Jilid 3`). | `FR-11`, `AC-11.1`, `AC-11.2`, Glosarium *Log Hafalan Harian*, Wireframe 5 & 6 |
| `ayatHalaman` | String, Not Null | Rentang Ayat atau Halaman setoran (contoh: `Ayat 1-20`, `Halaman 14-16`). | `FR-11`, `AC-11.1`, `AC-11.2`, Glosarium *Log Hafalan Harian*, Wireframe 5 & 6 |
| `status` | Enum (`LANCAR`, `MENGULANG`), Not Null | Penilaian biner oleh Pengajar terhadap setoran santri. | `FR-10`, `FR-11`, `AC-10.1`, `AC-11.1`, `AC-11.2`, Glosarium *Status Hafalan*, Wireframe 5 & 6 |
| `createdAt` | DateTime, Not Null, Default `now()` | Penanda waktu pencatatan untuk mengurutkan riwayat paling akhir secara deterministik jika ada lebih dari satu entri pada tanggal yang sama. | `FR-10`, `FR-11`, `AC-11.1`, Asumsi A-12 |

---

### 3.7 Entitas `ArsipCadangan`
- **Dasar entitas:** `FR-13`, `FR-14`, `NFR-04`, `UC-07`, `AC-13.1`, `AC-13.2`, `AC-14.1`, `AC-N04.1`, Glosarium (*Arsip Cadangan*), Wireframe 7.

| Atribut | Tipe & Batasan | Deskripsi | Dasar Kebutuhan / Glosarium |
| :--- | :--- | :--- | :--- |
| `id` | Integer, PK, Auto-increment | Pengenal unik internal log arsip cadangan. | `FR-13`, `AC-13.1` |
| `kodeArsip` | String, Unique, Not Null | ID arsip yang ditampilkan ke Pengurus TPA (format `BKP-YYYYMMDD-HHmm`, contoh `BKP-20261130-2359`). | `AC-13.1`, `AC-N04.1`, Wireframe 7, Asumsi A-13 |
| `waktuPencadangan` | DateTime, Not Null | Stempel tanggal & waktu pembuatan arsip (WIB). | `FR-13`, `AC-13.1`, `UC-07`, Glosarium *Arsip Cadangan*, Wireframe 7 |
| `pemicu` | Enum (`TERJADWAL`, `MANUAL`), Not Null | Sumber pemicu pencadangan: terjadwal harian (23:59 WIB) atau manual oleh Pengurus TPA. | `FR-13`, `UC-07` Skenario Normal 1 & 2, Wireframe 7 |
| `cakupanData` | String, Not Null | Ringkasan entitas yang tercakup dalam arsip (`"Santri, Iuran, Presensi, Hafalan"`). | `FR-13`, `NFR-04`, Glosarium *Arsip Cadangan*, Wireframe 7 |
| `status` | Enum (`TERSIMPAN`, `GAGAL`), Not Null | Status keberhasilan penulisan arsip cadangan. | `UC-07` Skenario Normal 1 & Tidak Normal 1, Wireframe 7 |
| `namaBerkas` | String, Nullable | Nama berkas arsip JSON tersimpan di direktori cadangan lokal (kosong bila status `GAGAL`). | `FR-13`, `FR-14`, `NFR-04`, `AC-14.1`, `AC-N04.1`, Glosarium *Arsip Cadangan*, Wireframe 7, Asumsi A-13 |
| `keteranganGagal` | String, Nullable | Keterangan penyebab kegagalan penulisan berkas (terisi hanya saat `status = GAGAL`). | `UC-07` Skenario Tidak Normal 1, Asumsi A-13 |

---

## 4. Ringkasan Relasi Antar Entitas

| Relasi | Kardinalitas | Dasar Kebutuhan | Keterangan |
| :--- | :--- | :--- | :--- |
| `Pengguna (ORANG_TUA)` → `Santri` | `1 : N` | `FR-04`, `FR-12`, `NFR-02`, `AC-12.1`, Asumsi A-08 | Satu akun Orang Tua (berdasarkan nomor WA) terhubung ke satu atau lebih santri miliknya sendiri; akses ke santri milik akun lain ditolak. |
| `TahunAjaran` → `Santri` | `1 : N` | `FR-04`, `FR-05`, `FR-08`, `AC-05.1` | Setiap santri terdaftar pada tepat satu Tahun Ajaran; satu Tahun Ajaran menaungi banyak santri. |
| `Santri` → `IuranBulanan` | `1 : N` | `FR-06`, `FR-07`, `FR-12`, `FR-15`, `FR-16` | Setiap santri memiliki maksimal satu catatan iuran per bulan (`UNIQUE(santriId, bulan)`). |
| `Santri` → `Presensi` | `1 : N` | `FR-08`, `FR-09`, `FR-12`, `AC-09.2` | Setiap santri memiliki maksimal satu catatan presensi per tanggal (`UNIQUE(santriId, tanggal)`). |
| `Santri` → `LogHafalan` | `1 : N` | `FR-10`, `FR-11`, `FR-12`, `AC-10.1`, `AC-11.1` | Setiap santri memiliki nol atau lebih riwayat log hafalan harian terurut kronologis terbaru di atas. |
| `ArsipCadangan` | Independen | `FR-13`, `FR-14`, `NFR-04`, `UC-07` | Menyimpan snapshot utuh (JSON) keempat entitas operasional (`Santri`, `IuranBulanan`, `Presensi`, `LogHafalan`) secara terisolasi. |
