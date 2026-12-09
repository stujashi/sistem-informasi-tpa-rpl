import { NextResponse } from "next/server";
import { verifyCredentials } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { AUTH_ERROR_MESSAGE, loginSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: AUTH_ERROR_MESSAGE }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const firstMessage =
      parsed.error.issues[0]?.message ?? AUTH_ERROR_MESSAGE;
    return NextResponse.json({ error: firstMessage }, { status: 400 });
  }

  const result = await verifyCredentials(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const session = await getSession();
  session.penggunaId = result.user.id;
  session.identifier = result.user.identifier;
  session.peran = result.user.peran;
  session.persetujuanDataDisetujui = result.user.persetujuanDataDisetujui;
  await session.save();

  return NextResponse.json({
    peran: result.user.peran,
    persetujuanDataDisetujui: result.user.persetujuanDataDisetujui,
    redirectTo: result.redirectTo,
  });
}
