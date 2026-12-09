import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import { updateSantri } from "@/lib/services/santri";
import {
  extractSantriFieldErrors,
  SANTRI_REQUIRED_ERROR_MESSAGE,
  santriSchema,
} from "@/lib/validators/santri";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  const santriId = Number(id);
  if (!Number.isInteger(santriId) || santriId <= 0) {
    return NextResponse.json(
      { error: "ID santri tidak valid." },
      { status: 400 },
    );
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
    const santri = await updateSantri(santriId, parsed.data);
    return NextResponse.json({ santri });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memperbarui data santri.";
    const status = message.includes("tidak ditemukan") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
