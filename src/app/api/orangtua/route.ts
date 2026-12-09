import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import { getOrangTuaDashboard } from "@/lib/services/orangtua";

export async function GET(request: Request) {
  const auth = await requireAuthApi([Peran.ORANG_TUA], {
    requireConsent: true,
  });
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const santriIdParam = searchParams.get("santriId");
  let requestedSantriId: number | null = null;

  if (santriIdParam !== null) {
    const parsedId = Number(santriIdParam);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return NextResponse.json(
        { error: "ID santri tidak valid." },
        { status: 400 },
      );
    }
    requestedSantriId = parsedId;
  }

  const result = await getOrangTuaDashboard({
    orangTuaId: auth.user.id,
    requestedSantriId,
  });

  if (result.forbidden) {
    return NextResponse.json(
      {
        error:
          "Akses ditolak. Anda hanya dapat mengakses data anak yang terhubung dengan nomor WhatsApp Anda.",
      },
      { status: 403 },
    );
  }

  return NextResponse.json(result);
}
