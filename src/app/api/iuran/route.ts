import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { requireAuthApi } from "@/lib/auth";
import { getWibMonthString } from "@/lib/date";
import { getRekapIuran, upsertStatusIuran } from "@/lib/services/iuran";
import { listTahunAjaran } from "@/lib/services/santri";
import {
  bulanRegex,
  filterStatusIuranSchema,
  updateIuranSchema,
} from "@/lib/validators/iuran";

export async function GET(request: Request) {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const tahunAjaranIdParam = searchParams.get("tahunAjaranId");
  const bulanParam = searchParams.get("bulan");
  const statusParam = searchParams.get("status") ?? "SEMUA";

  const tahunAjaranList = await listTahunAjaran();
  let tahunAjaranId = tahunAjaranIdParam
    ? Number(tahunAjaranIdParam)
    : (tahunAjaranList.find((ta) => ta.aktif)?.id ?? tahunAjaranList[0]?.id ?? 0);

  if (!tahunAjaranId || Number.isNaN(tahunAjaranId)) {
    tahunAjaranId = tahunAjaranList[0]?.id ?? 0;
  }

  const bulan =
    bulanParam && bulanRegex.test(bulanParam)
      ? bulanParam
      : getWibMonthString();

  const parsedStatus = filterStatusIuranSchema.safeParse(statusParam);
  const statusFilter = parsedStatus.success ? parsedStatus.data : "SEMUA";

  const rekap = await getRekapIuran({
    tahunAjaranId,
    bulan,
    statusFilter,
  });

  return NextResponse.json(rekap);
}

export async function PATCH(request: Request) {
  const auth = await requireAuthApi([Peran.PENGURUS_TPA]);
  if (!auth.ok) {
    return auth.response;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan pembaruan status iuran tidak valid." },
      { status: 400 },
    );
  }

  const parsed = updateIuranSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Data pembaruan status iuran tidak valid.",
      },
      { status: 400 },
    );
  }

  try {
    const updated = await upsertStatusIuran(parsed.data);
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memperbarui status iuran.";
    const status = message.includes("tidak ditemukan") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
