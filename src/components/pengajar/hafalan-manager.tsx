"use client";

import * as React from "react";
import { StatusHafalan } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatTanggalSingkatWib } from "@/lib/date";
import type {
  LogHafalanItem,
  SantriOption,
} from "@/lib/services/hafalan";
import { cn } from "@/lib/utils";
import type { HafalanFieldErrors } from "@/lib/validators/hafalan";

interface TahunAjaranItem {
  id: number;
  nama: string;
  aktif: boolean;
}

interface HafalanManagerProps {
  tahunAjaranList: TahunAjaranItem[];
  initialTahunAjaranId: number;
  initialSantriList: SantriOption[];
  initialSelectedSantriId: number | null;
  initialRiwayat: LogHafalanItem[];
}

export function HafalanManager({
  tahunAjaranList,
  initialTahunAjaranId,
  initialSantriList,
  initialSelectedSantriId,
  initialRiwayat,
}: HafalanManagerProps) {
  const [tahunAjaranId, setTahunAjaranId] =
    React.useState<number>(initialTahunAjaranId);
  const [santriList, setSantriList] =
    React.useState<SantriOption[]>(initialSantriList);
  const [selectedSantriId, setSelectedSantriId] = React.useState<number | null>(
    initialSelectedSantriId,
  );
  const [riwayat, setRiwayat] =
    React.useState<LogHafalanItem[]>(initialRiwayat);
  const [loading, setLoading] = React.useState(false);

  const [surahJilid, setSurahJilid] = React.useState("");
  const [ayatHalaman, setAyatHalaman] = React.useState("");
  const [status, setStatus] = React.useState<StatusHafalan | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<HafalanFieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [formSuccess, setFormSuccess] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const fetchHafalan = React.useCallback(
    async (nextTaId: number, nextSantriId?: number | null) => {
      setLoading(true);
      setFormError(null);
      setFormSuccess(null);
      setFieldErrors({});
      try {
        const params = new URLSearchParams({
          tahunAjaranId: String(nextTaId),
        });
        if (nextSantriId) {
          params.set("santriId", String(nextSantriId));
        }

        const response = await fetch(`/api/hafalan?${params.toString()}`, {
          cache: "no-store",
        });
        if (!response.ok) {
          setFormError("Gagal memuat riwayat hafalan santri.");
          return;
        }

        const data = (await response.json()) as {
          santriList: SantriOption[];
          selectedSantriId: number | null;
          riwayat: LogHafalanItem[];
        };

        setSantriList(data.santriList);
        setSelectedSantriId(data.selectedSantriId);
        setRiwayat(data.riwayat);
      } catch {
        setFormError("Terjadi gangguan koneksi saat memuat riwayat hafalan.");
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
    await fetchHafalan(nextTaId, null);
  }

  async function handleSantriChange(
    event: React.ChangeEvent<HTMLSelectElement>,
  ) {
    const nextSantriId = Number(event.target.value);
    setSelectedSantriId(nextSantriId);
    await fetchHafalan(tahunAjaranId, nextSantriId);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSantriId) return;

    setFormError(null);
    setFormSuccess(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/hafalan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          santriId: selectedSantriId,
          surahJilid,
          ayatHalaman,
          status: status ?? undefined,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: HafalanFieldErrors;
        riwayat?: LogHafalanItem[];
      };

      if (!response.ok) {
        setFormError(
          data.error ??
            "Nama Surah/Jilid, Ayat/Halaman, dan Status wajib diisi.",
        );
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        return;
      }

      if (data.riwayat) {
        setRiwayat(data.riwayat);
      }
      setSurahJilid("");
      setAyatHalaman("");
      setStatus(null);
      setFormSuccess("Log hafalan berhasil disimpan.");
    } catch {
      setFormError("Terjadi gangguan koneksi saat menyimpan log hafalan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-4 space-y-4">
      {/* Pemilih Tahun Ajaran dan Pilih Santri */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="hafalan-tahun-ajaran"
            className="mb-1 block text-xs font-semibold text-neutral-900 sm:text-sm"
          >
            Tahun Ajaran
          </label>
          <select
            id="hafalan-tahun-ajaran"
            value={tahunAjaranId}
            onChange={handleTahunAjaranChange}
            className="flex h-10 w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          >
            {tahunAjaranList.map((ta) => (
              <option key={ta.id} value={ta.id}>
                {ta.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="hafalan-santri"
            className="mb-1 block text-xs font-semibold text-neutral-900 sm:text-sm"
          >
            Pilih Santri
          </label>
          <select
            id="hafalan-santri"
            value={selectedSantriId ?? ""}
            onChange={handleSantriChange}
            disabled={santriList.length === 0}
            className="flex h-10 w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 disabled:opacity-50"
          >
            {santriList.length === 0 ? (
              <option value="">Belum ada santri</option>
            ) : (
              santriList.map((santri) => (
                <option key={santri.id} value={santri.id}>
                  {santri.namaLengkap}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Panel Atas: Status & Riwayat Hafalan Terakhir (FR-10, AC-10.1, AC-10.2) */}
      <section
        aria-label="Status dan Riwayat Hafalan Terakhir"
        className="rounded-md border border-dashed border-neutral-500 bg-neutral-100 p-4"
      >
        <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
          Status &amp; Riwayat Hafalan Terakhir
        </h2>

        {loading ? (
          <p className="mt-3 text-sm text-neutral-600">
            Memuat riwayat hafalan...
          </p>
        ) : riwayat.length === 0 ? (
          <p
            data-testid="riwayat-kosong"
            className="mt-3 rounded-md border border-neutral-300 bg-white p-3 text-sm text-neutral-700"
          >
            Belum ada riwayat hafalan
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table
              data-testid="tabel-riwayat-hafalan"
              className="w-full border-collapse bg-white text-left text-xs sm:text-sm"
            >
              <thead>
                <tr className="border border-neutral-400 bg-neutral-200 font-semibold text-neutral-900">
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
                {riwayat.map((item) => {
                  const isMengulang = item.status === StatusHafalan.MENGULANG;
                  return (
                    <tr key={item.id} className="border border-neutral-300">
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
                            isMengulang
                              ? "bg-neutral-900 text-white"
                              : "border border-neutral-700 bg-neutral-100 text-neutral-900",
                          )}
                        >
                          {isMengulang ? "Mengulang" : "Lancar"}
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

      {/* Panel Bawah: Input Log Hafalan Baru (FR-11, AC-11.1, AC-11.2) */}
      <section className="rounded-md border border-neutral-400 bg-white p-4">
        <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
          Input Log Hafalan Baru
        </h2>

        <form onSubmit={handleSubmit} className="mt-3 space-y-3" noValidate>
          <div>
            <label
              htmlFor="surahJilid"
              className="mb-1 block text-xs font-medium text-neutral-900 sm:text-sm"
            >
              Nama Surah / Jilid *
            </label>
            <Input
              id="surahJilid"
              name="surahJilid"
              type="text"
              placeholder="Contoh: An-Naba atau Iqra Jilid 3"
              value={surahJilid}
              onChange={(e) => {
                setSurahJilid(e.target.value);
                setFieldErrors((prev) => ({ ...prev, surahJilid: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.surahJilid)}
              className={cn(
                fieldErrors.surahJilid && "border-red-600 ring-1 ring-red-600",
              )}
            />
            {fieldErrors.surahJilid && (
              <p className="mt-1 text-xs text-red-700">
                {fieldErrors.surahJilid}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ayatHalaman"
              className="mb-1 block text-xs font-medium text-neutral-900 sm:text-sm"
            >
              Ayat / Halaman *
            </label>
            <Input
              id="ayatHalaman"
              name="ayatHalaman"
              type="text"
              placeholder="Contoh: Ayat 1-20 atau Halaman 14-16"
              value={ayatHalaman}
              onChange={(e) => {
                setAyatHalaman(e.target.value);
                setFieldErrors((prev) => ({
                  ...prev,
                  ayatHalaman: undefined,
                }));
              }}
              aria-invalid={Boolean(fieldErrors.ayatHalaman)}
              className={cn(
                fieldErrors.ayatHalaman &&
                  "border-red-600 ring-1 ring-red-600",
              )}
            />
            {fieldErrors.ayatHalaman && (
              <p className="mt-1 text-xs text-red-700">
                {fieldErrors.ayatHalaman}
              </p>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-neutral-900 sm:text-sm">
              Status Capaian *
            </p>
            <div
              role="group"
              aria-label="Status Capaian"
              className="grid grid-cols-2 gap-2 sm:flex"
            >
              {[
                { value: StatusHafalan.LANCAR, label: "Lancar" },
                { value: StatusHafalan.MENGULANG, label: "Mengulang" },
              ].map((opt) => {
                const isSelected = status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setStatus(opt.value);
                      setFieldErrors((prev) => ({
                        ...prev,
                        status: undefined,
                      }));
                    }}
                    className={cn(
                      "rounded-md border px-5 py-2 text-sm font-semibold transition-colors",
                      isSelected
                        ? "border-neutral-900 bg-neutral-900 text-white"
                        : "border-neutral-400 bg-neutral-100 text-neutral-900 hover:bg-neutral-200",
                      fieldErrors.status &&
                        !isSelected &&
                        "border-red-600 ring-1 ring-red-600",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {fieldErrors.status && (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.status}</p>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-md border border-dashed border-red-600 bg-red-50 p-3 text-sm text-red-900"
            >
              {formError}
            </div>
          )}

          {formSuccess && (
            <div
              role="status"
              className="rounded-md border border-neutral-900 bg-neutral-100 p-3 text-sm font-medium text-neutral-900"
            >
              {formSuccess}
            </div>
          )}

          <Button
            type="submit"
            disabled={submitting || !selectedSantriId}
            className="w-full"
          >
            {submitting ? "Menyimpan..." : "Simpan Log Hafalan"}
          </Button>
        </form>
      </section>
    </div>
  );
}
