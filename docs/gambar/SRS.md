# Software Requirements Specification (SRS) — Sistem Informasi TPA

## Halaman Judul

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Sistem** | Sistem Informasi Taman Pendidikan Al-Qur'an (Sistem Informasi TPA) |
| **Versi Dokumen** | 1.0 |
| **Tanggal** | 1 Desember 2026 |
| **Kelompok** | Kelompok 10 — Kelas RPL 52338 |
| **Anggota & Peran** | 1. Hafidz Alsina (105225033) — Requirements Lead<br>2. Ahmad Gus Khafidzul Quluub (105225036) — Analis dan Penulis SRS<br>3. Fakhri Arrazi (105225012) — Validator dan AI Engineer |
| **Standar Acuan** | ISO/IEC/IEEE 29148:2018 & Konvensi Kelas RPL 52338 |

---

## Daftar Isi

- [Halaman Judul](#halaman-judul)
- [Identitas Dokumen & Kode Penomoran](#identitas-dokumen--kode-penomoran)
- [Bab 1 Pendahuluan](#bab-1-pendahuluan)
  - [1.1 Tujuan Dokumen](#11-tujuan-dokumen)
  - [1.2 Lingkup Sistem](#12-lingkup-sistem)
  - [1.3 Glosarium](#13-glosarium)
  - [1.4 Referensi](#14-referensi)
- [Bab 2 Deskripsi Umum](#bab-2-deskripsi-umum)
  - [2.1 Latar Belakang Masalah](#21-latar-belakang-masalah)
  - [2.2 Pemangku Kepentingan dan Karakteristik Pengguna](#22-pemangku-kepentingan-dan-karakteristik-pengguna)
  - [2.3 Batasan](#23-batasan)
  - [2.4 Asumsi dan Ketergantungan](#24-asumsi-dan-ketergantungan)
- [Bab 3 Kebutuhan Fungsional](#bab-3-kebutuhan-fungsional)
  - [3.1 Daftar Kebutuhan Fungsional](#31-daftar-kebutuhan-fungsional)
  - [3.2 Acceptance Criteria](#32-acceptance-criteria)
  - [3.3 Diagram Use Case](#33-diagram-use-case)
  - [3.4 Skenario Use Case](#34-skenario-use-case)
- [Bab 4 Kebutuhan Non-Fungsional](#bab-4-kebutuhan-non-fungsional)
- [Bab 5 Antarmuka Eksternal](#bab-5-antarmuka-eksternal)
  - [5.1 Antarmuka Pengguna (Wireframe)](#51-antarmuka-pengguna-wireframe)
  - [5.2 Sistem Lain yang Terhubung](#52-sistem-lain-yang-terhubung)
- [Bab 6 Lampiran](#bab-6-lampiran)
  - [6.1 Ringkasan Elisitasi](#61-ringkasan-elisitasi)
  - [6.2 Matriks Ketertelusuran](#62-matriks-ketertelusuran)
  - [6.3 Riwayat Revisi](#63-riwayat-revisi)
  - [6.4 Pernyataan Penggunaan AI](#64-pernyataan-penggunaan-ai)
- [Daftar Periksa Kepatuhan SRS](#daftar-periksa-kepatuhan-srs)

---

## Identitas Dokumen & Kode Penomoran

| Atribut | Isi |
| :--- | :--- |
| **Nama sistem** | Sistem Informasi TPA |
| **Kelompok** | Kelompok 10 |
| **Anggota dan peran** | Hafidz Alsina (105225033) — Requirements lead<br>Ahmad Gus Khafidzul Quluub (105225036) — Analis dan penulis SRS<br>Fakhri Arrazi (105225012) — Validator dan AI engineer |
| **Versi** | 1.0 |
| **Tanggal** | 1 Desember 2026 |

Kode penomoran yang digunakan di seluruh dokumen ini:

| Kode | Artinya | Contoh |
| :--- | :--- | :--- |
| `UR-nn` | Kebutuhan pengguna dari hasil elisitasi M2 (dipetakan dari kode `K-nn` pada laporan M2) | `UR-01 (K-01)` |
| `FR-nn` | Kebutuhan fungsional (apa yang dilakukan sistem) | `FR-03` |
| `NFR-nn` | Kebutuhan non-fungsional (seberapa baik dan terukur sistem bekerja) | `NFR-01` |
| `AC-nn.m` | Acceptance criteria ke-*m* dari `FR-nn` | `AC-03.1` |
| `AC-Nnn.m` | Acceptance criteria ke-*m* dari `NFR-nn` | `AC-N01.1` |
| `UC-nn` | Use case | `UC-02` |

> Nomor tidak diubah walaupun urutan berubah, dan nomor yang dihapus tidak dipakai ulang.

---

## Bab 1 Pendahuluan

### 1.1 Tujuan Dokumen

Dokumen Software Requirements Specification (SRS) versi 1.0 ini mendefinisikan kebutuhan fungsional, kebutuhan non-fungsional, skenario interaksi, serta batasan sistem untuk **Sistem Informasi TPA** yang dikembangkan bagi satu Taman Pendidikan Al-Qur'an (TPA) mitra. Dokumen ini disusun sebagai acuan tunggal bagi dosen pengampu mata kuliah RPL 52338 dalam menilai kelayakan spesifikasi, bagi tim pengembang Kelompok 10 dalam memvalidasi kesesuaian hasil elisitasi, serta bagi AI coding assistant pada tahap implementasi (Modul 4 dan Modul 5) agar seluruh fitur yang dibangun dapat ditelusuri langsung ke kebutuhan pengguna yang tercantum di dalam dokumen ini.

### 1.2 Lingkup Sistem

- **Termasuk:**
  1. Autentikasi pengguna berbasis peran (Pengurus TPA, Pengajar, dan Orang Tua Santri menggunakan nomor WhatsApp terdaftar) beserta formulir persetujuan pemrosesan data pribadi anak sesuai UU Pelindungan Data Pribadi.
  2. Pengelolaan data santri baru yang dikelompokkan berdasarkan Tahun Ajaran.
  3. Pencatatan, pembaruan, pemfilteran, dan pengingat jatuh tempo status pembayaran iuran bulanan santri (`Lunas` / `Belum Lunas`).
  4. Pencatatan presensi harian santri menggunakan metode pengecualian (*exception-based attendance*).
  5. Pencatatan log capaian hafalan harian santri (Nama Surah/Jilid, Ayat/Halaman, Status `Lancar`/`Mengulang`) disertai tampilan riwayat hafalan paling akhir sebelum pencatatan baru.
  6. Portal pemantauan bagi Orang Tua Santri untuk melihat presensi harian, log hafalan harian, status iuran bulanan, dan notifikasi pengingat iuran jatuh tempo.
  7. Pencadangan (*backup*) dan ekspor arsip data operasional (santri, iuran, presensi, dan hafalan) secara terjadwal harian serta manual.

- **Tidak termasuk:**
  1. Pengelolaan multi-cabang atau lebih dari satu lembaga TPA dalam satu instansi aplikasi.
  2. Transaksi pembayaran daring (*payment gateway*) atau integrasi transfer bank secara langsung.
  3. Penyusunan kurikulum formal, ujian akademik, maupun penerbitan rapor pendidikan formal.

### 1.3 Glosarium

| Istilah | Arti dalam dokumen ini |
| :--- | :--- |
| **TPA** | Taman Pendidikan Al-Qur'an, lembaga pendidikan nonformal keagamaan tingkat dasar untuk anak-anak pada sore hari. |
| **Santri** | Peserta didik yang terdaftar dan aktif mengikuti kegiatan belajar mengaji di TPA pada Tahun Ajaran tertentu. |
| **Tahun Ajaran** | Periode pengelompokan angkatan atau masa belajar aktif santri (contoh format: `2026/2027`). |
| **Pengurus TPA** | Pengguna pengelola administrasi dan keuangan TPA yang bertanggung jawab atas pendaftaran santri, rekap iuran bulanan, dan pencadangan data. |
| **Pengajar** | Ustaz atau ustazah yang bertugas menyimak bacaan/hafalan santri dan mencatat presensi serta log hafalan harian di kelas. |
| **Orang Tua Santri** | Wali sah dari santri yang memantau kehadiran, capaian hafalan, dan status iuran anaknya melalui portal pemantauan dengan nomor WhatsApp terdaftar. |
| **Metode Pengecualian** | Cara pencatatan presensi di mana seluruh santri pada kelas/Tahun Ajaran aktif ditetapkan berstatus `Hadir` secara bawaan (*default*), sehingga Pengajar hanya menandai santri yang berstatus `Tidak Hadir`, `Sakit`, atau `Izin`. |
| **Log Hafalan Harian** | Catatan setoran bacaan atau hafalan santri pada suatu tanggal yang memuat Nama Surah atau Jilid, Ayat atau Halaman, serta Status capaian (`Lancar` atau `Mengulang`). |
| **Status Hafalan** | Penilaian biner oleh Pengajar terhadap setoran santri, bernilai mutlak `Lancar` (lulus ke materi berikutnya) atau `Mengulang` (harus diulang pada pertemuan berikutnya). |
| **Iuran Bulanan** | Biaya administrasi bulanan TPA per santri yang statusnya dicatat sebagai `Lunas` atau `Belum Lunas` dan diperiksa rutin setiap akhir bulan (sekitar tanggal 28). |
| **Formulir Persetujuan Data (Consent Form)** | Pernyataan persetujuan tertulis elektronik yang wajib disetujui Orang Tua Santri saat masuk pertama kali sebelum data pribadi anak diproses atau ditampilkan, mengacu pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. |
| **Arsip Cadangan** | Salinan lengkap data santri, iuran bulanan, presensi, dan log hafalan yang disimpan oleh sistem beserta penanda waktu pembuatan dan dapat diunduh sebagai berkas CSV atau JSON. |

### 1.4 Referensi

1. Laporan Tugas M2 Kelompok 10 (Bagian 1: Laporan Elisitasi & Bagian 2: Daftar Kebutuhan Pengguna `K-01` s.d. `K-12`), wawancara daring Zoom bersama narasumber pengurus/pengajar TPA (4 November) dan kuesioner orang tua santri.
2. Dokumen Analisis Awal Sistem Informasi TPA Kelompok 10 (Kelayakan, Lingkup, Pemangku Kepentingan, dan Rencana Elisitasi).
3. Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).
4. ISO/IEC/IEEE 29148:2018, *Systems and software engineering — Life cycle processes — Requirements engineering*.

---

## Bab 2 Deskripsi Umum

### 2.1 Latar Belakang Masalah

Berdasarkan hasil wawancara mendalam (*in-depth interview*) dengan perwakilan pengurus dan pengajar TPA pada 4 November serta analisis kelayakan operasional, seluruh proses administrasi TPA saat ini masih mengandalkan buku fisik dan kartu iuran kertas. Data santri baru dicatat secara manual di buku induk yang dipisahkan per Tahun Ajaran, sedangkan pengecekan iuran bulanan dilakukan secara rutin setiap akhir bulan sekitar tanggal 28 dengan menyalin ulang catatan dari kartu fisik ke berkas Microsoft Excel di komputer cadangan. Proses pencatatan ganda ini menyita banyak waktu pengurus, rentan hilang apabila buku atau kartu tercecer, serta belum mencakup seluruh data karena keterbatasan perangkat dan kekhawatiran terjadinya kerusakan berkas (*file error*).

Di sisi kegiatan kelas, pengajar menyimak hafalan santri satu per satu selama 5 hingga 20 menit per anak dengan mencatat nama surah/jilid, ayat/halaman, dan keterangan mutlak `Lancar` atau `Mengulang`. Ketika kelas ramai dan rasio santri melebihi kapasitas ideal 1:5 (sering kali mencapai lebih dari 10 hingga 15 santri per pengajar), pengajar menerapkan sistem tutor sebaya dan menggunakan presensi metode pengecualian agar waktu mengajar tidak habis. Aplikasi pencatatan digital yang tidak ringkas berisiko memperlambat alur kerja pengajar di kelas sehingga mereka kembali ke buku tulis.

Sementara itu, dari sudut pandang orang tua santri, keterbukaan informasi mengenai kehadiran anak dan progres hafalan harian sulit dipantau apabila buku *mutaba'ah* tertinggal di TPA atau tenggelam di dalam percakapan grup WhatsApp. Selain itu, keterlambatan pembayaran iuran bulanan mayoritas terjadi karena orang tua lupa jadwal jatuh tempo pada akhir bulan. Oleh sebab itu, dibutuhkan sebuah sistem terfokus yang mengadopsi kesederhanaan kolom buku *mutaba'ah* dan kecepatan pengisian data bagi pengajar, sekaligus menyediakan rekap iuran terstruktur dan transparansi informasi harian bagi orang tua.

### 2.2 Pemangku Kepentingan dan Karakteristik Pengguna

| Pemangku kepentingan | Kepentingan utama | Karakteristik (kemampuan, perangkat, waktu pakai) | Jenis aktor |
| :--- | :--- | :--- | :--- |
| **Pengurus TPA** | Mencatat santri baru per Tahun Ajaran, memantau dan memfilter penunggak iuran bulanan setiap akhir bulan tanpa pembukuan ganda, serta memiliki cadangan data yang andal. | Terbiasa mengoperasikan komputer/laptop dan peramban web; mengakses sistem pada jam operasional sore hari serta saat rekap akhir bulan (sekitar tanggal 28). | Manusia |
| **Pengajar** | Mencatat presensi metode pengecualian dan log hafalan harian setelah melihat riwayat hafalan terakhir santri dalam waktu sangat singkat di tengah kelas ramai (10–15 santri). | Menggunakan ponsel pintar (*smartphone*) saat berada di dalam kelas; membutuhkan pengisian data cepat dengan jumlah ketukan minimal. | Manusia |
| **Orang Tua Santri** | Memantau presensi harian anak, log capaian hafalan harian, status iuran, dan menerima pengingat iuran jatuh tempo tanpa harus datang langsung ke TPA. | Terbiasa menggunakan ponsel pintar dan aplikasi WhatsApp; mengakses portal pemantauan pada sore atau malam hari setelah sesi TPA berakhir. | Manusia |
| **Waktu Sistem** | Memicu pembuatan arsip cadangan harian pada pukul 23:59 WIB dan mengaktifkan pemberitahuan pengingat jatuh tempo iuran bulanan pada rentang tanggal 25 hingga akhir bulan. | Pemicu terjadwal internal yang berjalan mengikuti tanggal dan jam sistem tanpa campur tangan pengguna. | Waktu |

### 2.3 Batasan

1. **Lingkup Lembaga Tunggal:** Aplikasi hanya melayani pencatatan untuk satu TPA (bukan platform *multi-tenant*).
2. **Akses Lintas Perangkat Berbasis Peramban:** Antarmuka pengguna harus dapat dijalankan melalui peramban web pada ponsel pintar (untuk Pengajar dan Orang Tua Santri) maupun komputer/laptop (untuk Pengurus TPA).
3. **Tanpa Pembayaran Daring dan Rapor Formal:** Sistem tidak menyediakan transaksi pembayaran daring (*payment gateway*) maupun pembuatan rapor pendidikan formal (`UR-12` / `K-12`).
4. **Kepatuhan Pelindungan Data Pribadi:** Penyimpanan dan pemrosesan data pribadi anak dan nomor kontak orang tua harus mematuhi ketentuan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi dengan mewajibkan persetujuan tertulis (*consent form*) pada akses pertama Orang Tua Santri (`UR-11` / `K-11`).

### 2.4 Asumsi dan Ketergantungan

1. **Ketersediaan Perangkat dan Koneksi:** Pengurus TPA, Pengajar, dan Orang Tua Santri diasumsikan memiliki akses ke ponsel pintar atau komputer yang terhubung ke jaringan lokal/internet saat mengoperasikan sistem.
2. **Ketersediaan Nomor WhatsApp Aktif:** Setiap Orang Tua Santri diasumsikan bersedia memberikan satu nomor WhatsApp aktif saat pendaftaran santri oleh Pengurus TPA untuk digunakan sebagai identitas masuk portal pemantauan.
3. **Kesesuaian Waktu Perangkat/Server:** Pemicu pencadangan harian (23:59 WIB) dan pengingat jatuh tempo iuran (tanggal 25 hingga akhir bulan) bergantung pada kesesuaian tanggal dan zona waktu sistem tempat aplikasi dijalankan.
4. **Inisialisasi Tahun Ajaran dan Data Awal:** Pengurus TPA diasumsikan menetapkan Tahun Ajaran aktif serta mendaftarkan akun/data santri dan nomor WhatsApp orang tua sebelum Pengajar dan Orang Tua Santri menggunakan fitur harian.

---

## Bab 3 Kebutuhan Fungsional

### 3.1 Daftar Kebutuhan Fungsional

Setiap kebutuhan di bawah ini mengikuti pola EARS (*Easy Approach to Requirements Syntax*), menggunakan kata kerja wajib **"harus"**, menyatakan satu hal per baris, dan merujuk langsung pada kebutuhan pengguna dari M2 (`UR-01` s.d. `UR-11`).

| ID | Pernyataan | Prioritas | Sumber | Alasan | Use case | AC |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Ketika pengguna memasukkan kredensial yang sesuai dengan akun terdaftar (Pengurus TPA, Pengajar, atau nomor WhatsApp Orang Tua Santri), sistem harus memberikan akses menuju halaman utama sesuai peran pengguna tersebut. | Must | UR-11 | Membatasi akses data santri dan iuran hanya kepada pihak yang berwenang sesuai ketentuan UU PDP. | UC-01 | AC-01.1, AC-01.2 |
| **FR-02** | Jika kredensial atau nomor WhatsApp yang dimasukkan pengguna tidak terdaftar atau tidak cocok, maka sistem harus menolak proses masuk dan menampilkan pesan kesalahan autentikasi. | Must | UR-11 | Mencegah pihak yang tidak berhak mengakses data pribadi santri dan orang tua. | UC-01 | AC-02.1 |
| **FR-03** | Ketika Orang Tua Santri berhasil masuk untuk pertama kali dan belum pernah memberikan persetujuan tertulis, sistem harus menampilkan formulir persetujuan pemrosesan data pribadi anak dan menahan tampilan data santri hingga persetujuan diberikan. | Must | UR-11 | Memenuhi kewajiban persetujuan eksplisit untuk data pribadi anak sesuai UU No. 27 Tahun 2022. | UC-01 | AC-03.1, AC-03.2 |
| **FR-04** | Ketika Pengurus TPA mengirimkan formulir santri baru dengan seluruh kolom wajib terisi (nama lengkap santri, asal, alamat tempat tinggal, alasan masuk, Tahun Ajaran, dan nomor WhatsApp orang tua), sistem harus menyimpan data santri tersebut ke dalam Tahun Ajaran yang dipilih. | Must | UR-01 | Menggantikan buku induk fisik dalam pencatatan identitas santri baru per Tahun Ajaran. | UC-02 | AC-04.1, AC-04.2 |
| **FR-05** | Ketika Pengurus TPA memilih salah satu Tahun Ajaran pada halaman daftar santri, sistem harus menampilkan hanya daftar santri yang terdaftar pada Tahun Ajaran tersebut. | Must | UR-01 | Memisahkan basis data santri antarangkatan sesuai praktik pencatatan TPA berjalan. | UC-02 | AC-05.1 |
| **FR-06** | Ketika Pengurus TPA memilih bulan tagihan tertentu dan mengubah status iuran santri menjadi `Lunas` atau `Belum Lunas`, sistem harus menyimpan status pembayaran tersebut beserta tanggal pembaruannya. | Must | UR-02 | Menggantikan kartu iuran fisik dan rekap manual Excel yang rawan hilang. | UC-03 | AC-06.1, AC-06.2 |
| **FR-07** | Ketika Pengurus TPA memilih filter status `Belum Lunas` pada bulan dan Tahun Ajaran tertentu, sistem harus menampilkan daftar santri yang berstatus `Belum Lunas` beserta jumlah total santri tersebut. | Must | UR-03 | Mempercepat rekap akhir bulan (sekitar tanggal 28) untuk penagihan kepada anak atau orang tua. | UC-03 | AC-07.1, AC-07.2 |
| **FR-08** | Ketika Pengajar membuka halaman presensi untuk suatu tanggal dan Tahun Ajaran aktif, sistem harus menetapkan status kehadiran bawaan seluruh santri pada daftar tersebut sebagai `Hadir`. | Must | UR-04 | Menerapkan metode pengecualian agar pengajar tidak memanggil nama santri satu per satu. | UC-04 | AC-08.1 |
| **FR-09** | Ketika Pengajar mengubah status santri tertentu menjadi `Tidak Hadir`, `Sakit`, atau `Izin` lalu menekan tombol simpan presensi, sistem harus merekam status pengecualian tersebut bagi santri yang ditandai dan merekam status `Hadir` bagi santri lainnya pada tanggal yang dipilih. | Must | UR-04 | Mempersingkat waktu pencatatan presensi kelas sekaligus menyimpan data presensi harian secara lengkap. | UC-04 | AC-09.1, AC-09.2 |
| **FR-10** | Ketika Pengajar memilih seorang santri pada halaman log hafalan, sistem harus menampilkan riwayat hafalan dan status paling akhir (`Lancar` atau `Mengulang`) milik santri tersebut di atas formulir pencatatan baru. | Must | UR-06 | Menjadi acuan langsung bagi pengajar untuk menentukan apakah santri harus mengulang atau melanjutkan ayat/halaman pada pertemuan tersebut. | UC-05 | AC-10.1, AC-10.2 |
| **FR-11** | Ketika Pengajar mengisi Nama Surah atau Jilid, Ayat atau Halaman, dan Status (`Lancar` atau `Mengulang`) lalu menekan tombol simpan, sistem harus menambahkan entri log hafalan baru ke riwayat santri beserta tanggal pencatatan. | Must | UR-05 | Menggantikan buku *mutaba'ah* fisik dengan kolom pencatatan ringkas yang sesuai kebiasaan pengajar TPA. | UC-05 | AC-11.1, AC-11.2 |
| **FR-12** | Selama Orang Tua Santri yang telah menyetujui formulir persetujuan data membuka dasbor pemantauan, sistem harus menampilkan data presensi harian, riwayat log hafalan harian, dan status iuran bulanan milik anak yang terhubung dengan nomor WhatsApp akunnya saja. | Must | UR-07 | Memberikan transparansi informasi harian kepada orang tua tanpa tercampur chat grup WhatsApp dan menjaga privasi antarkeluarga. | UC-06 | AC-12.1 |
| **FR-13** | Ketika pemicu waktu harian mencapai pukul 23:59 WIB atau Pengurus TPA menekan tombol buat cadangan manual, sistem harus menyimpan satu arsip salinan cadangan data santri, iuran bulanan, presensi, dan log hafalan beserta penanda waktu pembuatannya. | Should | UR-08 | Menghilangkan ketergantungan pada penyalinan berkas Excel manual di komputer cadangan dan mengurangi risiko kehilangan data. | UC-07 | AC-13.1, AC-13.2 |
| **FR-14** | Ketika Pengurus TPA menekan tombol unduh pada halaman pencadangan data, sistem harus menghasilkan dan mengunduhkan berkas cadangan data iuran dan presensi dalam format CSV atau JSON. | Should | UR-08 | Memungkinkan pengurus menyimpan salinan arsip di perangkat lokal untuk kebutuhan pelaporan atau pemulihan. | UC-07 | AC-14.1 |
| **FR-15** | Selama tanggal kalender berada pada rentang tanggal 25 hingga hari terakhir bulan berjalan dan status iuran santri pada bulan tersebut bernilai `Belum Lunas`, sistem harus menampilkan pemberitahuan pengingat jatuh tempo iuran pada dasbor Orang Tua Santri terkait dan ringkasan tagihan Pengurus TPA. | Should | UR-09 | Mengatasi keterlambatan iuran yang disebabkan orang tua lupa jadwal jatuh tempo di akhir bulan. | UC-08 | AC-15.1, AC-15.2 |
| **FR-16** | Ketika status iuran bulanan seorang santri diperbarui menjadi `Lunas` untuk bulan berjalan, sistem harus menghilangkan pemberitahuan pengingat jatuh tempo bulan tersebut dari dasbor Orang Tua Santri terkait. | Should | UR-09 | Memastikan orang tua yang telah melunasi iuran tidak lagi menerima pengingat tagihan untuk bulan yang sama. | UC-08 | AC-16.1 |

### 3.2 Acceptance Criteria

| ID | Diberikan (keadaan awal) | Ketika (pemicu) | Maka (hasil yang bisa diamati) |
| :--- | :--- | :--- | :--- |
| **AC-01.1** | Akun Pengurus TPA (`pengurus01`) dan Pengajar (`pengajar01`) telah terdaftar di sistem. | Pengguna memasukkan kredensial `pengurus01` yang valid dan menekan tombol masuk. | Sistem mengarahkan pengguna ke halaman manajemen Pengurus TPA (Data Santri, Iuran Bulanan, Pencadangan) dan menu khusus Pengajar/Orang Tua tidak terbuka sebagai beranda. |
| **AC-01.2** | Akun Orang Tua Santri dengan nomor WhatsApp `081234567890` telah terdaftar dan pernah menyetujui formulir persetujuan data. | Orang Tua Santri memasukkan nomor `081234567890` beserta kode akses yang valid dan menekan tombol masuk. | Sistem mengarahkan pengguna ke dasbor pemantauan anak yang terhubung dengan nomor `081234567890`. |
| **AC-02.1** | Pengguna berada di halaman masuk sistem. | Pengguna memasukkan nomor WhatsApp `089999999999` yang tidak terdaftar atau kata sandi yang salah lalu menekan tombol masuk. | Sistem menolak akses masuk, tetap berada di halaman masuk, dan menampilkan pesan `"Nomor WhatsApp atau kata sandi tidak valid."` |
| **AC-03.1** | Orang Tua Santri dengan nomor WhatsApp `081398765432` baru pertama kali masuk dan belum pernah menyetujui formulir persetujuan data. | Orang Tua Santri berhasil masuk, membaca formulir persetujuan data pribadi anak, mencentang kotak persetujuan, dan menekan tombol `"Setujui dan Lanjutkan ke Dasbor"`. | Sistem mencatat persetujuan beserta tanggalnya dan langsung menampilkan dasbor pemantauan anak. |
| **AC-03.2** | Orang Tua Santri berada pada halaman formulir persetujuan data pribadi anak saat login pertama. | Orang Tua Santri menekan tombol `"Tolak dan Keluar"` tanpa mencentang persetujuan. | Data presensi dan hafalan anak tidak ditampilkan, sesi dihentikan, dan pengguna dikembalikan ke halaman masuk. |
| **AC-04.1** | Pengurus TPA berada di halaman Manajemen Data Santri dengan Tahun Ajaran `2026/2027` tersedia. | Pengurus TPA mengisi nama `Ahmad Fauzan`, asal `SDN 01`, alamat `Jl. Merpati No. 4`, alasan masuk `Ingin lancar membaca Al-Qur'an`, nomor WhatsApp orang tua `081234567890`, memilih Tahun Ajaran `2026/2027`, dan menekan `"Simpan Data Santri"`. | Data `Ahmad Fauzan` tersimpan dan langsung muncul dalam tabel daftar santri pada kelompok Tahun Ajaran `2026/2027`. |
| **AC-04.2** | Pengurus TPA membuka formulir pendaftaran santri baru. | Pengurus TPA mengosongkan kolom Nomor WhatsApp Orang Tua atau Nama Santri lalu menekan `"Simpan Data Santri"`. | Sistem menolak penyimpanan, menandai kolom yang kosong, dan menampilkan pesan bahwa seluruh kolom wajib harus diisi. |
| **AC-05.1** | Sistem menyimpan 2 santri pada Tahun Ajaran `2025/2026` dan 3 santri pada Tahun Ajaran `2026/2027`. | Pengurus TPA memilih filter Tahun Ajaran `2025/2026`. | Tabel daftar santri menampilkan tepat 2 santri Tahun Ajaran `2025/2026` dan tidak menampilkan santri dari `2026/2027`. |
| **AC-06.1** | Santri `Siti Aisyah` memiliki status iuran `Belum Lunas` untuk bulan November 2026. | Pengurus TPA menekan tombol `"Tandai Lunas"` pada baris `Siti Aisyah` untuk bulan November 2026. | Status iuran `Siti Aisyah` untuk November 2026 berubah menjadi `Lunas` dan kolom tanggal pembaruan menampilkan tanggal hari ini. |
| **AC-06.2** | Santri `Siti Aisyah` berstatus `Lunas` untuk bulan November 2026. | Pengurus TPA menekan tombol `"Ubah ke Belum Lunas"` pada baris `Siti Aisyah`. | Status iuran `Siti Aisyah` untuk November 2026 kembali menjadi `Belum Lunas`. |
| **AC-07.1** | Pada Tahun Ajaran `2026/2027` bulan November 2026, terdapat 1 santri berstatus `Lunas` (`Ahmad Fauzan`) dan 2 santri berstatus `Belum Lunas` (`Siti Aisyah`, `Muhammad Rizky`). | Pengurus TPA memilih filter status `Belum Lunas` untuk bulan November 2026. | Sistem menampilkan hanya `Siti Aisyah` dan `Muhammad Rizky` serta menampilkan ringkasan `"Total Belum Lunas: 2 Santri"`. |
| **AC-07.2** | Seluruh santri pada Tahun Ajaran `2026/2027` bulan November 2026 berstatus `Lunas`. | Pengurus TPA memilih filter status `Belum Lunas`. | Daftar tampil kosong dengan keterangan `"Total Belum Lunas: 0 Santri"`. |
| **AC-08.1** | Tahun Ajaran `2026/2027` memiliki 12 santri aktif dan belum ada presensi untuk tanggal 1 Desember 2026. | Pengajar membuka halaman Presensi dan memilih tanggal 1 Desember 2026 serta Tahun Ajaran `2026/2027`. | Ke-12 santri tampil di daftar dengan status awal seluruhnya terpilih sebagai `Hadir`. |
| **AC-09.1** | Pengajar berada di halaman Presensi tanggal 1 Desember 2026 untuk 12 santri yang seluruhnya berstatus bawaan `Hadir`. | Pengajar mengubah status `Siti Aisyah` menjadi `Sakit` dan `Muhammad Rizky` menjadi `Izin`, lalu menekan `"Simpan Presensi Kelas"`. | Sistem menyimpan presensi tanggal 1 Desember 2026 dengan rincian: 10 santri berstatus `Hadir`, 1 santri `Sakit`, dan 1 santri `Izin`. |
| **AC-09.2** | Presensi tanggal 1 Desember 2026 untuk Tahun Ajaran `2026/2027` sudah pernah disimpan sebelumnya. | Pengajar mengubah status `Siti Aisyah` menjadi `Hadir` pada tanggal yang sama lalu menekan `"Simpan Presensi Kelas"`. | Sistem memperbarui catatan presensi tanggal 1 Desember 2026 tanpa membuat baris catatan presensi ganda untuk tanggal dan santri yang sama. |
| **AC-10.1** | Santri `Ahmad Fauzan` memiliki log hafalan terakhir tertanggal 30 November 2026 dengan materi `An-Naba Ayat 1-15` dan status `Mengulang`. | Pengajar memilih nama `Ahmad Fauzan` pada halaman Log Hafalan. | Bagian atas formulir langsung menampilkan riwayat `30 November 2026 — An-Naba Ayat 1-15 — Mengulang` sebelum Pengajar mengisi log baru. |
| **AC-10.2** | Santri baru `Zaid` belum memiliki catatan log hafalan sama sekali. | Pengajar memilih nama `Zaid` pada halaman Log Hafalan. | Bagian riwayat menampilkan keterangan `"Belum ada riwayat hafalan"` dan formulir input log baru tetap dapat diisi. |
| **AC-11.1** | Pengajar berada pada halaman Log Hafalan untuk santri `Ahmad Fauzan` pada tanggal 1 Desember 2026. | Pengajar mengisi Surah/Jilid `An-Naba`, Ayat/Halaman `Ayat 1-20`, memilih status `Lancar`, dan menekan `"Simpan Log Hafalan"`. | Entri baru (`1 Desember 2026 — An-Naba — Ayat 1-20 — Lancar`) tersimpan dan langsung muncul di posisi teratas riwayat hafalan `Ahmad Fauzan`. |
| **AC-11.2** | Pengajar membuka formulir input Log Hafalan untuk santri `Ahmad Fauzan`. | Pengajar mengosongkan kolom Surah/Jilid atau belum memilih status `Lancar`/`Mengulang`, lalu menekan `"Simpan Log Hafalan"`. | Sistem menolak penyimpanan dan menampilkan pesan bahwa Nama Surah/Jilid, Ayat/Halaman, dan Status wajib diisi. |
| **AC-12.1** | Santri `Siti Aisyah` terhubung dengan nomor WhatsApp `081398765432` (Orang Tua A) dan `Ahmad Fauzan` terhubung dengan `081234567890` (Orang Tua B). Orang Tua A sudah menyetujui formulir persetujuan. | Orang Tua A membuka dasbor pemantauan anak. | Dasbor menampilkan presensi harian, riwayat hafalan, dan status iuran milik `Siti Aisyah` saja, dan data milik `Ahmad Fauzan` tidak tampil maupun tidak bisa diakses. |
| **AC-13.1** | Sistem memuat data santri, iuran, presensi, dan log hafalan, dan Pengurus TPA berada di halaman Pencadangan Data. | Pemicu waktu mencapai pukul 23:59 WIB atau Pengurus TPA menekan tombol `"Buat Cadangan Manual Sekarang"`. | Satu entri arsip cadangan baru muncul di daftar riwayat pencadangan lengkap dengan ID arsip dan stempel waktu pembuatannya. |
| **AC-13.2** | Pengguna masuk dengan peran Pengajar atau Orang Tua Santri. | Pengguna mencoba mengakses halaman atau fitur Pencadangan Data. | Sistem menolak akses dan tidak menampilkan data maupun tombol unduh cadangan. |
| **AC-14.1** | Terdapat minimal satu entri data santri, iuran, dan presensi di sistem. | Pengurus TPA menekan tombol `"Unduh Data Iuran & Presensi (CSV)"` atau `"Unduh Arsip Lengkap (JSON)"`. | Peramban mengunduh berkas `.csv` atau `.json` yang tidak kosong dan berisi data iuran serta presensi sesuai catatan di sistem. |
| **AC-15.1** | Tanggal sistem adalah 28 November 2026 (berada di rentang tanggal 25–akhir bulan) dan status iuran `Siti Aisyah` bulan November 2026 adalah `Belum Lunas`. | Orang Tua `Siti Aisyah` membuka dasbor pemantauan dan Pengurus TPA membuka halaman Iuran Bulanan. | Dasbor Orang Tua menampilkan kotak pemberitahuan pengingat jatuh tempo bulan November 2026, dan halaman Iuran Pengurus menampilkan peringatan jumlah santri belum lunas akhir bulan. |
| **AC-15.2** | Tanggal sistem adalah 10 November 2026 (sebelum tanggal 25) dan status iuran `Siti Aisyah` bulan November 2026 adalah `Belum Lunas`. | Orang Tua `Siti Aisyah` membuka dasbor pemantauan. | Status iuran bulan November 2026 tampil `Belum Lunas`, tetapi kotak pemberitahuan pengingat jatuh tempo tidak tampil. |
| **AC-16.1** | Tanggal sistem adalah 28 November 2026 dan pemberitahuan pengingat jatuh tempo tampil di dasbor Orang Tua `Siti Aisyah`. | Pengurus TPA mengubah status iuran `Siti Aisyah` bulan November 2026 menjadi `Lunas`, lalu Orang Tua `Siti Aisyah` memuat ulang dasbornya. | Status iuran pada dasbor Orang Tua berubah menjadi `Lunas` dan pemberitahuan pengingat jatuh tempo untuk bulan November 2026 tidak lagi tampil. |

### 3.3 Diagram Use Case

Diagram use case: lihat `usecase.png` (jalur relatif repositori: `docs/gambar/usecase.png`).

![Diagram Use Case Sistem Informasi TPA](usecase.png)

*Diagram Use Case Sistem Informasi TPA*

Keterangan notasi diagram:
- **Batas sistem:** Kotak berlabel *Sistem Informasi TPA* membatasi seluruh use case (`UC-01` s.d. `UC-08`) dari aktor di luar kotak.
- **Aktor manusia (*stickman*):** Pengurus TPA, Pengajar, dan Orang Tua Santri.
- **Aktor pemicu waktu (*clockhead*):** Waktu Sistem.
- **Relasi `«include»`:** Use case `UC-02`, `UC-03`, `UC-04`, `UC-05`, dan `UC-06` selalu menyertakan `UC-01` (autentikasi pengguna dan validasi persetujuan data).
- **Relasi `«extend»`:** Use case `UC-08` memperluas `UC-06` dan `UC-03` ketika tanggal kalender memasuki rentang jatuh tempo (tanggal 25 hingga akhir bulan) dan status iuran masih `Belum Lunas`.

### 3.4 Skenario Use Case

#### UC-01 Masuk ke Sistem dan Menyetujui Kebijakan Data

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Use Case** | Masuk ke Sistem dan Menyetujui Kebijakan Data |
| **No. Usecase** | UC-01 |
| **Aktor** | Pengurus TPA, Pengajar, Orang Tua Santri |
| **Tujuan** | Mengautentikasi pengguna sesuai perannya dan memastikan Orang Tua Santri menyetujui pemrosesan data pribadi anak sebelum mengakses data. |
| **Deskripsi** | Pengguna masuk ke sistem menggunakan kredensial atau nomor WhatsApp terdaftar, dan khusus Orang Tua Santri wajib menyetujui formulir persetujuan data pada akses pertama. |
| **Kondisi Awal** | Akun pengguna (Pengurus TPA, Pengajar, atau nomor WhatsApp Orang Tua Santri) sudah terdaftar di sistem. |
| **Trigger** | Pengguna membuka halaman utama Sistem Informasi TPA dan memilih peran untuk masuk. |
| **Kebutuhan terkait** | FR-01, FR-02, FR-03 |

**Skenario Normal 1 "Masuk sebagai Pengurus TPA atau Pengajar"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih tab peran (Pengurus TPA atau Pengajar), memasukkan nama pengguna dan kata sandi, lalu menekan tombol `"Masuk ke Sistem"`. | 2. Memverifikasi kecocokan kredensial dengan akun terdaftar. |
| | 3. Mengarahkan pengguna ke halaman beranda sesuai perannya. |

*Kondisi akhir Skenario Normal 1:* Pengguna terautentikasi dengan hak akses sesuai perannya.

**Skenario Normal 2 "Masuk Pertama Kali sebagai Orang Tua Santri dengan Persetujuan Data"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih tab peran Orang Tua Santri, memasukkan nomor WhatsApp terdaftar dan kode akses, lalu menekan tombol `"Masuk ke Sistem"`. | 2. Memverifikasi nomor WhatsApp dan mendeteksi bahwa akun belum memiliki catatan persetujuan data pribadi. |
| | 3. Menampilkan Formulir Persetujuan Pemrosesan Data Pribadi Anak (UU No. 27/2022). |
| 4. Membaca pernyataan, mencentang kotak persetujuan, dan menekan tombol `"Setujui dan Lanjutkan ke Dasbor"`. | 5. Menyimpan status persetujuan beserta tanggal persetujuan, lalu mengarahkan ke Dasbor Pemantauan Orang Tua. |

*Kondisi akhir Skenario Normal 2:* Persetujuan tertulis tercatat dan Orang Tua Santri berada di dasbor pemantauan anaknya.

**Skenario Alternatif 1 "Masuk Ulang Orang Tua Santri yang Sudah Pernah Menyetujui"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memasukkan nomor WhatsApp terdaftar dan kode akses lalu menekan `"Masuk ke Sistem"`. | 2. Memverifikasi bahwa akun sudah memiliki catatan persetujuan data. |
| | 3. Langsung menampilkan Dasbor Pemantauan Orang Tua tanpa menampilkan ulang formulir persetujuan. |

*Kondisi akhir Skenario Alternatif 1:* Orang Tua Santri langsung mengakses dasbor pemantauan anaknya.

**Skenario Tidak Normal 1 "Kredensial Tidak Valid atau Nomor WhatsApp Tidak Terdaftar"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memasukkan kredensial atau nomor WhatsApp yang salah, lalu menekan `"Masuk ke Sistem"`. | 2. Gagal menemukan kecocokan akun. |
| | 3. Menolak masuk dan menampilkan pesan `"Nomor WhatsApp atau kata sandi tidak valid."` |

*Kondisi akhir Skenario Tidak Normal 1:* Pengguna tetap berada di halaman masuk tanpa sesi aktif.

**Skenario Tidak Normal 2 "Orang Tua Santri Menolak Formulir Persetujuan Data"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Pada tampilan formulir persetujuan data, menekan tombol `"Tolak dan Keluar"`. | 2. Tidak menyimpan persetujuan, tidak menampilkan data santri, dan menghentikan sesi masuk. |
| | 3. Mengembalikan pengguna ke halaman masuk sistem. |

*Kondisi akhir Skenario Tidak Normal 2:* Tidak ada data pribadi anak yang ditampilkan dan sesi berakhir.

---

#### UC-02 Mengelola Data Santri dan Tahun Ajaran

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Use Case** | Mengelola Data Santri dan Tahun Ajaran |
| **No. Usecase** | UC-02 |
| **Aktor** | Pengurus TPA |
| **Tujuan** | Mendaftarkan data santri baru dan mengelompokkan daftar santri berdasarkan Tahun Ajaran. |
| **Deskripsi** | Pengurus TPA menambahkan atau mengubah identitas santri baru beserta nomor WhatsApp orang tua dan memfilter tampilan santri per Tahun Ajaran. |
| **Kondisi Awal** | Pengurus TPA telah berhasil masuk ke sistem (UC-01). |
| **Trigger** | Pengurus TPA membuka menu Data Santri. |
| **Kebutuhan terkait** | FR-04, FR-05 |

**Skenario Normal 1 "Mendaftarkan Santri Baru"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Menekan tombol `"+ Tambah Santri Baru"`. | 2. Menampilkan formulir pendaftaran santri baru. |
| 3. Mengisi nama lengkap santri, asal, alamat tempat tinggal, alasan masuk, nomor WhatsApp orang tua, dan memilih Tahun Ajaran, lalu menekan `"Simpan Data Santri"`. | 4. Memvalidasi kelengkapan seluruh kolom wajib. |
| | 5. Menyimpan data santri ke dalam Tahun Ajaran yang dipilih dan memperbarui tabel daftar santri. |

*Kondisi akhir Skenario Normal 1:* Data santri baru tersimpan dan terhubung ke Tahun Ajaran serta nomor WhatsApp orang tua.

**Skenario Normal 2 "Menyaring Daftar Santri Berdasarkan Tahun Ajaran"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih salah satu Tahun Ajaran pada dropdown filter Tahun Ajaran. | 2. Mengambil dan menampilkan hanya daftar santri yang terdaftar pada Tahun Ajaran tersebut. |

*Kondisi akhir Skenario Normal 2:* Tabel hanya menampilkan santri pada Tahun Ajaran terpilih.

**Skenario Tidak Normal 1 "Data Wajib Pendaftaran Tidak Lengkap"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Mengirimkan formulir pendaftaran dengan mengosongkan satu atau lebih kolom wajib. | 2. Mendeteksi kolom wajib yang kosong. |
| | 3. Membatalkan penyimpanan dan menampilkan pesan kesalahan pada kolom yang harus dilengkapi. |

*Kondisi akhir Skenario Tidak Normal 1:* Data tidak tersimpan dan formulir tetap menampilkan isian sebelumnya untuk diperbaiki.

---

#### UC-03 Mengelola Status dan Rekap Iuran Bulanan

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Use Case** | Mengelola Status dan Rekap Iuran Bulanan |
| **No. Usecase** | UC-03 |
| **Aktor** | Pengurus TPA |
| **Tujuan** | Mencatat status pembayaran iuran bulanan santri dan menampilkan daftar santri yang belum melunasi iuran pada akhir bulan. |
| **Deskripsi** | Pengurus TPA memilih bulan dan Tahun Ajaran, memperbarui status iuran menjadi `Lunas` atau `Belum Lunas`, serta memfilter daftar penunggak. |
| **Kondisi Awal** | Pengurus TPA telah masuk ke sistem (UC-01) dan terdapat data santri pada Tahun Ajaran terkait (UC-02). |
| **Trigger** | Pengurus TPA membuka menu Iuran Bulanan. |
| **Kebutuhan terkait** | FR-06, FR-07, FR-15, FR-16 |

**Skenario Normal 1 "Memperbarui Status Pembayaran Iuran Santri"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih Tahun Ajaran dan bulan tagihan. | 2. Menampilkan daftar santri beserta status iuran (`Lunas` / `Belum Lunas`) dan tanggal pembaruan terakhir. |
| 3. Menekan tombol `"Tandai Lunas"` atau `"Ubah ke Belum Lunas"` pada baris santri tertentu. | 4. Menyimpan perubahan status iuran dan mencatat tanggal pembaruan. |
| | 5. Memperbarui tampilan status pada tabel dan memperhitungkan ulang jumlah penunggak. |

*Kondisi akhir Skenario Normal 1:* Status iuran santri untuk bulan tersebut diperbarui beserta tanggal pembaruannya.

**Skenario Normal 2 "Memfilter Daftar Santri Belum Lunas Akhir Bulan"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih tab filter `"Belum Lunas"` untuk bulan berjalan (sekitar tanggal 28). | 2. Menyaring daftar sehingga hanya menampilkan santri berstatus `Belum Lunas` dan menampilkan angka total penunggak. |

*Kondisi akhir Skenario Normal 2:* Pengurus TPA memperoleh daftar lengkap santri yang perlu ditagih beserta nomor WhatsApp orang tuanya.

**Skenario Alternatif 1 "Seluruh Santri Sudah Melunasi Iuran"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih tab filter `"Belum Lunas"`. | 2. Mendeteksi tidak ada santri berstatus `Belum Lunas` pada bulan dan Tahun Ajaran tersebut. |
| | 3. Menampilkan tabel kosong dengan keterangan `"Total Belum Lunas: 0 Santri"`. |

*Kondisi akhir Skenario Alternatif 1:* Pengurus TPA mengetahui bahwa seluruh tagihan bulan tersebut sudah lunas.

---

#### UC-04 Mencatat Presensi Santri Metode Pengecualian

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Use Case** | Mencatat Presensi Santri Metode Pengecualian |
| **No. Usecase** | UC-04 |
| **Aktor** | Pengajar |
| **Tujuan** | Mencatat kehadiran seluruh santri dalam satu kelas dengan hanya menandai santri yang tidak hadir, sakit, atau izin. |
| **Deskripsi** | Pengajar membuka daftar kelas di ponsel, membiarkan santri yang masuk pada status bawaan `Hadir`, menandai hanya santri yang absen, lalu menyimpan dalam satu kali kirim. |
| **Kondisi Awal** | Pengajar telah masuk ke sistem (UC-01) dan terdapat daftar santri pada Tahun Ajaran aktif (UC-02). |
| **Trigger** | Pengajar membuka menu Presensi Kelas saat sesi belajar TPA berlangsung. |
| **Kebutuhan terkait** | FR-08, FR-09 |

**Skenario Normal 1 "Menyimpan Presensi dengan Beberapa Santri Tidak Hadir"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih tanggal sesi dan Tahun Ajaran aktif. | 2. Menampilkan daftar seluruh santri pada Tahun Ajaran tersebut dengan status bawaan seluruhnya `Hadir`. |
| 3. Menekan tombol `Tidak Hadir`, `Sakit`, atau `Izin` hanya pada nama santri yang tidak masuk. | 4. Memperbarui ringkasan jumlah sementara pada layar (misalnya 2 Hadir, 1 Sakit). |
| 5. Menekan tombol `"Simpan Presensi Kelas"`. | 6. Merekam status pengecualian untuk santri yang ditandai dan merekam status `Hadir` untuk santri lainnya pada tanggal tersebut. |
| | 7. Menampilkan konfirmasi bahwa presensi kelas berhasil disimpan. |

*Kondisi akhir Skenario Normal 1:* Data presensi harian seluruh santri pada tanggal tersebut tersimpan dan langsung terlihat di dasbor Orang Tua Santri.

**Skenario Alternatif 1 "Seluruh Santri Hadir Tanpa Pengecualian"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih tanggal sesi dan memastikan seluruh santri masuk. | 2. Menampilkan seluruh santri berstatus bawaan `Hadir`. |
| 3. Langsung menekan tombol `"Simpan Presensi Kelas"` tanpa mengubah status siapa pun. | 4. Merekam status `Hadir` untuk seluruh santri pada tanggal tersebut. |

*Kondisi akhir Skenario Alternatif 1:* Seluruh santri tercatat `Hadir` pada tanggal sesi tersebut.

**Skenario Tidak Normal 1 "Presensi pada Tanggal yang Sama Dikirim Ulang untuk Koreksi"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Membuka tanggal yang presensinya sudah pernah disimpan, mengubah status seorang santri, lalu menekan `"Simpan Presensi Kelas"`. | 2. Mendeteksi catatan presensi untuk tanggal dan Tahun Ajaran tersebut sudah ada. |
| | 3. Memperbarui catatan yang ada (menimpa perubahan status) tanpa membuat catatan ganda, lalu menampilkan pesan pembaruan berhasil. |

*Kondisi akhir Skenario Tidak Normal 1:* Catatan presensi pada tanggal tersebut tetap satu set data yang mutakhir tanpa duplikasi.

---

#### UC-05 Melihat Riwayat dan Mencatat Log Hafalan Harian

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Use Case** | Melihat Riwayat dan Mencatat Log Hafalan Harian |
| **No. Usecase** | UC-05 |
| **Aktor** | Pengajar |
| **Tujuan** | Mengetahui capaian hafalan terakhir santri dan mencatat hasil setoran hafalan hari ini dengan cepat. |
| **Deskripsi** | Pengajar memilih santri, memeriksa status dan materi hafalan paling akhir, lalu menginput Surah/Jilid, Ayat/Halaman, dan Status `Lancar` atau `Mengulang`. |
| **Kondisi Awal** | Pengajar telah masuk ke sistem (UC-01) dan santri telah terdaftar (UC-02). |
| **Trigger** | Pengajar membuka menu Log Hafalan saat menyimak setoran santri. |
| **Kebutuhan terkait** | FR-10, FR-11 |

**Skenario Normal 1 "Melihat Riwayat Terakhir dan Menginput Log Hafalan Baru"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih Tahun Ajaran dan memilih nama santri yang menyetor hafalan. | 2. Menampilkan riwayat hafalan sebelumnya beserta status paling akhir (`Lancar` atau `Mengulang`) di bagian atas formulir. |
| 3. Mengisi kolom Nama Surah / Jilid, Ayat / Halaman, memilih status `Lancar` atau `Mengulang`, lalu menekan `"Simpan Log Hafalan"`. | 4. Memvalidasi kelengkapan isian dan menambahkan catatan log baru beserta tanggal pencatatan. |
| | 5. Memperbarui daftar riwayat hafalan santri pada layar dan menampilkan notifikasi simpan berhasil. |

*Kondisi akhir Skenario Normal 1:* Log hafalan hari ini tercatat dan menjadi status paling akhir bagi santri tersebut.

**Skenario Alternatif 1 "Santri Baru Belum Memiliki Riwayat Hafalan"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Memilih nama santri yang belum pernah menyetor hafalan. | 2. Menampilkan keterangan `"Belum ada riwayat hafalan"` pada panel riwayat. |
| 3. Mengisi Surah/Jilid, Ayat/Halaman, dan Status, lalu menekan `"Simpan Log Hafalan"`. | 4. Menyimpan catatan tersebut sebagai entri riwayat hafalan pertama santri. |

*Kondisi akhir Skenario Alternatif 1:* Entri hafalan pertama santri tersimpan.

**Skenario Tidak Normal 1 "Kolom Wajib Log Hafalan Belum Lengkap"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Menekan `"Simpan Log Hafalan"` saat Nama Surah / Jilid, Ayat / Halaman, atau Status masih kosong. | 2. Mendeteksi kolom wajib yang belum diisi. |
| | 3. Membatalkan penyimpanan dan menampilkan pesan peringatan agar kolom wajib dilengkapi. |

*Kondisi akhir Skenario Tidak Normal 1:* Tidak ada entri log tidak lengkap yang tersimpan.

---

#### UC-06 Memantau Presensi, Hafalan, dan Tagihan Iuran Anak

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Use Case** | Memantau Presensi, Hafalan, dan Tagihan Iuran Anak |
| **No. Usecase** | UC-06 |
| **Aktor** | Orang Tua Santri |
| **Tujuan** | Memantau kehadiran harian, progres hafalan/bacaan harian, serta status dan pengingat iuran bulanan anak secara langsung. |
| **Deskripsi** | Orang Tua Santri membuka dasbor pemantauan setelah masuk dan menyetujui kebijakan data untuk melihat seluruh catatan anaknya. |
| **Kondisi Awal** | Orang Tua Santri telah masuk ke sistem dan telah menyetujui formulir persetujuan data pribadi (UC-01). |
| **Trigger** | Orang Tua Santri membuka Dasbor Pemantauan Orang Tua. |
| **Kebutuhan terkait** | FR-12, FR-15, FR-16 |

**Skenario Normal 1 "Melihat Ringkasan Presensi, Log Hafalan, dan Status Iuran"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Membuka halaman Dasbor Pemantauan Orang Tua. | 2. Mengambil data hanya milik santri yang nomor WhatsApp orang tuanya cocok dengan akun yang masuk. |
| | 3. Menampilkan kartu status iuran bulan berjalan, presensi terakhir, daftar riwayat presensi harian, dan daftar log hafalan harian terurut dari tanggal paling akhir. |
| 4. Membaca pembaruan kehadiran dan status `Lancar`/`Mengulang` hafalan anaknya. | 5. (Bila tanggal berada pada rentang 25–akhir bulan dan status iuran `Belum Lunas`, sistem menampilkan banner pengingat jatuh tempo sesuai UC-08). |

*Kondisi akhir Skenario Normal 1:* Orang Tua Santri memperoleh informasi terkini mengenai kehadiran, hafalan, dan iuran anaknya.

**Skenario Tidak Normal 1 "Belum Ada Catatan Presensi atau Hafalan untuk Anak"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Membuka Dasbor Pemantauan untuk santri yang baru didaftarkan. | 2. Mendeteksi belum adanya rekaman presensi maupun log hafalan. |
| | 3. Menampilkan panel riwayat dengan keterangan `"Belum ada catatan presensi"` dan `"Belum ada catatan hafalan"` tanpa mengalami galat halaman. |

*Kondisi akhir Skenario Tidak Normal 1:* Halaman dasbor tetap tampil utuh dengan pesan informasi kosong yang jelas.

---

#### UC-07 Mencadangkan Data Iuran dan Presensi

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Use Case** | Mencadangkan Data Iuran dan Presensi |
| **No. Usecase** | UC-07 |
| **Aktor** | Pengurus TPA, Waktu Sistem |
| **Tujuan** | Menjamin ketersediaan salinan cadangan data operasional TPA secara terjadwal dan menyediakan ekspor berkas untuk Pengurus TPA. |
| **Deskripsi** | Sistem membuat arsip cadangan harian pada pukul 23:59 WIB atau secara manual saat diminta Pengurus TPA, dan Pengurus TPA dapat mengunduh berkas CSV/JSON. |
| **Kondisi Awal** | Untuk aksi manual: Pengurus TPA telah masuk ke sistem (UC-01). Untuk aksi terjadwal: layanan penjadwal waktu aktif. |
| **Trigger** | Waktu sistem mencapai pukul 23:59 WIB atau Pengurus TPA membuka menu Pencadangan. |
| **Kebutuhan terkait** | FR-13, FR-14 |

**Skenario Normal 1 "Pencadangan Terjadwal Harian oleh Waktu Sistem"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Waktu Sistem mencapai pukul 23:59 WIB. | 2. Membaca seluruh catatan santri, iuran bulanan, presensi, dan log hafalan yang tersimpan saat itu. |
| | 3. Menyimpan satu arsip cadangan baru dengan penanda waktu 23:59 WIB dan pemicu `Terjadwal`, lalu mencatat status keberhasilannya di daftar arsip. |

*Kondisi akhir Skenario Normal 1:* Arsip cadangan harian tersimpan di daftar arsip pencadangan.

**Skenario Normal 2 "Pencadangan Manual dan Unduh Berkas oleh Pengurus TPA"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Pengurus TPA membuka menu Pencadangan dan menekan `"Buat Cadangan Manual Sekarang"`. | 2. Membuat arsip cadangan seketika dengan pemicu `Manual` dan menampilkannya pada tabel daftar arsip. |
| 3. Pengurus TPA menekan `"Unduh Data Iuran & Presensi (CSV)"` atau `"Unduh Arsip Lengkap (JSON)"`. | 4. Menghasilkan berkas ekspor dan mengirimkannya untuk diunduh melalui peramban Pengurus TPA. |

*Kondisi akhir Skenario Normal 2:* Pengurus TPA memiliki salinan berkas cadangan `.csv` atau `.json` di perangkat lokalnya.

**Skenario Tidak Normal 1 "Kegagalan Penulisan Berkas Cadangan"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Pemicu pencadangan berjalan, tetapi penulisan arsip cadangan gagal (misalnya ruang simpan penuh atau kesalahan izin tulis). | 2. Mencatat status `Gagal` pada log pencadangan beserta keterangan penyebabnya tanpa mengubah atau menghapus data operasional utama. |

*Kondisi akhir Skenario Tidak Normal 1:* Data operasional utama tetap utuh dan status kegagalan pencadangan tercatat untuk ditindaklanjuti Pengurus TPA.

---

#### UC-08 Memicu Pengingat Jatuh Tempo Iuran Bulanan

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Use Case** | Memicu Pengingat Jatuh Tempo Iuran Bulanan |
| **No. Usecase** | UC-08 |
| **Aktor** | Waktu Sistem |
| **Tujuan** | Menampilkan pengingat tagihan iuran bulanan secara tepat waktu menjelang dan pada tanggal pengecekan rutin akhir bulan (tanggal 28). |
| **Deskripsi** | Pada rentang tanggal 25 hingga hari terakhir bulan berjalan, sistem menampilkan pemberitahuan jatuh tempo bagi santri yang status iurannya masih `Belum Lunas`. |
| **Kondisi Awal** | Terdapat data iuran bulanan santri untuk bulan berjalan dengan status `Belum Lunas`. |
| **Trigger** | Tanggal sistem memasuki rentang tanggal 25 hingga hari terakhir bulan berjalan. |
| **Kebutuhan terkait** | FR-15, FR-16 |

**Skenario Normal 1 "Menampilkan Pengingat Jatuh Tempo pada Rentang Tanggal 25–Akhir Bulan"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Waktu Sistem berada pada tanggal 25 hingga hari terakhir bulan berjalan. | 2. Memeriksa daftar status iuran bulan berjalan untuk seluruh santri aktif. |
| | 3. Bagi santri dengan status `Belum Lunas`, menampilkan banner pengingat jatuh tempo pada dasbor Orang Tua Santri (UC-06) dan peringatan rekap pada halaman Iuran Bulanan Pengurus (UC-03). |

*Kondisi akhir Skenario Normal 1:* Orang Tua Santri dan Pengurus TPA melihat pengingat tagihan jatuh tempo untuk seluruh santri yang belum membayar.

**Skenario Alternatif 1 "Pengingat Hilang Setelah Status Menjadi Lunas"**

| Aktor | Sistem/Software |
| :--- | :--- |
| 1. Status iuran santri diubah Pengurus TPA menjadi `Lunas` (UC-03) saat tanggal masih berada di rentang 25–akhir bulan. | 2. Mendeteksi tidak lagi terpenuhinya kondisi `Belum Lunas` untuk santri tersebut pada bulan berjalan. |
| | 3. Menghapus tampilan banner pengingat jatuh tempo pada dasbor Orang Tua Santri terkait. |

*Kondisi akhir Skenario Alternatif 1:* Pemberitahuan pengingat tidak lagi tampil bagi santri yang telah melunasi iuran.

---

## Bab 4 Kebutuhan Non-Fungsional

Setiap kebutuhan non-fungsional di bawah ini memiliki ukuran pengujian yang jelas dan bersumber dari hasil elisitasi serta studi kelayakan M2.

| ID | Kategori | Pernyataan terukur | Prioritas | Sumber | AC |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NFR-01** | Kemudahan & Efisiensi | Selama sesi pencatatan untuk 1 kelas berisi maksimal 15 santri, antarmuka Pengajar harus memungkinkan penyelesaian pengisian presensi pengecualian dan log hafalan harian dalam waktu maksimal 3 menit (180 detik). | Should | UR-10 | AC-N01.1 |
| **NFR-02** | Keamanan & Privasi | Sistem harus membatasi akses data berdasarkan peran terautentikasi sehingga Pengajar hanya mengakses presensi dan log hafalan, Pengurus TPA mengakses seluruh administrasi dan cadangan, serta Orang Tua Santri hanya mengakses data anak miliknya sendiri setelah menyetujui formulir persetujuan tertulis UU No. 27 Tahun 2022. | Must | UR-11 | AC-N02.1, AC-N02.2 |
| **NFR-03** | Portabilitas | Sistem harus menampilkan seluruh konten utama, kolom formulir, dan tombol aksi tanpa pemotongan horizontal pada layar peramban ponsel berlebar minimal 360 piksel maupun peramban desktop berlebar minimal 1280 piksel. | Must | UR-04, UR-07, UR-10 | AC-N03.1 |
| **NFR-04** | Keandalan | Jika terjadi kesalahan pengisian atau kehilangan data operasional, maka arsip cadangan terakhir harus menyimpan dan memulihkan 100 persen catatan santri, iuran bulanan, presensi, dan log hafalan yang ada pada saat arsip dibuat. | Should | UR-08 | AC-N04.1 |
| **NFR-05** | Batasan Lingkup | Sistem tidak boleh menyediakan fitur transaksi pembayaran daring (*payment gateway*) maupun penerbitan rapor pendidikan formal pada versi 1.0. | Won't | UR-12 | AC-N05.1 |

### Acceptance Criteria Kebutuhan Non-Fungsional

| ID | Diberikan (keadaan awal) | Ketika (pemicu) | Maka (hasil yang bisa diamati) |
| :--- | :--- | :--- | :--- |
| **AC-N01.1** | Kelas Tahun Ajaran `2026/2027` memiliki 15 santri dan Pengajar sudah masuk ke sistem. | Pengajar mencatat presensi pengecualian (2 santri izin/sakit) dan mengisi log hafalan untuk ke-15 santri. | Seluruh proses pengisian presensi dan 15 log hafalan selesai dan tersimpan dalam waktu tidak lebih dari 180 detik (3 menit). |
| **AC-N02.1** | Orang Tua A login dan belum menyetujui formulir persetujuan; atau Orang Tua A sudah menyetujui formulir persetujuan dan mencoba membuka tautan/ID milik santri Orang Tua B. | Sistem memproses permintaan akses halaman data santri. | Permintaan tanpa persetujuan ditahan di halaman formulir persetujuan, dan permintaan mengakses data santri milik Orang Tua B ditolak sistem. |
| **AC-N02.2** | Pengguna masuk sebagai Pengajar atau Orang Tua Santri. | Pengguna mencoba membuka halaman Data Santri, Iuran Bulanan, atau Pencadangan Data. | Sistem menolak akses halaman tersebut dan mengarahkan kembali ke halaman beranda peran masing-masing atau menampilkan penolakan akses. |
| **AC-N03.1** | Aplikasi dijalankan pada peramban dengan lebar jendela 360×800 piksel (simulasi ponsel) dan 1280×720 piksel (desktop). | Pengguna membuka halaman Masuk, Presensi Kelas, Log Hafalan, dan Dasbor Orang Tua. | Seluruh teks, input, daftar santri, dan tombol simpan tampil utuh tanpa elemen yang terpotong keluar batas layar atau bertumpuk. |
| **AC-N04.1** | Tersedia arsip cadangan `BKP-20261130-2359` yang dibuat saat terdapat 10 santri, 10 catatan iuran, 10 catatan presensi, dan 10 log hafalan. | Pengurus TPA mengunduh arsip tersebut dalam format JSON/CSV untuk verifikasi atau pemulihan. | Berkas arsip memuat tepat 10 data santri, 10 data iuran, 10 data presensi, dan 10 log hafalan secara utuh (100%). |
| **AC-N05.1** | Seluruh halaman aplikasi versi 1.0 diperiksa setelah selesai dibangun. | Penguji menelusuri seluruh menu navigasi untuk ketiga peran pengguna. | Tidak ditemukan menu, formulir, maupun tombol untuk pembayaran daring (*payment gateway*) atau cetak rapor formal. |

---

## Bab 5 Antarmuka Eksternal

### 5.1 Antarmuka Pengguna (Wireframe)

Seluruh sketsa antarmuka (wireframe) disusun dalam bentuk tata letak monokrom sederhana tanpa warna dekoratif maupun logo, serta terhubung langsung dengan use case terkait.

| Layar | Use case | Isi utama | Berkas gambar |
| :--- | :--- | :--- | :--- |
| **Layar Masuk & Persetujuan Data Pribadi** | UC-01 | Tab pemilihan peran (Orang Tua Santri, Pengajar, Pengurus TPA), kolom nomor WhatsApp / nama pengguna, kolom kata sandi, tombol *Masuk ke Sistem*, area pesan kesalahan, serta modal/layar Formulir Persetujuan Pemrosesan Data Anak (UU No. 27/2022) dengan kotak centang dan tombol *Tolak dan Keluar* / *Setujui dan Lanjutkan ke Dasbor*. | `wireframe-01-login-consent.png` (`docs/gambar/wireframe-01-login-consent.png`) |
| **Layar Manajemen Data Santri & Tahun Ajaran** | UC-02 | Filter Tahun Ajaran, kolom pencarian nama, tombol *+ Tambah Santri Baru*, tabel daftar santri (Nama, Asal, Tempat Tinggal, No. WA Orang Tua, Tahun Ajaran, tombol *Ubah*), serta formulir pendaftaran santri baru dengan tombol *Simpan Data Santri*. | `wireframe-02-data-santri.png` (`docs/gambar/wireframe-02-data-santri.png`) |
| **Layar Status dan Rekap Iuran Bulanan** | UC-03, UC-08 | Filter Tahun Ajaran, filter Bulan, tab filter status (Semua, Lunas, Belum Lunas), ringkasan Total Belum Lunas, banner peringatan akhir bulan, dan tabel santri dengan tombol *Tandai Lunas* / *Ubah ke Belum Lunas*. | `wireframe-03-iuran-bulanan.png` (`docs/gambar/wireframe-03-iuran-bulanan.png`) |
| **Layar Presensi Metode Pengecualian** | UC-04 | Pemilih Tanggal Sesi dan Tahun Ajaran, penjelasan metode pengecualian (`Hadir` sebagai bawaan), daftar santri dengan tombol cepat *Hadir* / *Tidak Hadir* / *Sakit* / *Izin*, ringkasan jumlah, dan tombol *Simpan Presensi Kelas*. | `wireframe-04-presensi-pengecualian.png` (`docs/gambar/wireframe-04-presensi-pengecualian.png`) |
| **Layar Riwayat dan Log Hafalan Harian** | UC-05 | Pemilih Tahun Ajaran dan Pilih Santri, kartu Status & Riwayat Hafalan Terakhir di bagian atas (Tanggal, Surah/Jilid, Ayat/Halaman, Status `Lancar`/`Mengulang`), dan formulir input log baru dengan tombol pilihan *Lancar* / *Mengulang* serta tombol *Simpan Log Hafalan*. | `wireframe-05-log-hafalan.png` (`docs/gambar/wireframe-05-log-hafalan.png`) |
| **Layar Dasbor Pemantauan Orang Tua** | UC-06, UC-08 | Identitas anak dan Tahun Ajaran, banner Pengingat Jatuh Tempo Iuran (tampil tanggal 25–akhir bulan jika `Belum Lunas`), kartu ringkasan status iuran dan presensi terakhir, tabel Riwayat Presensi Harian, dan tabel Log Capaian Hafalan Harian. | `wireframe-06-portal-orangtua.png` (`docs/gambar/wireframe-06-portal-orangtua.png`) |
| **Layar Pencadangan Data TPA** | UC-07 | Informasi jadwal pencadangan harian 23:59 WIB, tombol *Buat Cadangan Manual Sekarang*, tombol *Unduh Data Iuran & Presensi (CSV)* dan *Unduh Arsip Lengkap (JSON)*, serta tabel daftar arsip cadangan beserta stempel waktu dan tombol *Unduh*. | `wireframe-07-backup-data.png` (`docs/gambar/wireframe-07-backup-data.png`) |

#### Wireframe 1: Layar Masuk dan Persetujuan Data Pribadi
![Wireframe 1: Layar Masuk dan Persetujuan Data Pribadi](wireframe-01-login-consent.png)

#### Wireframe 2: Layar Manajemen Data Santri dan Tahun Ajaran
![Wireframe 2: Layar Manajemen Data Santri dan Tahun Ajaran](wireframe-02-data-santri.png)

#### Wireframe 3: Layar Status dan Rekap Iuran Bulanan
![Wireframe 3: Layar Status dan Rekap Iuran Bulanan](wireframe-03-iuran-bulanan.png)

#### Wireframe 4: Layar Presensi Metode Pengecualian
![Wireframe 4: Layar Presensi Metode Pengecualian](wireframe-04-presensi-pengecualian.png)

#### Wireframe 5: Layar Riwayat dan Log Hafalan Harian
![Wireframe 5: Layar Riwayat dan Log Hafalan Harian](wireframe-05-log-hafalan.png)

#### Wireframe 6: Layar Dasbor Pemantauan Orang Tua
![Wireframe 6: Layar Dasbor Pemantauan Orang Tua](wireframe-06-portal-orangtua.png)

#### Wireframe 7: Layar Pencadangan Data TPA
![Wireframe 7: Layar Pencadangan Data TPA](wireframe-07-backup-data.png)

### 5.2 Sistem Lain yang Terhubung

| Sistem | Data yang dipertukarkan | Arah |
| :--- | :--- | :--- |
| Tidak ada (sistem berdiri sendiri) | — | — |

---

## Bab 6 Lampiran

### 6.1 Ringkasan Elisitasi

| Teknik | Narasumber | Tanggal | Temuan utama | Bukti (artefak) |
| :--- | :--- | :--- | :--- | :--- |
| **Wawancara Mendalam (*In-depth Interview* via Zoom)** | Perwakilan Pengurus / Pengajar TPA (Bapak Didik) | 4 November 2026 | (1) Data santri baru dipisah berdasarkan Tahun Ajaran di buku induk fisik (asal, tempat tinggal, alasan masuk). (2) Pengecekan iuran rutin akhir bulan sekitar tanggal 28; rekap Excel di komputer cadangan belum lengkap dan rawan galat; orang tua sering lupa jatuh tempo. (3) Absensi memakai metode pengecualian (hanya mencatat yang tidak hadir). (4) Setoran hafalan disimak 5–20 menit/anak, dicatat Surah, Ayat, dan status mutlak `Lancar` atau `Mengulang`; jika kelas melebihi 10–15 anak per guru dipakai tutor sebaya. | Laporan Tugas M2 Kelompok 10 (`M2/Tugas M2 - RPL (1).pdf`) & rekaman wawancara Zoom |
| **Kuesioner Daring (Google Form)** | Perwakilan Orang Tua Santri (3–5 responden) | Pekan ke-5 (4–8 November 2026) | Orang tua membutuhkan transparansi harian mengenai log capaian hafalan/bacaan dan kepastian kehadiran anak di TPA, membutuhkan pengingat iuran bulanan yang jatuh tempo, dan bersedia menggunakan nomor WhatsApp untuk masuk ke portal pemantauan. | Laporan Tugas M2 Kelompok 10 & Instrumen Kuesioner pada Analisis Awal M2 |
| **Studi Kelayakan & Analisis Dokumen Awal** | Tim Kelompok 10 (Analisis Kelayakan Hukum, Teknis, Ekonomi, Operasional) | Awal Semester (M1–M2) | Data anak dan nomor kontak orang tua tunduk pada UU No. 27/2022 (UU PDP) sehingga mewajibkan formulir persetujuan tertulis (*consent form*) saat pendaftaran/login awal; sistem tidak menyediakan *payment gateway* maupun rapor formal; UI/UX pengajar harus mendukung *fast data entry* maksimal 3 menit per kelas. | Analisis Awal Sistem Informasi TPA (`M2/d97e9091-b30b-46e9-9e01-c3e2fbb4af5e (2).pdf`) |

### 6.2 Matriks Ketertelusuran

Setiap kebutuhan pengguna dari M2 (`K-01` s.d. `K-12`, dipetakan sebagai `UR-01` s.d. `UR-12`) dipetakan ke kebutuhan sistem (`FR`/`NFR`), Use Case (`UC`), dan Acceptance Criteria (`AC`). Kolom **Hasil uji** disiapkan untuk diisi pada tahap pengujian Modul 4.

| Kebutuhan pengguna (M2) | Kebutuhan sistem | Use case | Acceptance criteria | Hasil uji (diisi di M4) |
| :--- | :--- | :--- | :--- | :--- |
| **UR-01 (K-01)** Input data santri baru & kelompokkan per Tahun Ajaran | FR-04, FR-05 | UC-02 | AC-04.1, AC-04.2, AC-05.1 | |
| **UR-02 (K-02)** Catat & perbarui status iuran bulanan (Lunas/Belum Lunas) | FR-06 | UC-03 | AC-06.1, AC-06.2 | |
| **UR-03 (K-03)** Filter & tampilkan daftar santri belum lunas akhir bulan | FR-07 | UC-03 | AC-07.1, AC-07.2 | |
| **UR-04 (K-04)** Catat presensi dengan metode pengecualian | FR-08, FR-09, NFR-03 | UC-04 | AC-08.1, AC-09.1, AC-09.2, AC-N03.1 | |
| **UR-05 (K-05)** Input log hafalan harian (Surah/Jilid, Ayat/Halaman, Lancar/Mengulang) | FR-11 | UC-05 | AC-11.1, AC-11.2 | |
| **UR-06 (K-06)** Lihat riwayat dan status hafalan terakhir sebelum catat baru | FR-10 | UC-05 | AC-10.1, AC-10.2 | |
| **UR-07 (K-07)** Orang tua memantau log hafalan & presensi harian anak | FR-12, NFR-03 | UC-06 | AC-12.1, AC-N03.1 | |
| **UR-08 (K-08)** Pencadangan (*backup*) data iuran & absensi | FR-13, FR-14, NFR-04 | UC-07 | AC-13.1, AC-13.2, AC-14.1, AC-N04.1 | |
| **UR-09 (K-09)** Notifikasi pengingat iuran bulanan yang jatuh tempo | FR-15, FR-16 | UC-08, UC-06, UC-03 | AC-15.1, AC-15.2, AC-16.1 | |
| **UR-10 (K-10)** Pengajar menyelesaikan input presensi & hafalan maksimal 3 menit/kelas | NFR-01, NFR-03 | UC-04, UC-05 | AC-N01.1, AC-N03.1 | |
| **UR-11 (K-11)** Data pribadi santri & orang tua sesuai UU Pelindungan Data Pribadi | FR-01, FR-02, FR-03, NFR-02 | UC-01 | AC-01.1, AC-01.2, AC-02.1, AC-03.1, AC-03.2, AC-N02.1, AC-N02.2 | |
| **UR-12 (K-12)** Tidak ada fitur *payment gateway* maupun rapor formal | NFR-05 | — (Batasan lingkup seluruh UC) | AC-N05.1 | |

### 6.3 Riwayat Revisi

| Versi | Tanggal | Perubahan | Alasan atau temuan penyebab | Oleh |
| :--- | :--- | :--- | :--- | :--- |
| 1.0 | 1 Desember 2026 | Versi pertama untuk M3 (seluruh bab disusun dari hasil elisitasi M2 dan Analisis Awal M1/M2) | — | Kelompok 10 (Hafidz Alsina, Ahmad Gus Khafidzul Quluub, Fakhri Arrazi) |

### 6.4 Pernyataan Penggunaan AI

Dalam penyusunan dokumen SRS versi 1.0 ini, kelompok menggunakan asisten AI berbasis model bahasa besar (Gemini) untuk merapikan struktur dokumen agar sesuai dengan Templat SRS RPL 52338 dan standar ISO/IEC/IEEE 29148:2018, memformalkan kalimat kebutuhan fungsional ke dalam pola sintaks EARS, memeriksa konsistensi keterlacakan antara kebutuhan pengguna M2 (`K-01` s.d. `K-12`) dengan kebutuhan sistem (`FR`, `NFR`, `UC`, `AC`), mendeteksi serta menghilangkan kata-kata yang bersifat ambigu, dan membantu menghasilkan sketsa diagram use case serta wireframe antarmuka monokrom. Seluruh data elisitasi, temuan wawancara, angka batasan (seperti rasio kelas, durasi input 3 menit, tanggal pengecekan iuran tanggal 28, dan kepatuhan UU No. 27 Tahun 2022) murni berasal dari artefak tugas M2 Kelompok 10 dan tidak ada hasil elisitasi yang direkayasa oleh AI.

---

## Daftar Periksa Kepatuhan SRS

- [x] Setiap FR dan NFR punya ID, prioritas MoSCoW, sumber KP (`UR-nn`), dan minimal satu acceptance criteria.
- [x] Setiap kebutuhan memakai kata "harus" (atau "tidak boleh" untuk batasan Won't), satu hal per kalimat, dan mengikuti salah satu pola EARS.
- [x] Tidak ada kata kabur: "cepat", "mudah", "aman", "dll.", "jika perlu", "dapat", "terbaru", "otomatis" tanpa ukuran atau kondisi yang jelas.
- [x] Tidak ada solusi teknis di dalam kebutuhan (nama tabel database, framework, bahasa pemrograman).
- [x] Setiap KP dari M2 (`K-01` s.d. `K-12` / `UR-01` s.d. `UR-12`) muncul di matriks ketertelusuran, dan setiap FR punya sumber KP.
- [x] Nomor UC sama di diagram, skenario, tabel FR, dan tabel wireframe (`UC-01` s.d. `UC-08`).
- [x] Notasi aktor di diagram sesuai jenisnya (*stickman* untuk manusia, *clockhead* untuk pemicu waktu).
- [x] Setiap use case utama punya skenario normal, dan skenario alternatif serta tidak normal yang relevan.
- [x] Istilah domain dijelaskan di glosarium dan dipakai konsisten.
- [x] Tidak ada "TBD" atau bagian kosong.
- [x] Riwayat revisi dan pernyataan penggunaan AI sudah diisi.
