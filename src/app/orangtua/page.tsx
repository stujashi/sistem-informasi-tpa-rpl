import Link from "next/link";
import { Peran, StatusHafalan, StatusIuran, StatusPresensi } from "@prisma/client";
import { RoleHeader } from "@/components/role-header";
import { requireAuthPage } from "@/lib/auth";
import { formatTanggalSingkatWib } from "@/lib/date";
import { getOrangTuaDashboard } from "@/lib/services/orangtua";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const LABEL_PRESENSI: Record<StatusPresensi, string> = {
  [StatusPresensi.HADIR]: "Hadir",
  [StatusPresensi.TIDAK_HADIR]: "Tidak Hadir",
  [StatusPresensi.SAKIT]: "Sakit",
  [StatusPresensi.IZIN]: "Izin",
};

interface OrangTuaPageProps {
  searchParams: Promise<{ santriId?: string }>;
}

export default async function OrangTuaDashboardPage({
  searchParams,
}: OrangTuaPageProps) {
  const user = await requireAuthPage([Peran.ORANG_TUA], {
    requireConsent: true,
  });

  const resolvedParams = await searchParams;
  let requestedSantriId: number | null = null;

  if (resolvedParams.santriId !== undefined) {
    const parsedId = Number(resolvedParams.santriId);
    requestedSantriId =
      Number.isInteger(parsedId) && parsedId > 0 ? parsedId : -1;
  }

  const dashboard = await getOrangTuaDashboard({
    orangTuaId: user.id,
    requestedSantriId,
  });

  if (dashboard.forbidden) {
    return (
      <main className="mx-auto max-w-xl px-4 py-6">
        <RoleHeader
          title="Dasbor Pemantauan Orang Tua"
          subtitle={`Nomor WhatsApp: ${user.identifier}`}
          peran={Peran.ORANG_TUA}
        />
        <section
          role="alert"
          className="mt-5 rounded-md border border-dashed border-red-600 bg-red-50 p-4 text-sm text-red-900"
        >
          <p className="font-bold">Akses Ditolak</p>
          <p className="mt-1">
            Anda hanya dapat memantau data anak yang terhubung dengan nomor
            WhatsApp akun Anda.
          </p>
          <Link
            href="/orangtua"
            className="mt-3 inline-block rounded-md border border-neutral-900 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-neutral-100"
          >
            Kembali ke Dasbor Anak Saya
          </Link>
        </section>
      </main>
    );
  }

  const selected = dashboard.selectedSantri;
  const subtitle = selected
    ? `Santri: ${selected.namaLengkap} (Tahun Ajaran ${selected.tahunAjaranNama})`
    : `Nomor WhatsApp: ${user.identifier}`;

  const tanggalPresensiSingkat = dashboard.presensiTerakhir
    ? formatTanggalSingkatWib(
        `${dashboard.presensiTerakhir.tanggal}T12:00:00+07:00`,
      ).slice(0, 6)
    : null;

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <RoleHeader
        title="Dasbor Pemantauan Orang Tua"
        subtitle={subtitle}
        peran={Peran.ORANG_TUA}
      />

      {!selected ? (
        <section className="mt-5 rounded-md border border-neutral-400 bg-white p-4 text-sm text-neutral-700">
          Belum ada data santri yang terhubung dengan nomor WhatsApp Anda.
        </section>
      ) : (
        <div className="mt-4 space-y-4">
          {/* Pemilih Anak (tampil hanya bila 1 nomor WA memiliki >1 santri, Asumsi A-08) */}
          {dashboard.santriList.length > 1 && (
            <nav
              aria-label="Pilih Anak"
              className="flex flex-wrap items-center gap-2"
            >
              <span className="text-xs font-semibold text-neutral-700">
                Pilih Anak:
              </span>
              {dashboard.santriList.map((anak) => (
                <Link
                  key={anak.id}
                  href={`/orangtua?santriId=${anak.id}`}
                  className={cn(
                    "rounded-md border px-3 py-1 text-xs font-medium",
                    anak.id === selected.id
                      ? "border-neutral-900 bg-neutral-200 font-semibold text-neutral-950"
                      : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50",
                  )}
                >
                  {anak.namaLengkap}
                </Link>
              ))}
            </nav>
          )}

          {/* Banner Pengingat Jatuh Tempo Iuran (FR-15, FR-16, UC-08) */}
          {dashboard.tampilkanPengingatJatuhTempo && (
            <section
              role="region"
              aria-label="Pengingat Jatuh Tempo Iuran"
              data-testid="banner-pengingat-iuran"
              className="rounded-md border-2 border-neutral-900 bg-neutral-100 p-4 text-sm text-neutral-900"
            >
              <p className="font-bold">[PENGINGAT JATUH TEMPO IURAN]</p>
              <p className="mt-1 leading-relaxed">
                Iuran bulan {dashboard.bulanLabel} berstatus{" "}
                <span className="font-bold">Belum Lunas</span> (batas pengecekan
                tanggal 28). Harap segera melakukan pembayaran ke pengurus TPA.
              </p>
            </section>
          )}

          {/* Kartu Ringkasan: Status Iuran Bulan Ini & Presensi Terakhir */}
          <section className="grid grid-cols-2 gap-3">
            <div
              data-testid="kartu-status-iuran"
              className="rounded-md border border-neutral-400 bg-white p-3.5"
            >
              <p className="text-xs text-neutral-600">
                Status Iuran Bulan Ini ({dashboard.bulanLabel})
              </p>
              <p className="mt-1.5 text-base font-bold text-neutral-950">
                {dashboard.statusIuranBulanIni === StatusIuran.LUNAS
                  ? "Lunas"
                  : "Belum Lunas"}
              </p>
            </div>

            <div
              data-testid="kartu-presensi-terakhir"
              className="rounded-md border border-neutral-400 bg-white p-3.5"
            >
              <p className="text-xs text-neutral-600">
                Presensi Terakhir
                {tanggalPresensiSingkat ? ` (${tanggalPresensiSingkat})` : ""}
              </p>
              <p className="mt-1.5 text-base font-bold text-neutral-950">
                {dashboard.presensiTerakhir
                  ? LABEL_PRESENSI[dashboard.presensiTerakhir.status]
                  : "Belum ada"}
              </p>
            </div>
          </section>

          {/* Panel Riwayat Presensi Harian */}
          <section className="rounded-md border border-neutral-400 bg-white p-4">
            <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
              Riwayat Presensi Harian
            </h2>

            {dashboard.riwayatPresensi.length === 0 ? (
              <p
                data-testid="presensi-kosong"
                className="mt-3 text-sm text-neutral-600"
              >
                Belum ada catatan presensi
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table
                  data-testid="tabel-presensi-orangtua"
                  className="w-full border-collapse text-left text-xs sm:text-sm"
                >
                  <thead>
                    <tr className="border border-neutral-400 bg-neutral-100 font-semibold text-neutral-900">
                      <th className="border border-neutral-400 px-3 py-2">
                        Tanggal
                      </th>
                      <th className="border border-neutral-400 px-3 py-2">
                        Status Kehadiran
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.riwayatPresensi.map((item) => {
                      const isHadir = item.status === StatusPresensi.HADIR;
                      return (
                        <tr
                          key={item.id}
                          className="border border-neutral-300"
                        >
                          <td className="border border-neutral-300 px-3 py-2 whitespace-nowrap">
                            {formatTanggalSingkatWib(
                              `${item.tanggal}T12:00:00+07:00`,
                            )}
                          </td>
                          <td className="border border-neutral-300 px-3 py-2">
                            <span
                              className={cn(
                                "inline-block rounded px-2.5 py-0.5 text-xs font-semibold",
                                isHadir
                                  ? "bg-neutral-900 text-white"
                                  : "border border-neutral-700 bg-neutral-100 text-neutral-900",
                              )}
                            >
                              {LABEL_PRESENSI[item.status]}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Panel Log Capaian Hafalan Harian */}
          <section className="rounded-md border border-neutral-400 bg-white p-4">
            <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
              Log Capaian Hafalan Harian
            </h2>

            {dashboard.riwayatHafalan.length === 0 ? (
              <p
                data-testid="hafalan-kosong"
                className="mt-3 text-sm text-neutral-600"
              >
                Belum ada catatan hafalan
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table
                  data-testid="tabel-hafalan-orangtua"
                  className="w-full border-collapse text-left text-xs sm:text-sm"
                >
                  <thead>
                    <tr className="border border-neutral-400 bg-neutral-100 font-semibold text-neutral-900">
                      <th className="border border-neutral-400 px-2 py-2 sm:px-2.5">
                        Tanggal
                      </th>
                      <th className="border border-neutral-400 px-2 py-2 sm:px-2.5">
                        Surah / Jilid
                      </th>
                      <th className="border border-neutral-400 px-2 py-2 sm:px-2.5">
                        Ayat / Halaman
                      </th>
                      <th className="border border-neutral-400 px-2 py-2 sm:px-2.5">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.riwayatHafalan.map((item) => {
                      const isLancar = item.status === StatusHafalan.LANCAR;
                      return (
                        <tr
                          key={item.id}
                          className="border border-neutral-300"
                        >
                          <td className="border border-neutral-300 px-2 py-2 sm:px-2.5 sm:whitespace-nowrap">
                            {formatTanggalSingkatWib(
                              `${item.tanggal}T12:00:00+07:00`,
                            )}
                          </td>
                          <td className="border border-neutral-300 px-2 py-2 font-medium break-words sm:px-2.5">
                            {item.surahJilid}
                          </td>
                          <td className="border border-neutral-300 px-2 py-2 break-words sm:px-2.5">
                            {item.ayatHalaman}
                          </td>
                          <td className="border border-neutral-300 px-2 py-2 sm:px-2.5">
                            <span
                              className={cn(
                                "inline-block rounded px-2 py-0.5 text-xs font-semibold",
                                isLancar
                                  ? "bg-neutral-900 text-white"
                                  : "border border-neutral-700 bg-neutral-100 text-neutral-900",
                              )}
                            >
                              {isLancar ? "Lancar" : "Mengulang"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
