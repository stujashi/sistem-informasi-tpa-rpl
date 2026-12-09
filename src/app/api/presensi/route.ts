import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import { getWibDateString } from "@/lib/date";
import {
  getPresensiKelas,
  savePresensiKelas,
} from "@/lib/services/presensi";
import { listTahunAjaran } from "@/lib/services/santri";
import {
  savePresensiSchema,
  tanggalRegex,
} from "@/lib/validators/presensi";

export async function GET(request: Request) {
  const auth = await requireAuthApi([Peran.PENGAJAR]);
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const tahunAjaranIdParam = searchParams.get("tahunAjaranId");
  const tanggalParam = searchParams.get("tanggal");

  const tahunAjaranList = await listTahunAjaran();
  let tahunAjaranId = tahunAjaranIdParam
    ? Number(tahunAjaranIdParam)
    : (tahunAjaranList.find((ta) => ta.aktif)?.id ?? tahunAjaranList[0]?.id ?? 0);

  if (!tahunAjaranId || Number.isNaN(tahunAjaranId)) {
    tahunAjaranId = tahunAjaranList[0]?.id ?? 0;
  }

  const tanggal =
    tanggalParam && tanggalRegex.test(tanggalParam)
      ? tanggalParam
      : getWibDateString();

  const data = await getPresensiKelas({
    tahunAjaranId,
    tanggal,
  });

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const auth = await requireAuthApi([Peran.PENGAJAR]);
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan penyimpanan presensi tidak valid." },
      { status: 400 },
    );
  }

  const parsed = savePresensiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Data presensi yang dikirim tidak valid.",
      },
      { status: 400 },
    );
  }

  try {
    const result = await savePresensiKelas(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan presensi kelas.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
