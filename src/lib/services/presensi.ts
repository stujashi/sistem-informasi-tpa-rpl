import { StatusPresensi } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { SavePresensiInput } from "@/lib/validators/presensi";

export interface PresensiSantriRow {
  santriId: number;
  namaLengkap: string;
  status: StatusPresensi;
}

export interface RingkasanPresensi {
  HADIR: number;
  TIDAK_HADIR: number;
  SAKIT: number;
  IZIN: number;
}

export interface PresensiKelasResult {
  tahunAjaranId: number;
  tanggal: string;
  sudahTersimpan: boolean;
  ringkasan: RingkasanPresensi;
  items: PresensiSantriRow[];
}

export function hitungRingkasanPresensi(
  items: { status: StatusPresensi }[],
): RingkasanPresensi {
  const ringkasan: RingkasanPresensi = {
    HADIR: 0,
    TIDAK_HADIR: 0,
    SAKIT: 0,
    IZIN: 0,
  };
  for (const item of items) {
    ringkasan[item.status] += 1;
  }
  return ringkasan;
}

export async function getPresensiKelas(params: {
  tahunAjaranId: number;
  tanggal: string;
}): Promise<PresensiKelasResult> {
  const santriList = await prisma.santri.findMany({
    where: { tahunAjaranId: params.tahunAjaranId },
    include: {
      presensi: {
        where: { tanggal: params.tanggal },
        take: 1,
      },
    },
    orderBy: { id: "asc" },
  });

  const sudahTersimpan = santriList.some((s) => s.presensi.length > 0);

  // FR-08: status bawaan seluruh santri adalah HADIR bila belum ada catatan pada tanggal tersebut
  const items: PresensiSantriRow[] = santriList.map((santri) => ({
    santriId: santri.id,
    namaLengkap: santri.namaLengkap,
    status: santri.presensi[0]?.status ?? StatusPresensi.HADIR,
  }));

  return {
    tahunAjaranId: params.tahunAjaranId,
    tanggal: params.tanggal,
    sudahTersimpan,
    ringkasan: hitungRingkasanPresensi(items),
    items,
  };
}

export async function savePresensiKelas(
  input: SavePresensiInput,
): Promise<PresensiKelasResult & { isUpdate: boolean }> {
  const santriList = await prisma.santri.findMany({
    where: { tahunAjaranId: input.tahunAjaranId },
    orderBy: { id: "asc" },
  });

  if (santriList.length === 0) {
    throw new Error("Tidak ada santri terdaftar pada Tahun Ajaran yang dipilih.");
  }

  const santriIds = santriList.map((s) => s.id);
  const existingCount = await prisma.presensi.count({
    where: {
      santriId: { in: santriIds },
      tanggal: input.tanggal,
    },
  });
  const isUpdate = existingCount > 0;

  // Peta status pengecualian dari input; santri yang tidak ditandai otomatis HADIR (FR-09)
  const statusMap = new Map<number, StatusPresensi>();
  for (const entry of input.entries) {
    statusMap.set(entry.santriId, entry.status);
  }

  // Upsert dalam transaksi berdasarkan kunci unik (santriId, tanggal) agar bebas duplikasi (AC-09.2)
  await prisma.$transaction(
    santriList.map((santri) => {
      const status = statusMap.get(santri.id) ?? StatusPresensi.HADIR;
      return prisma.presensi.upsert({
        where: {
          santriId_tanggal: {
            santriId: santri.id,
            tanggal: input.tanggal,
          },
        },
        update: { status },
        create: {
          santriId: santri.id,
          tanggal: input.tanggal,
          status,
        },
      });
    }),
  );

  const refreshed = await getPresensiKelas({
    tahunAjaranId: input.tahunAjaranId,
    tanggal: input.tanggal,
  });

  return {
    ...refreshed,
    isUpdate,
  };
}
