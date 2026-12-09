import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import {
  buildFullJsonExport,
  buildIuranPresensiCsv,
} from "@/lib/services/backup";

export async function GET(request: Request) {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const format = (searchParams.get("format") ?? "csv").toLowerCase();

  if (format === "csv") {
    const { filename, content } = await buildIuranPresensiCsv();
    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (format === "json") {
    const { filename, content } = await buildFullJsonExport();
    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    { error: "Format ekspor harus csv atau json." },
    { status: 400 },
  );
}
