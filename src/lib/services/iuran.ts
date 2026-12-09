import { StatusIuran } from "@prisma/client";
import { formatBulanIndonesia, getSystemNow } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { evaluasiPengingatPengurus } from "@/lib/services/pengingat";
import type {
  FilterStatusIuran,
  UpdateIuranInput,
} from "@/lib/validators/iuran";

export interface IuranRow {
  santriId: number;
  namaLengkap: string;
  tahunAjaranId: number;
  tahunAjaranNama: string;
  nomorWaOrangTua: string;
  bulan: string;
  status: StatusIuran;
  tanggalPembaruan: string | null;
}

export interface RekapIuranResult {
  tahunAjaranId: number;
  bulan: string;
  bulanLabel: string;
  statusFilter: FilterStatusIuran;
  totalSantri: number;
  totalLunas: number;
  totalBelumLunas: number;
  tampilkanPeringatanJatuhTempo: boolean;
  items: IuranRow[];
}

export async function getRekapIuran(params: {
  tahunAjaranId: number;
  bulan: string;
  statusFilter?: FilterStatusIuran;
  now?: Date;
}): Promise<RekapIuranResult> {
  const statusFilter: FilterStatusIuran = params.statusFilter ?? "SEMUA";
  const now = params.now ?? getSystemNow();

  const santriList = await prisma.santri.findMany({
    where: { tahunAjaranId: params.tahunAjaranId },
    include: {
      tahunAjaran: true,
      iuranBulanan: {
        where: { bulan: params.bulan },
        take: 1,
      },
    },
    orderBy: { id: "asc" },
  });

  const allItems: IuranRow[] = santriList.map((santri) => {
    const record = santri.iuranBulanan[0];
    return {
      santriId: santri.id,
      namaLengkap: santri.namaLengkap,
      tahunAjaranId: santri.tahunAjaranId,
      tahunAjaranNama: santri.tahunAjaran.nama,
      nomorWaOrangTua: santri.nomorWaOrangTua,
      bulan: params.bulan,
      status: record?.status ?? StatusIuran.BELUM_LUNAS,
      tanggalPembaruan: record?.tanggalPembaruan
        ? record.tanggalPembaruan.toISOString()
        : null,
    };
  });

  const totalSantri = allItems.length;
  const totalLunas = allItems.filter(
    (item) => item.status === StatusIuran.LUNAS,
  ).length;
  const totalBelumLunas = totalSantri - totalLunas;

  const filteredItems =
    statusFilter === "SEMUA"
      ? allItems
      : allItems.filter((item) => item.status === statusFilter);

  const pengingat = evaluasiPengingatPengurus({
    bulanDilihat: params.bulan,
    totalBelumLunas,
    now,
  });

  return {
    tahunAjaranId: params.tahunAjaranId,
    bulan: params.bulan,
    bulanLabel: formatBulanIndonesia(params.bulan),
    statusFilter,
    totalSantri,
    totalLunas,
    totalBelumLunas,
    tampilkanPeringatanJatuhTempo: pengingat.aktif,
    items: filteredItems,
  };
}

export async function upsertStatusIuran(
  input: UpdateIuranInput,
  now: Date = getSystemNow(),
) {
  const santri = await prisma.santri.findUnique({
    where: { id: input.santriId },
    include: { tahunAjaran: true },
  });

  if (!santri) {
    throw new Error("Data santri tidak ditemukan.");
  }

  const saved = await prisma.iuranBulanan.upsert({
    where: {
      santriId_bulan: {
        santriId: input.santriId,
        bulan: input.bulan,
      },
    },
    update: {
      status: input.status,
      tanggalPembaruan: now,
    },
    create: {
      santriId: input.santriId,
      bulan: input.bulan,
      status: input.status,
      tanggalPembaruan: now,
    },
  });

  return {
    santriId: santri.id,
    namaLengkap: santri.namaLengkap,
    tahunAjaranId: santri.tahunAjaranId,
    tahunAjaranNama: santri.tahunAjaran.nama,
    nomorWaOrangTua: santri.nomorWaOrangTua,
    bulan: saved.bulan,
    status: saved.status,
    tanggalPembaruan: saved.tanggalPembaruan
      ? saved.tanggalPembaruan.toISOString()
      : null,
  };
}
