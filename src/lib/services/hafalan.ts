import { StatusHafalan } from "@prisma/client";
import { getWibDateString } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import type { CreateLogHafalanInput } from "@/lib/validators/hafalan";

export interface SantriOption {
  id: number;
  namaLengkap: string;
}

export interface LogHafalanItem {
  id: number;
  santriId: number;
  tanggal: string;
  surahJilid: string;
  ayatHalaman: string;
  status: StatusHafalan;
  createdAt: string;
}

export async function listSantriOptionsByTahunAjaran(
  tahunAjaranId: number,
): Promise<SantriOption[]> {
  return prisma.santri.findMany({
    where: { tahunAjaranId },
    select: {
      id: true,
      namaLengkap: true,
    },
    orderBy: { id: "asc" },
  });
}

export async function listLogHafalanBySantri(
  santriId: number,
): Promise<LogHafalanItem[]> {
  const rows = await prisma.logHafalan.findMany({
    where: { santriId },
    orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    santriId: row.santriId,
    tanggal: row.tanggal,
    surahJilid: row.surahJilid,
    ayatHalaman: row.ayatHalaman,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function createLogHafalan(
  input: CreateLogHafalanInput,
  now: Date = new Date(),
): Promise<LogHafalanItem> {
  const santri = await prisma.santri.findUnique({
    where: { id: input.santriId },
    select: { id: true },
  });

  if (!santri) {
    throw new Error("Data santri tidak ditemukan.");
  }

  const tanggal = getWibDateString(now);

  const created = await prisma.logHafalan.create({
    data: {
      santriId: input.santriId,
      tanggal,
      surahJilid: input.surahJilid,
      ayatHalaman: input.ayatHalaman,
      status: input.status,
      createdAt: now,
    },
  });

  return {
    id: created.id,
    santriId: created.santriId,
    tanggal: created.tanggal,
    surahJilid: created.surahJilid,
    ayatHalaman: created.ayatHalaman,
    status: created.status,
    createdAt: created.createdAt.toISOString(),
  };
}
