import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import { readBackupArchiveFile } from "@/lib/services/backup";

export async function GET(
  _request: Request,
  context: { params: Promise<{ kode: string }> },
) {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  const { kode } = await context.params;
  const file = await readBackupArchiveFile(kode);

  if (!file) {
    return NextResponse.json(
      { error: "Berkas arsip cadangan tidak ditemukan." },
      { status: 404 },
    );
  }

  return new NextResponse(file.content, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${file.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
