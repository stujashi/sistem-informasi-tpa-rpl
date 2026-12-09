"use client";

import * as React from "react";
import { PemicuCadangan, StatusCadangan } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { formatWaktuLengkapWib } from "@/lib/date";
import type { ArsipCadanganItem } from "@/lib/services/backup";
import { cn } from "@/lib/utils";

interface PencadanganManagerProps {
  initialArchives: ArsipCadanganItem[];
}

export function PencadanganManager({
  initialArchives,
}: PencadanganManagerProps) {
  const [archives, setArchives] =
    React.useState<ArsipCadanganItem[]>(initialArchives);
  const [creating, setCreating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const latestArchive = archives[0] ?? null;

  async function handleCreateManualBackup() {
    setCreating(true);
    setError(null);
    setNotice(null);

    try {
      const response = await fetch("/api/pencadangan", {
        method: "POST",
      });

      const data = (await response.json()) as {
        archive?: ArsipCadanganItem;
        archives?: ArsipCadanganItem[];
        error?: string;
      };

      if (data.archives) {
        setArchives(data.archives);
      }

      if (!response.ok) {
        setError(
          data.error ??
            "Gagal membuat arsip cadangan manual. Data operasional utama tetap utuh.",
        );
        return;
      }

      setNotice(
        `Arsip cadangan manual ${data.archive?.kodeArsip ?? ""} berhasil dibuat dan disimpan.`,
      );
    } catch {
      setError("Terjadi gangguan koneksi saat membuat cadangan manual.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      {/* Info Jadwal Pencadangan Terjadwal 23:59 WIB (Wireframe 7) */}
      <div className="rounded-md border border-dashed border-neutral-500 bg-neutral-100 p-4 text-sm text-neutral-900">
        <span className="font-bold">Jadwal Pencadangan Terjadwal:</span> Setiap
        hari pukul 23:59 WIB (pemicu waktu sistem). Status pencadangan terakhir:{" "}
        {latestArchive ? (
          <span className="font-bold">
            {formatWaktuLengkapWib(latestArchive.waktuPencadangan)} (
            {latestArchive.status === StatusCadangan.TERSIMPAN
              ? "Berhasil"
              : "Gagal"}
            )
          </span>
        ) : (
          <span className="font-bold">Belum ada arsip pencadangan</span>
        )}
        .
      </div>

      {/* Tombol Aksi Utama (Wireframe 7 & AC-13.1, AC-14.1) */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <Button
          type="button"
          disabled={creating}
          onClick={handleCreateManualBackup}
          className="w-full sm:w-auto"
        >
          {creating
            ? "Membuat Cadangan..."
            : "Buat Cadangan Manual Sekarang"}
        </Button>

        <a
          href="/api/pencadangan/export?format=csv"
          download
          className="inline-flex h-10 w-full items-center justify-center rounded-md border border-neutral-900 bg-neutral-200 px-4 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-300 sm:w-auto"
        >
          Unduh Data Iuran &amp; Presensi (CSV)
        </a>

        <a
          href="/api/pencadangan/export?format=json"
          download
          className="inline-flex h-10 w-full items-center justify-center rounded-md border border-neutral-900 bg-neutral-200 px-4 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-300 sm:w-auto"
        >
          Unduh Arsip Lengkap (JSON)
        </a>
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

      {/* Tabel Daftar Arsip Cadangan Tersimpan */}
      <section className="rounded-md border border-neutral-400 bg-white p-4">
        <h2 className="text-base font-bold text-neutral-900">
          Daftar Arsip Cadangan Tersimpan
        </h2>

        <div className="mt-3 overflow-x-auto">
          <table
            data-testid="tabel-arsip-cadangan"
            className="w-full min-w-[680px] border-collapse text-left text-sm"
          >
            <thead>
              <tr className="border border-neutral-400 bg-neutral-100 text-xs font-semibold text-neutral-900">
                <th className="border border-neutral-400 px-3 py-2">
                  ID Arsip
                </th>
                <th className="border border-neutral-400 px-3 py-2">
                  Waktu Pencadangan
                </th>
                <th className="border border-neutral-400 px-3 py-2">Pemicu</th>
                <th className="border border-neutral-400 px-3 py-2">
                  Cakupan Data
                </th>
                <th className="border border-neutral-400 px-3 py-2">Status</th>
                <th className="border border-neutral-400 px-3 py-2">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {archives.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="border border-neutral-300 px-3 py-6 text-center text-sm text-neutral-600"
                  >
                    Belum ada arsip cadangan yang tersimpan.
                  </td>
                </tr>
              ) : (
                archives.map((item) => {
                  const isTersimpan = item.status === StatusCadangan.TERSIMPAN;
                  return (
                    <tr
                      key={item.id}
                      className="border border-neutral-300"
                    >
                      <td className="border border-neutral-300 px-3 py-2.5 font-mono text-xs font-semibold sm:text-sm">
                        {item.kodeArsip}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5 whitespace-nowrap">
                        {formatWaktuLengkapWib(item.waktuPencadangan)}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        {item.pemicu === PemicuCadangan.TERJADWAL
                          ? "Terjadwal (23:59)"
                          : "Manual (Pengurus)"}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        {item.cakupanData}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        <span
                          className={cn(
                            "inline-block rounded px-2.5 py-0.5 text-xs font-semibold",
                            isTersimpan
                              ? "bg-neutral-900 text-white"
                              : "border border-red-600 bg-red-50 text-red-900",
                          )}
                        >
                          {isTersimpan ? "Tersimpan" : "Gagal"}
                        </span>
                        {!isTersimpan && item.keteranganGagal && (
                          <p className="mt-1 text-xs text-red-700">
                            {item.keteranganGagal}
                          </p>
                        )}
                      </td>
                      <td className="border border-neutral-300 px-3 py-2.5">
                        {isTersimpan ? (
                          <a
                            href={`/api/pencadangan/${encodeURIComponent(item.kodeArsip)}/download`}
                            download
                            className="inline-flex h-8 items-center justify-center rounded-md border border-neutral-900 bg-neutral-200 px-3 text-xs font-medium text-neutral-950 transition-colors hover:bg-neutral-300"
                          >
                            Unduh
                          </a>
                        ) : (
                          <span className="text-xs text-neutral-500">—</span>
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
