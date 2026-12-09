import { NextResponse } from "next/server";
import { PemicuCadangan, Peran, StatusCadangan } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import {
  createBackupArchive,
  listBackupArchives,
} from "@/lib/services/backup";

export async function GET() {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  const archives = await listBackupArchives();
  return NextResponse.json({ archives });
}

export async function POST() {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  const created = await createBackupArchive({
    pemicu: PemicuCadangan.MANUAL,
  });
  const archives = await listBackupArchives();

  if (created.status === StatusCadangan.GAGAL) {
    return NextResponse.json(
      {
        error:
          created.keteranganGagal ??
          "Gagal menulis berkas arsip cadangan. Data operasional tetap utuh.",
        archive: created,
        archives,
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ archive: created, archives }, { status: 201 });
}
