import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { recordParentConsent, requireAuthApi } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { consentSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  const auth = await requireAuthApi([Peran.ORANG_TUA], {
    requireConsent: false,
  });
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan persetujuan tidak valid." },
      { status: 400 },
    );
  }

  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) {
    const firstMessage =
      parsed.error.issues[0]?.message ??
      "Anda harus mencentang kotak persetujuan terlebih dahulu.";
    return NextResponse.json({ error: firstMessage }, { status: 400 });
  }

  const updated = await recordParentConsent(auth.user.id);

  const session = await getSession();
  session.penggunaId = updated.id;
  session.identifier = updated.identifier;
  session.peran = updated.peran;
  session.persetujuanDataDisetujui = updated.persetujuanDataDisetujui;
  await session.save();

  return NextResponse.json({
    persetujuanDataDisetujui: updated.persetujuanDataDisetujui,
    tanggalPersetujuan: updated.tanggalPersetujuan,
    redirectTo: "/orangtua",
  });
}
