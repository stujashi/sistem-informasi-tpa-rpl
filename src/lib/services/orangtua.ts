import { StatusHafalan, StatusIuran, StatusPresensi } from "@prisma/client";
import { getSystemNow } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { evaluasiPengingatOrangTua } from "@/lib/services/pengingat";

export interface OrangTuaSantriSummary {
  id: number;
  namaLengkap: string;
  tahunAjaranNama: string;
}

export interface OrangTuaPresensiItem {
  id: number;
  tanggal: string;
  status: StatusPresensi;
}

export interface OrangTuaHafalanItem {
  id: number;
  tanggal: string;
  surahJilid: string;
  ayatHalaman: string;
  status: StatusHafalan;
}

export type OrangTuaDashboardResult =
  | { forbidden: true }
  | {
      forbidden: false;
      santriList: OrangTuaSantriSummary[];
      selectedSantri: OrangTuaSantriSummary | null;
      bulanBerjalan: string;
      bulanLabel: string;
      statusIuranBulanIni: StatusIuran;
      tampilkanPengingatJatuhTempo: boolean;
      presensiTerakhir: OrangTuaPresensiItem | null;
      riwayatPresensi: OrangTuaPresensiItem[];
      riwayatHafalan: OrangTuaHafalanItem[];
    };

export async function getOrangTuaDashboard(params: {
  orangTuaId: number;
  requestedSantriId?: number | null;
  now?: Date;
}): Promise<OrangTuaDashboardResult> {
  const now = params.now ?? getSystemNow();
  const pengingatDefault = evaluasiPengingatOrangTua({
    statusIuranBulanIni: StatusIuran.BELUM_LUNAS,
    now,
  });
  const bulanBerjalan = pengingatDefault.bulanBerjalan;
  const bulanLabel = pengingatDefault.bulanLabel;

  const ownedSantri = await prisma.santri.findMany({
    where: { orangTuaId: params.orangTuaId },
    include: { tahunAjaran: true },
    orderBy: { id: "asc" },
  });

  const santriList: OrangTuaSantriSummary[] = ownedSantri.map((s) => ({
    id: s.id,
    namaLengkap: s.namaLengkap,
    tahunAjaranNama: s.tahunAjaran.nama,
  }));

  // Isolasi ketat (FR-12, AC-12.1, AC-N02.1): tolak jika meminta ID santri milik akun lain
  if (
    params.requestedSantriId !== undefined &&
    params.requestedSantriId !== null
  ) {
    const isOwned = santriList.some((s) => s.id === params.requestedSantriId);
    if (!isOwned) {
      return { forbidden: true };
    }
  }

  const selectedSantri =
    (params.requestedSantriId
      ? santriList.find((s) => s.id === params.requestedSantriId)
      : santriList[0]) ?? null;

  if (!selectedSantri) {
    return {
      forbidden: false,
      santriList: [],
      selectedSantri: null,
      bulanBerjalan,
      bulanLabel,
      statusIuranBulanIni: StatusIuran.BELUM_LUNAS,
      tampilkanPengingatJatuhTempo: false,
      presensiTerakhir: null,
      riwayatPresensi: [],
      riwayatHafalan: [],
    };
  }

  const [iuranRecord, presensiRows, hafalanRows] = await Promise.all([
    prisma.iuranBulanan.findUnique({
      where: {
        santriId_bulan: {
          santriId: selectedSantri.id,
          bulan: bulanBerjalan,
        },
      },
    }),
    prisma.presensi.findMany({
      where: { santriId: selectedSantri.id },
      orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    }),
    prisma.logHafalan.findMany({
      where: { santriId: selectedSantri.id },
      orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    }),
  ]);

  const statusIuranBulanIni = iuranRecord?.status ?? StatusIuran.BELUM_LUNAS;
  const pengingat = evaluasiPengingatOrangTua({
    statusIuranBulanIni,
    now,
  });
  const tampilkanPengingatJatuhTempo = pengingat.aktif;

  const riwayatPresensi: OrangTuaPresensiItem[] = presensiRows.map((row) => ({
    id: row.id,
    tanggal: row.tanggal,
    status: row.status,
  }));

  const riwayatHafalan: OrangTuaHafalanItem[] = hafalanRows.map((row) => ({
    id: row.id,
    tanggal: row.tanggal,
    surahJilid: row.surahJilid,
    ayatHalaman: row.ayatHalaman,
    status: row.status,
  }));

  return {
    forbidden: false,
    santriList,
    selectedSantri,
    bulanBerjalan,
    bulanLabel,
    statusIuranBulanIni,
    tampilkanPengingatJatuhTempo,
    presensiTerakhir: riwayatPresensi[0] ?? null,
    riwayatPresensi,
    riwayatHafalan,
  };
}
