"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function ConsentForm() {
  const router = useRouter();
  const [disetujui, setDisetujui] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState<"accept" | "reject" | null>(
    null,
  );

  async function handleAccept(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!disetujui) return;

    setError(null);
    setLoading("accept");

    try {
      const response = await fetch("/api/auth/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disetujui: true }),
      });

      const data = (await response.json()) as {
        error?: string;
        redirectTo?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Gagal menyimpan persetujuan data.");
        return;
      }

      router.push(data.redirectTo ?? "/orangtua");
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi. Silakan coba kembali.");
    } finally {
      setLoading(null);
    }
  }

  async function handleReject() {
    setError(null);
    setLoading("reject");

    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } catch {
      setError("Gagal mengakhiri sesi. Silakan coba kembali.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="w-full max-w-lg rounded-md border border-neutral-900 bg-white p-5 sm:p-6">
      <header className="border-b border-neutral-900 pb-3">
        <h1 className="text-lg font-bold tracking-tight sm:text-xl">
          Formulir Persetujuan Data Pribadi
        </h1>
        <p className="text-xs text-neutral-600 sm:text-sm">
          Tampil pada login pertama Orang Tua Santri (UU No. 27/2022)
        </p>
      </header>

      <form onSubmit={handleAccept} className="mt-4">
        <div className="rounded-md border border-neutral-300 p-4">
          <h2 className="text-sm font-semibold text-neutral-900 sm:text-base">
            Persetujuan Pemrosesan Data Anak
          </h2>

          <div className="mt-3 rounded-md border border-dashed border-neutral-500 bg-neutral-100 p-4 text-sm leading-relaxed text-neutral-800">
            Dengan menyetujui formulir ini, Orang Tua/Wali memberikan
            persetujuan tertulis kepada Pengurus TPA untuk mencatat dan
            menampilkan data pribadi anak (nama, presensi, capaian hafalan, dan
            status iuran) sesuai UU Pelindungan Data Pribadi.
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm text-neutral-900">
            <input
              type="checkbox"
              checked={disetujui}
              onChange={(e) => setDisetujui(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-neutral-900"
            />
            <span>Saya menyetujui pemrosesan data pribadi anak saya.</span>
          </label>

          {error && (
            <div
              role="alert"
              className="mt-3 rounded-md border border-dashed border-neutral-500 bg-neutral-100 p-3 text-sm text-neutral-900"
            >
              {error}
            </div>
          )}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="secondary"
              disabled={loading !== null}
              onClick={handleReject}
              className="w-full border border-neutral-900 sm:w-auto"
            >
              {loading === "reject" ? "Keluar..." : "Tolak dan Keluar"}
            </Button>
            <Button
              type="submit"
              disabled={!disetujui || loading !== null}
              className="w-full sm:w-auto"
            >
              {loading === "accept"
                ? "Menyimpan..."
                : "Setujui dan Lanjutkan ke Dasbor"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
