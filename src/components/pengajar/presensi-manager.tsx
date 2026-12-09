"use client";

import * as React from "react";
import { StatusPresensi } from "@prisma/client";
import { Button } from "@/components/ui/button";
import type {
  PresensiKelasResult,
  PresensiSantriRow,
} from "@/lib/services/presensi";
import { cn } from "@/lib/utils";

interface TahunAjaranItem {
  id: number;
  nama: string;
  aktif: boolean;
}

interface PresensiManagerProps {
  tahunAjaranList: TahunAjaranItem[];
  initialData: PresensiKelasResult;
}

const STATUS_OPTIONS: { value: StatusPresensi; label: string }[] = [
  { value: StatusPresensi.HADIR, label: "Hadir" },
  { value: StatusPresensi.TIDAK_HADIR, label: "Tidak Hadir" },
  { value: StatusPresensi.SAKIT, label: "Sakit" },
  { value: StatusPresensi.IZIN, label: "Izin" },
];

function formatRingkasan(items: PresensiSantriRow[]): string {
  const counts: Record<StatusPresensi, number> = {
    [StatusPresensi.HADIR]: 0,
    [StatusPresensi.TIDAK_HADIR]: 0,
    [StatusPresensi.SAKIT]: 0,
    [StatusPresensi.IZIN]: 0,
  };

  for (const item of items) {
    counts[item.status] += 1;
  }

  const parts = STATUS_OPTIONS.filter((opt) => counts[opt.value] > 0).map(
    (opt) => `${counts[opt.value]} ${opt.label}`,
  );

  return parts.length > 0 ? parts.join(", ") : "0 Santri";
}

export function PresensiManager({
  tahunAjaranList,
  initialData,
}: PresensiManagerProps) {
  const [tanggal, setTanggal] = React.useState<string>(initialData.tanggal);
  const [tahunAjaranId, setTahunAjaranId] = React.useState<number>(
    initialData.tahunAjaranId,
  );
  const [items, setItems] = React.useState<PresensiSantriRow[]>(
    initialData.items,
  );
  const [sudahTersimpan, setSudahTersimpan] = React.useState<boolean>(
    initialData.sudahTersimpan,
  );
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const loadPresensi = React.useCallback(
    async (nextTaId: number, nextTanggal: string) => {
      setLoading(true);
      setError(null);
      setNotice(null);
      try {
        const params = new URLSearchParams({
          tahunAjaranId: String(nextTaId),
          tanggal: nextTanggal,
        });
        const response = await fetch(`/api/presensi?${params.toString()}`, {
          cache: "no-store",
        });
        if (!response.ok) {
          setError("Gagal memuat daftar presensi kelas.");
          return;
        }
        const data = (await response.json()) as PresensiKelasResult;
        setItems(data.items);
        setSudahTersimpan(data.sudahTersimpan);
      } catch {
        setError("Terjadi gangguan koneksi saat memuat daftar presensi.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  async function handleTanggalChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const nextTanggal = event.target.value;
    setTanggal(nextTanggal);
    if (nextTanggal) {
      await loadPresensi(tahunAjaranId, nextTanggal);
    }
  }

  async function handleTahunAjaranChange(
    event: React.ChangeEvent<HTMLSelectElement>,
  ) {
    const nextTaId = Number(event.target.value);
    setTahunAjaranId(nextTaId);
    await loadPresensi(nextTaId, tanggal);
  }

  function handleStatusSelect(santriId: number, status: StatusPresensi) {
    setNotice(null);
    setItems((prev) =>
      prev.map((item) =>
        item.santriId === santriId ? { ...item, status } : item,
      ),
    );
  }

  async function handleSave() {
    if (items.length === 0) return;

    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const response = await fetch("/api/presensi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tahunAjaranId,
          tanggal,
          entries: items.map((item) => ({
            santriId: item.santriId,
            status: item.status,
          })),
        }),
      });

      const data = (await response.json()) as PresensiKelasResult & {
        isUpdate?: boolean;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Gagal menyimpan presensi kelas.");
        return;
      }

      setItems(data.items);
      setSudahTersimpan(true);
      setNotice(
        data.isUpdate
          ? "Pembaruan presensi kelas berhasil disimpan tanpa duplikasi."
          : "Presensi kelas berhasil disimpan.",
      );
    } catch {
      setError("Terjadi gangguan koneksi saat menyimpan presensi.");
    } finally {
      setSaving(false);
    }
  }

  const ringkasanText = formatRingkasan(items);

  return (
    <div className="mt-4 space-y-4">
      {/* Pemilih Tanggal Sesi dan Tahun Ajaran */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tanggal-sesi"
            className="mb-1 block text-xs font-semibold text-neutral-900 sm:text-sm"
          >
            Tanggal Sesi
          </label>
          <input
            id="tanggal-sesi"
            type="date"
            value={tanggal}
            onChange={handleTanggalChange}
            className="flex h-10 w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          />
        </div>

        <div>
          <label
            htmlFor="presensi-tahun-ajaran"
            className="mb-1 block text-xs font-semibold text-neutral-900 sm:text-sm"
          >
            Tahun Ajaran
          </label>
          <select
            id="presensi-tahun-ajaran"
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
      </div>

      {/* Penjelasan Metode Pengecualian (Wireframe 4) */}
      <div className="rounded-md border border-dashed border-neutral-500 bg-neutral-100 p-3 text-xs leading-relaxed text-neutral-900 sm:text-sm">
        <p>
          <span className="font-bold">Metode Pengecualian:</span> Seluruh santri
          ditetapkan berstatus bawaan <span className="font-bold">Hadir</span>.
          Tandai hanya santri yang Tidak Hadir, Sakit, atau Izin.
        </p>
        {sudahTersimpan && (
          <p className="mt-1 text-neutral-700">
            Catatan presensi tanggal ini sudah tersimpan sebelumnya. Perubahan
            akan memperbarui data tanpa membuat duplikasi.
          </p>
        )}
      </div>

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
          className="rounded-md border border-neutral-900 bg-neutral-100 p-3 text-sm font-medium text-neutral-900"
        >
          {notice}
        </div>
      )}

      {/* Daftar Santri dengan 4 Tombol Cepat */}
      <section className="rounded-md border border-neutral-400 bg-white">
        {loading ? (
          <p className="p-4 text-center text-sm text-neutral-600">
            Memuat daftar santri...
          </p>
        ) : items.length === 0 ? (
          <p className="p-4 text-center text-sm text-neutral-600">
            Belum ada santri terdaftar pada Tahun Ajaran ini.
          </p>
        ) : (
          <ul className="divide-y divide-neutral-300">
            {items.map((item, index) => (
              <li
                key={item.santriId}
                data-testid={`presensi-row-${item.santriId}`}
                className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-sm font-bold text-neutral-900 sm:text-base">
                  {index + 1}. {item.namaLengkap}
                </span>

                <div
                  role="group"
                  aria-label={`Status presensi ${item.namaLengkap}`}
                  className="grid grid-cols-4 gap-1.5 sm:flex sm:shrink-0"
                >
                  {STATUS_OPTIONS.map((opt) => {
                    const isSelected = item.status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          handleStatusSelect(item.santriId, opt.value)
                        }
                        className={cn(
                          "rounded border px-1.5 py-2 text-center text-xs leading-tight font-medium transition-colors sm:px-2.5 sm:py-1.5",
                          isSelected
                            ? "border-neutral-900 bg-neutral-900 font-semibold text-white"
                            : "border-neutral-400 bg-neutral-100 text-neutral-900 hover:bg-neutral-200",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Ringkasan & Tombol Simpan Presensi Kelas */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          data-testid="ringkasan-presensi"
          className="text-xs font-medium text-neutral-800 sm:text-sm"
        >
          Ringkasan: {ringkasanText}
        </p>

        <Button
          type="button"
          disabled={saving || loading || items.length === 0}
          onClick={handleSave}
          className="w-full sm:w-auto"
        >
          {saving ? "Menyimpan..." : "Simpan Presensi Kelas"}
        </Button>
      </div>
    </div>
  );
}
