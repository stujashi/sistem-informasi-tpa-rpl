"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PeranValue = "ORANG_TUA" | "PENGAJAR" | "PENGURUS_TPA";

const ROLE_TABS: {
  value: PeranValue;
  label: string;
  placeholder: string;
}[] = [
  {
    value: "ORANG_TUA",
    label: "Orang Tua Santri",
    placeholder: "0812xxxxxxxx",
  },
  {
    value: "PENGAJAR",
    label: "Pengajar",
    placeholder: "pengajar01",
  },
  {
    value: "PENGURUS_TPA",
    label: "Pengurus TPA",
    placeholder: "pengurus01",
  },
];

export function LoginForm() {
  const router = useRouter();
  const [peran, setPeran] = React.useState<PeranValue>("ORANG_TUA");
  const [identifier, setIdentifier] = React.useState("");
  const [kataSandi, setKataSandi] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const activeTab = ROLE_TABS.find((t) => t.value === peran) ?? ROLE_TABS[0];

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          peran,
          identifier,
          kataSandi,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        redirectTo?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Nomor WhatsApp atau kata sandi tidak valid.");
        return;
      }

      router.push(data.redirectTo ?? "/");
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-md border border-neutral-900 bg-white p-5 sm:p-6">
      <header className="border-b border-neutral-900 pb-3">
        <h1 className="text-lg font-bold tracking-tight sm:text-xl">
          Halaman Masuk Sistem
        </h1>
        <p className="text-xs text-neutral-600 sm:text-sm">
          Sistem Informasi TPA
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div className="rounded-md border border-neutral-300 p-4">
          <p className="text-sm font-semibold text-neutral-900">
            Pilih Peran Pengguna
          </p>
          <div
            role="tablist"
            aria-label="Pilih Peran Pengguna"
            className="mt-2.5 grid grid-cols-3 gap-2"
          >
            {ROLE_TABS.map((tab) => {
              const isSelected = peran === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setPeran(tab.value);
                    setError(null);
                  }}
                  className={cn(
                    "rounded-md border px-2 py-2 text-center text-xs font-medium transition-colors sm:text-sm",
                    isSelected
                      ? "border-neutral-900 bg-neutral-200 font-semibold text-neutral-950"
                      : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <hr className="my-4 border-neutral-300" />

          <div className="space-y-3">
            <div>
              <label
                htmlFor="identifier"
                className="mb-1 block text-xs font-medium text-neutral-800 sm:text-sm"
              >
                Nomor WhatsApp Terdaftar / Nama Pengguna
              </label>
              <Input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder={activeTab.placeholder}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>

            <div>
              <label
                htmlFor="kataSandi"
                className="mb-1 block text-xs font-medium text-neutral-800 sm:text-sm"
              >
                Kata Sandi / Kode Akses
              </label>
              <Input
                id="kataSandi"
                name="kataSandi"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={kataSandi}
                onChange={(e) => setKataSandi(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="mt-1 w-full sm:w-auto"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Sistem"}
            </Button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-md border border-dashed border-neutral-500 bg-neutral-100 p-3 text-sm text-neutral-900"
          >
            <p className="font-semibold">Pesan Kesalahan:</p>
            <p className="mt-1">{error}</p>
          </div>
        )}
      </form>
    </div>
  );
}
