import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import {
  createLogHafalan,
  listLogHafalanBySantri,
  listSantriOptionsByTahunAjaran,
} from "@/lib/services/hafalan";
import { listTahunAjaran } from "@/lib/services/santri";
import {
  createLogHafalanSchema,
  extractHafalanFieldErrors,
  HAFALAN_REQUIRED_ERROR_MESSAGE,
} from "@/lib/validators/hafalan";

export async function GET(request: Request) {
  const auth = await requireAuthApi([Peran.PENGAJAR]);
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const tahunAjaranIdParam = searchParams.get("tahunAjaranId");
  const santriIdParam = searchParams.get("santriId");

  const tahunAjaranList = await listTahunAjaran();
  let tahunAjaranId = tahunAjaranIdParam
    ? Number(tahunAjaranIdParam)
    : (tahunAjaranList.find((ta) => ta.aktif)?.id ?? tahunAjaranList[0]?.id ?? 0);

  if (!tahunAjaranId || Number.isNaN(tahunAjaranId)) {
    tahunAjaranId = tahunAjaranList[0]?.id ?? 0;
  }

  const santriList = tahunAjaranId
    ? await listSantriOptionsByTahunAjaran(tahunAjaranId)
    : [];

  let selectedSantriId: number | null = santriIdParam
    ? Number(santriIdParam)
    : null;

  if (
    !selectedSantriId ||
    Number.isNaN(selectedSantriId) ||
    !santriList.some((s) => s.id === selectedSantriId)
  ) {
    selectedSantriId = santriList[0]?.id ?? null;
  }

  const riwayat = selectedSantriId
    ? await listLogHafalanBySantri(selectedSantriId)
    : [];

  return NextResponse.json({
    tahunAjaranId,
    santriList,
    selectedSantriId,
    riwayat,
  });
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
      { error: HAFALAN_REQUIRED_ERROR_MESSAGE },
      { status: 400 },
    );
  }

  const parsed = createLogHafalanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: HAFALAN_REQUIRED_ERROR_MESSAGE,
        fieldErrors: extractHafalanFieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  try {
    const entry = await createLogHafalan(parsed.data);
    const riwayat = await listLogHafalanBySantri(parsed.data.santriId);
    return NextResponse.json({ entry, riwayat }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan log hafalan.";
    const status = message.includes("tidak ditemukan") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
