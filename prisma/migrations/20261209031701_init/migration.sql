-- CreateTable
CREATE TABLE "Pengguna" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "identifier" TEXT NOT NULL,
    "kataSandiHash" TEXT NOT NULL,
    "peran" TEXT NOT NULL,
    "persetujuanDataDisetujui" BOOLEAN NOT NULL DEFAULT false,
    "tanggalPersetujuan" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "TahunAjaran" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "Santri" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "namaLengkap" TEXT NOT NULL,
    "asal" TEXT NOT NULL,
    "alamat" TEXT NOT NULL,
    "alasanMasuk" TEXT NOT NULL,
    "nomorWaOrangTua" TEXT NOT NULL,
    "tahunAjaranId" INTEGER NOT NULL,
    "orangTuaId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Santri_tahunAjaranId_fkey" FOREIGN KEY ("tahunAjaranId") REFERENCES "TahunAjaran" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Santri_orangTuaId_fkey" FOREIGN KEY ("orangTuaId") REFERENCES "Pengguna" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "IuranBulanan" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "santriId" INTEGER NOT NULL,
    "bulan" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'BELUM_LUNAS',
    "tanggalPembaruan" DATETIME,
    CONSTRAINT "IuranBulanan_santriId_fkey" FOREIGN KEY ("santriId") REFERENCES "Santri" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Presensi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "santriId" INTEGER NOT NULL,
    "tanggal" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'HADIR',
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Presensi_santriId_fkey" FOREIGN KEY ("santriId") REFERENCES "Santri" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LogHafalan" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "santriId" INTEGER NOT NULL,
    "tanggal" TEXT NOT NULL,
    "surahJilid" TEXT NOT NULL,
    "ayatHalaman" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LogHafalan_santriId_fkey" FOREIGN KEY ("santriId") REFERENCES "Santri" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ArsipCadangan" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kodeArsip" TEXT NOT NULL,
    "waktuPencadangan" DATETIME NOT NULL,
    "pemicu" TEXT NOT NULL,
    "cakupanData" TEXT NOT NULL DEFAULT 'Santri, Iuran, Presensi, Hafalan',
    "status" TEXT NOT NULL,
    "namaBerkas" TEXT,
    "keteranganGagal" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "Pengguna_identifier_key" ON "Pengguna"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "TahunAjaran_nama_key" ON "TahunAjaran"("nama");

-- CreateIndex
CREATE INDEX "Santri_tahunAjaranId_idx" ON "Santri"("tahunAjaranId");

-- CreateIndex
CREATE INDEX "Santri_orangTuaId_idx" ON "Santri"("orangTuaId");

-- CreateIndex
CREATE INDEX "IuranBulanan_bulan_idx" ON "IuranBulanan"("bulan");

-- CreateIndex
CREATE UNIQUE INDEX "IuranBulanan_santriId_bulan_key" ON "IuranBulanan"("santriId", "bulan");

-- CreateIndex
CREATE INDEX "Presensi_tanggal_idx" ON "Presensi"("tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "Presensi_santriId_tanggal_key" ON "Presensi"("santriId", "tanggal");

-- CreateIndex
CREATE INDEX "LogHafalan_santriId_tanggal_idx" ON "LogHafalan"("santriId", "tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "ArsipCadangan_kodeArsip_key" ON "ArsipCadangan"("kodeArsip");
