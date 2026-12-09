import bcrypt from "bcryptjs";
import { Peran } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { SantriInput } from "@/lib/validators/santri";

export const DEFAULT_PARENT_ACCESS_CODE = "123456";

export interface SantriWithTahunAjaran {
  id: number;
  namaLengkap: string;
  asal: string;
  alamat: string;
  alasanMasuk: string;
  nomorWaOrangTua: string;
  tahunAjaranId: number;
  tahunAjaranNama: string;
}

export async function listTahunAjaran() {
  return prisma.tahunAjaran.findMany({
    orderBy: [{ aktif: "desc" }, { nama: "desc" }],
  });
}

export async function listSantriByTahunAjaran(
  tahunAjaranId: number,
  searchQuery?: string,
): Promise<SantriWithTahunAjaran[]> {
  const trimmedSearch = searchQuery?.trim().toLowerCase() ?? "";

  const rows = await prisma.santri.findMany({
    where: { tahunAjaranId },
    include: { tahunAjaran: true },
    orderBy: { id: "asc" },
  });

  const filtered = trimmedSearch
    ? rows.filter((row) =>
        row.namaLengkap.toLowerCase().includes(trimmedSearch),
      )
    : rows;

  return filtered.map((row) => ({
    id: row.id,
    namaLengkap: row.namaLengkap,
    asal: row.asal,
    alamat: row.alamat,
    alasanMasuk: row.alasanMasuk,
    nomorWaOrangTua: row.nomorWaOrangTua,
    tahunAjaranId: row.tahunAjaranId,
    tahunAjaranNama: row.tahunAjaran.nama,
  }));
}

async function findOrCreateOrangTuaAccount(nomorWaOrangTua: string): Promise<{
  orangTuaId: number;
  createdNew: boolean;
}> {
  const existing = await prisma.pengguna.findUnique({
    where: { identifier: nomorWaOrangTua },
  });

  if (existing) {
    if (existing.peran !== Peran.ORANG_TUA) {
      throw new Error(
        "Nomor WhatsApp tersebut sudah digunakan oleh akun non-Orang Tua.",
      );
    }
    return { orangTuaId: existing.id, createdNew: false };
  }

  const kataSandiHash = await bcrypt.hash(DEFAULT_PARENT_ACCESS_CODE, 10);
  const created = await prisma.pengguna.create({
    data: {
      identifier: nomorWaOrangTua,
      kataSandiHash,
      peran: Peran.ORANG_TUA,
      persetujuanDataDisetujui: false,
      tanggalPersetujuan: null,
    },
  });

  return { orangTuaId: created.id, createdNew: true };
}

export async function createSantri(input: SantriInput): Promise<{
  santri: SantriWithTahunAjaran;
  akunOrangTuaBaru: boolean;
}> {
  const tahunAjaran = await prisma.tahunAjaran.findUnique({
    where: { id: input.tahunAjaranId },
  });

  if (!tahunAjaran) {
    throw new Error("Tahun Ajaran yang dipilih tidak ditemukan.");
  }

  const { orangTuaId, createdNew } = await findOrCreateOrangTuaAccount(
    input.nomorWaOrangTua,
  );

  const created = await prisma.santri.create({
    data: {
      namaLengkap: input.namaLengkap,
      asal: input.asal,
      alamat: input.alamat,
      alasanMasuk: input.alasanMasuk,
      nomorWaOrangTua: input.nomorWaOrangTua,
      tahunAjaranId: input.tahunAjaranId,
      orangTuaId,
    },
    include: { tahunAjaran: true },
  });

  return {
    santri: {
      id: created.id,
      namaLengkap: created.namaLengkap,
      asal: created.asal,
      alamat: created.alamat,
      alasanMasuk: created.alasanMasuk,
      nomorWaOrangTua: created.nomorWaOrangTua,
      tahunAjaranId: created.tahunAjaranId,
      tahunAjaranNama: created.tahunAjaran.nama,
    },
    akunOrangTuaBaru: createdNew,
  };
}

export async function updateSantri(
  santriId: number,
  input: SantriInput,
): Promise<SantriWithTahunAjaran> {
  const existing = await prisma.santri.findUnique({
    where: { id: santriId },
  });

  if (!existing) {
    throw new Error("Data santri tidak ditemukan.");
  }

  const tahunAjaran = await prisma.tahunAjaran.findUnique({
    where: { id: input.tahunAjaranId },
  });

  if (!tahunAjaran) {
    throw new Error("Tahun Ajaran yang dipilih tidak ditemukan.");
  }

  const { orangTuaId } = await findOrCreateOrangTuaAccount(
    input.nomorWaOrangTua,
  );

  const updated = await prisma.santri.update({
    where: { id: santriId },
    data: {
      namaLengkap: input.namaLengkap,
      asal: input.asal,
      alamat: input.alamat,
      alasanMasuk: input.alasanMasuk,
      nomorWaOrangTua: input.nomorWaOrangTua,
      tahunAjaranId: input.tahunAjaranId,
      orangTuaId,
    },
    include: { tahunAjaran: true },
  });

  return {
    id: updated.id,
    namaLengkap: updated.namaLengkap,
    asal: updated.asal,
    alamat: updated.alamat,
    alasanMasuk: updated.alasanMasuk,
    nomorWaOrangTua: updated.nomorWaOrangTua,
    tahunAjaranId: updated.tahunAjaranId,
    tahunAjaranNama: updated.tahunAjaran.nama,
  };
}
