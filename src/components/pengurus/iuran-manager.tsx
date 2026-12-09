"use client";

import * as React from "react";
import { StatusIuran } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { formatTanggalSingkatWib } from "@/lib/date";
import type { RekapIuranResult } from "@/lib/services/iuran";
import { cn } from "@/lib/utils";
import type { FilterStatusIuran } from "@/lib/validators/iuran";

interface TahunAjaranItem {
  id: number;
  nama: string;
  aktif: boolean;
}

interface BulanOption {
  value: string;
  label: string;
}

interface IuranManagerProps {
  tahunAjaranList: TahunAjaranItem[];
  bulanOptions: BulanOption[];
  initialRekap: RekapIuranResult;
}

const FILTER_TABS: { value: FilterStatusIuran; label: string }[] = [
  { value: "SEMUA", label: "Semua" },
  { value: "LUNAS", label: "Lunas" },
  { value: "BELUM_LUNAS", label: "Belum Lunas" },
];

export function IuranManager({
  tahunAjaranList,
  bulanOptions,
  initialRekap,
}: IuranManagerProps) {
  const [tahunAjaranId, setTahunAjaranId] = React.useState<number>(
    initialRekap.tahunAjaranId,
  );
  const [bulan, setBulan] = React.useState<string>(initialRekap.bulan);
  const [statusFilter, setStatusFilter] = React.useState<FilterStatusIuran>(
    initialRekap.statusFilter,
  );
  const [rekap, setRekap] = React.useState<RekapIuranResult>(initialRekap);
  const [loading, setLoading] = React.useState(false);
  const [updatingSantriId, setUpdatingSantriId] = React.useState<number | null>(
    null,
  );
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const fetchRekap = React.useCallback(
    async (
      nextTaId: number,
      nextBulan: string,
      nextStatus: FilterStatusIuran,
    ) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          tahunAjaranId: String(nextTaId),
          bulan: nextBulan,
          status: nextStatus,
        });
        const response = await fetch(`/api/iuran?${params.toString()}`, {
          cache: "no-store",
        });
        if (!response.ok) {
          setError("Gagal memuat data iuran bulanan.");
          return;
        }
        const data = (await response.json()) as RekapIuranResult;
        setRekap(data);
      } catch {
        setError("Terjadi gangguan koneksi saat memuat data iuran.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  async function handleTahunAjaranChange(
    event: React.ChangeEvent<HTMLSelectElement>,
  ) {
    const nextTaId = Number(event.target.value);
    setTahunAjaranId(nextTaId);
    setNotice(null);
    await fetchRekap(nextTaId, bulan, statusFilter);
  }

  async function handleBulanChange(
    event: React.ChangeEvent<HTMLSelectElement>,
  ) {
    const nextBulan = event.target.value;
    setBulan(nextBulan);
    setNotice(null);
    await fetchRekap(tahunAjaranId, nextBulan, statusFilter);
  }

  async function handleStatusFilterChange(nextStatus: FilterStatusIuran) {
    setStatusFilter(nextStatus);
    setNotice(null);
    await fetchRekap(tahunAjaranId, bulan, nextStatus);
  }

  async function handleToggleStatus(
    santriId: number,
    namaLengkap: string,
    targetStatus: StatusIuran,
  ) {
    setUpdatingSantriId(santriId);
    setError(null);
    setNotice(null);

    try {
      const response = await fetch("/api/iuran", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          santriId,
          bulan,
          status: targetStatus,
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Gagal memperbarui status iuran.");
        return;
      }

      await fetchRekap(tahunAjaranId, bulan, statusFilter);
      const labelStatus =
        targetStatus === StatusIuran.LUNAS ? "Lunas" : "Belum Lunas";
      setNotice(
        `Status iuran ${namaLengkap} untuk ${rekap.bulanLabel} diperbarui menjadi ${labelStatus}.`,
      );
    } catch {
      setError("Terjadi gangguan koneksi saat memperbarui status iuran.");
    } finally {
      setUpdatingSantriId(null);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      {/* Toolbar: Tahun Ajaran, Bulan, Filter Status, Total Belum Lunas */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="iuran-tahun-ajaran"
              className="text-sm font-medium text-neutral-900"
            >
              Tahun Ajaran:
            </label>
            <select
              id="iuran-tahun-ajaran"
              aria-label="Filter Tahun Ajaran"
              value={tahunAjaranId}
              onChange={handleTahunAjaranChange}
              className="h-10 rounded-md border border-neutral-400 bg-white px-3 text-sm text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              {tahunAjaranList.map((ta) => (
                <option key={ta.id} value={ta.id}>
                  {ta.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="iuran-bulan"
              className="text-sm font-medium text-neutral-900"
            >
              Bulan:
            </label>
            <select
              id="iuran-bulan"
              aria-label="Filter Bulan"
              value={bulan}
              onChange={handleBulanChange}
              className="h-10 rounded-md border border-neutral-400 bg-white px-3 text-sm text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              {bulanOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-medium text-neutral-900">
              Filter Status:
            </span>
            <div
              role="tablist"
              aria-label="Filter Status Iuran"
              className="flex items-center gap-1.5"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleStatusFilterChange(tab.value)}
                    className={cn(
                      "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                      isActive
                        ? "border-neutral-900 bg-neutral-200 font-semibold text-neutral-950"
                        : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Ringkasan Total Belum Lunas (AC-07.1 & AC-07.2) */}
        <div
          data-testid="ringkasan-belum-lunas"
          className="rounded-md border border-neutral-900 bg-white px-4 py-2 text-center text-sm font-bold text-neutral-950"
        >
          Total Belum Lunas: {rekap.totalBelumLunas} Santri
        </div>
      </div>

      {/* Banner Peringatan Jatuh Tempo (Tanggal 25–Akhir Bulan, FR-15) */}
      {rekap.tampilkanPeringatanJatuhTempo && (
        <div
          role="region"
          aria-label="Peringatan Jatuh Tempo Iuran"
          data-testid="banner-peringatan-pengurus"
          className="rounded-md border border-dashed border-neutral-600 bg-neutral-100 p-3.5 text-sm text-neutral-900"
        >
          <span className="font-bold">
            Peringatan Jatuh Tempo (Tanggal 25–Akhir Bulan):
          </span>{" "}
          Pemeriksaan rutin akhir bulan (tanggal 28). Terdapat{" "}
          {rekap.totalBelumLunas} santri dengan status Belum Lunas pada{" "}
          {rekap.bulanLabel}.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-md border border-dashed border-red-600 bg-red-50 p-3 text-sm text-red-900"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-md border border-neutral-900 bg-neutral-100 p-3 text-sm text-neutral-900"
        >
          {notice}
        </div>
      )}

      {/* Tabel Status dan Rekap Iuran Bulanan */}
      <section className="rounded-md border border-neutral-400 bg-white p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-neutral-900">
            Rekap Iuran — {rekap.bulanLabel}
          </h2>
          <span className="text-xs text-neutral-600">
            {loading ? "Memuat..." : `Menampilkan ${rekap.items.length} Santri`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border border-neutral-400 bg-neutral-100 text-xs font-semibold text-neutral-900">
                <th className="border border-neutral-400 px-3 py-2">No</th>
                <th className="border border-neutral-400 px-3 py-2">
                  Nama Santri
                </th>
                <th className="border border-neutral-400 px-3 py-2">
                  Tahun Ajaran
                </th>
                <th className="border border-neutral-400 px-3 py-2">
                  No. WA Orang Tua
                </th>
                <th className="border border-neutral-400 px-3 py-2">
                  Status Iuran
                </th>
                <th className="border border-neutral-400 px-3 py-2">
                  Tanggal Pembaruan
                </th>
                <th className="border border-neutral-400 px-3 py-2">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rekap.items.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="border border-neutral-300 px-3 py-6 text-center text-sm text-neutral-600"
                  >
                    {statusFilter === "BELUM_LUNAS"
                      ? "Total Belum Lunas: 0 Santri. Seluruh santri sudah melunasi iuran bulan ini."
                      : statusFilter === "LUNAS"
                        ? "Belum ada santri berstatus Lunas pada bulan ini."
                        : "Belum ada data santri pada Tahun Ajaran ini."}
                  </td>
                </tr>
              ) : (
                rekap.items.map((item, index) => {
                  const isLunas = item.status === StatusIuran.LUNAS;
                  const isBusy = updatingSantriId === item.santriId;

                  return (
                    <tr
                      key={item.santriId}
                      className="border border-neutral-300"
                    >
                      <td className="border border-neutral-300 px-3 py-2.5">
                        {index + 1}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5 font-medium">
                        {item.namaLengkap}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        {item.tahunAjaranNama}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        {item.nomorWaOrangTua}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        <span
                          className={cn(
                            "inline-block rounded px-2.5 py-0.5 text-xs font-semibold",
                            isLunas
                              ? "bg-neutral-900 text-white"
                              : "border border-neutral-600 bg-neutral-100 text-neutral-900",
                          )}
                        >
                          {isLunas ? "Lunas" : "Belum Lunas"}
                        </span>
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        {item.tanggalPembaruan
                          ? formatTanggalSingkatWib(item.tanggalPembaruan)
                          : "—"}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        {isLunas ? (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              handleToggleStatus(
                                item.santriId,
                                item.namaLengkap,
                                StatusIuran.BELUM_LUNAS,
                              )
                            }
                            className="border border-neutral-900"
                          >
                            {isBusy ? "Menyimpan..." : "Ubah ke Belum Lunas"}
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              handleToggleStatus(
                                item.santriId,
                                item.namaLengkap,
                                StatusIuran.LUNAS,
                              )
                            }
                          >
                            {isBusy ? "Menyimpan..." : "Tandai Lunas"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
