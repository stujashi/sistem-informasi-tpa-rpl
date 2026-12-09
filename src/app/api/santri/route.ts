import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import {
  createSantri,
  listSantriByTahunAjaran,
  listTahunAjaran,
} from "@/lib/services/santri";
import {
  extractSantriFieldErrors,
  SANTRI_REQUIRED_ERROR_MESSAGE,
  santriSchema,
} from "@/lib/validators/santri";

export async function GET(request: Request) {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const tahunAjaranIdParam = searchParams.get("tahunAjaranId");
  const q = searchParams.get("q") ?? "";

  const tahunAjaranList = await listTahunAjaran();
  let selectedTahunAjaranId = tahunAjaranIdParam
    ? Number(tahunAjaranIdParam)
    : (tahunAjaranList.find((ta) => ta.aktif)?.id ?? tahunAjaranList[0]?.id);

  if (!selectedTahunAjaranId || Number.isNaN(selectedTahunAjaranId)) {
    selectedTahunAjaranId = tahunAjaranList[0]?.id ?? 0;
  }

  const santriList = selectedTahunAjaranId
    ? await listSantriByTahunAjaran(selectedTahunAjaranId, q)
    : [];

  return NextResponse.json({
    tahunAjaranList,
    selectedTahunAjaranId,
    santriList,
  });
}

export async function POST(request: Request) {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: SANTRI_REQUIRED_ERROR_MESSAGE },
      { status: 400 },
    );
  }

  const parsed = santriSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: SANTRI_REQUIRED_ERROR_MESSAGE,
        fieldErrors: extractSantriFieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  try {
    const result = await createSantri(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan data santri.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
