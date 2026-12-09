"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { SantriWithTahunAjaran } from "@/lib/services/santri";
import type { SantriFieldErrors } from "@/lib/validators/santri";

interface TahunAjaranItem {
  id: number;
  nama: string;
  aktif: boolean;
}

interface SantriManagerProps {
  tahunAjaranList: TahunAjaranItem[];
  initialTahunAjaranId: number;
  initialSantriList: SantriWithTahunAjaran[];
}

interface FormState {
  namaLengkap: string;
  asal: string;
  alamat: string;
  alasanMasuk: string;
  nomorWaOrangTua: string;
  tahunAjaranId: string;
}

function createEmptyForm(tahunAjaranId: number): FormState {
  return {
    namaLengkap: "",
    asal: "",
    alamat: "",
    alasanMasuk: "",
    nomorWaOrangTua: "",
    tahunAjaranId: tahunAjaranId ? String(tahunAjaranId) : "",
  };
}

export function SantriManager({
  tahunAjaranList,
  initialTahunAjaranId,
  initialSantriList,
}: SantriManagerProps) {
  const [selectedTahunAjaranId, setSelectedTahunAjaranId] =
    React.useState<number>(initialTahunAjaranId);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [santriList, setSantriList] =
    React.useState<SantriWithTahunAjaran[]>(initialSantriList);
  const [loadingList, setLoadingList] = React.useState(false);

  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [form, setForm] = React.useState<FormState>(() =>
    createEmptyForm(initialTahunAjaranId),
  );
  const [fieldErrors, setFieldErrors] = React.useState<SantriFieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [formSuccess, setFormSuccess] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const namaInputRef = React.useRef<HTMLInputElement>(null);

  const selectedTahunAjaran = tahunAjaranList.find(
    (ta) => ta.id === selectedTahunAjaranId,
  );

  const fetchSantriList = React.useCallback(
    async (tahunAjaranId: number, query: string) => {
      setLoadingList(true);
      try {
        const params = new URLSearchParams({
          tahunAjaranId: String(tahunAjaranId),
        });
        if (query.trim()) {
          params.set("q", query.trim());
        }
        const response = await fetch(`/api/santri?${params.toString()}`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as {
          santriList: SantriWithTahunAjaran[];
        };
        setSantriList(data.santriList);
      } finally {
        setLoadingList(false);
      }
    },
    [],
  );

  async function handleFilterTahunAjaranChange(
    event: React.ChangeEvent<HTMLSelectElement>,
  ) {
    const nextId = Number(event.target.value);
    setSelectedTahunAjaranId(nextId);
    if (editingId === null) {
      setForm((prev) => ({ ...prev, tahunAjaranId: String(nextId) }));
    }
    await fetchSantriList(nextId, searchQuery);
  }

  async function handleSearchChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const nextQuery = event.target.value;
    setSearchQuery(nextQuery);
    await fetchSantriList(selectedTahunAjaranId, nextQuery);
  }

  function handleStartCreate() {
    setEditingId(null);
    setForm(createEmptyForm(selectedTahunAjaranId));
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);
    namaInputRef.current?.focus();
  }

  function handleStartEdit(santri: SantriWithTahunAjaran) {
    setEditingId(santri.id);
    setForm({
      namaLengkap: santri.namaLengkap,
      asal: santri.asal,
      alamat: santri.alamat,
      alasanMasuk: santri.alasanMasuk,
      nomorWaOrangTua: santri.nomorWaOrangTua,
      tahunAjaranId: String(santri.tahunAjaranId),
    });
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);
    namaInputRef.current?.focus();
  }

  function handleCancel() {
    setEditingId(null);
    setForm(createEmptyForm(selectedTahunAjaranId));
    setFieldErrors({});
    setFormError(null);
  }

  function updateField<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const url = editingId ? `/api/santri/${editingId}` : "/api/santri";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaLengkap: form.namaLengkap,
          asal: form.asal,
          alamat: form.alamat,
          alasanMasuk: form.alasanMasuk,
          nomorWaOrangTua: form.nomorWaOrangTua,
          tahunAjaranId: Number(form.tahunAjaranId),
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: SantriFieldErrors;
        santri?: SantriWithTahunAjaran;
        akunOrangTuaBaru?: boolean;
      };

      if (!response.ok) {
        setFormError(data.error ?? "Seluruh kolom wajib harus diisi.");
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        return;
      }

      const savedSantri = data.santri;
      const targetTaId = savedSantri
        ? savedSantri.tahunAjaranId
        : selectedTahunAjaranId;

      setSelectedTahunAjaranId(targetTaId);
      setSearchQuery("");
      await fetchSantriList(targetTaId, "");

      if (editingId) {
        setFormSuccess(
          `Data santri ${savedSantri?.namaLengkap ?? ""} berhasil diperbarui.`,
        );
      } else {
        const extraNote = data.akunOrangTuaBaru
          ? " Akun Orang Tua dibuat otomatis dengan kode akses bawaan 123456."
          : "";
        setFormSuccess(
          `Data santri ${savedSantri?.namaLengkap ?? ""} berhasil disimpan ke Tahun Ajaran ${savedSantri?.tahunAjaranNama ?? ""}.${extraNote}`,
        );
      }

      setEditingId(null);
      setForm(createEmptyForm(targetTaId));
    } catch {
      setFormError("Terjadi gangguan koneksi. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      {/* Toolbar: Filter Tahun Ajaran, Pencarian, + Tambah Santri Baru */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-tahun-ajaran"
              className="shrink-0 text-sm font-medium text-neutral-900"
            >
              Tahun Ajaran:
            </label>
            <select
              id="filter-tahun-ajaran"
              aria-label="Filter Tahun Ajaran"
              value={selectedTahunAjaranId}
              onChange={handleFilterTahunAjaranChange}
              className="h-10 rounded-md border border-neutral-400 bg-white px-3 text-sm text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              {tahunAjaranList.map((ta) => (
                <option key={ta.id} value={ta.id}>
                  {ta.nama}
                </option>
              ))}
            </select>
          </div>

          <Input
            type="search"
            aria-label="Cari nama santri"
            placeholder="Cari nama santri..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="sm:w-60"
          />
        </div>

        <Button
          type="button"
          onClick={handleStartCreate}
          className="w-full sm:w-auto"
        >
          + Tambah Santri Baru
        </Button>
      </div>

      {/* Konten Utama: Tabel Daftar Santri & Formulir Pendaftaran */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_1fr]">
        {/* Panel Kiri: Daftar Santri */}
        <section className="rounded-md border border-neutral-400 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-neutral-900">
              Daftar Santri — Tahun Ajaran {selectedTahunAjaran?.nama ?? "—"}
            </h2>
            <span className="text-xs text-neutral-600">
              {loadingList ? "Memuat..." : `${santriList.length} Santri`}
            </span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border border-neutral-400 bg-neutral-100 text-xs font-semibold text-neutral-900">
                  <th className="border border-neutral-400 px-2.5 py-2">No</th>
                  <th className="border border-neutral-400 px-2.5 py-2">
                    Nama Santri
                  </th>
                  <th className="border border-neutral-400 px-2.5 py-2">Asal</th>
                  <th className="border border-neutral-400 px-2.5 py-2">
                    Tempat Tinggal
                  </th>
                  <th className="border border-neutral-400 px-2.5 py-2">
                    No. WA Orang Tua
                  </th>
                  <th className="border border-neutral-400 px-2.5 py-2">
                    Tahun Ajaran
                  </th>
                  <th className="border border-neutral-400 px-2.5 py-2">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {santriList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="border border-neutral-300 px-3 py-6 text-center text-sm text-neutral-600"
                    >
                      Belum ada data santri pada Tahun Ajaran ini.
                    </td>
                  </tr>
                ) : (
                  santriList.map((santri, index) => (
                    <tr
                      key={santri.id}
                      className={cn(
                        "border border-neutral-300",
                        editingId === santri.id && "bg-neutral-100",
                      )}
                    >
                      <td className="border border-neutral-300 px-2.5 py-2">
                        {index + 1}
                      </td>
                      <td className="border border-neutral-300 px-2.5 py-2 font-medium">
                        {santri.namaLengkap}
                      </td>
                      <td className="border border-neutral-300 px-2.5 py-2">
                        {santri.asal}
                      </td>
                      <td className="border border-neutral-300 px-2.5 py-2">
                        {santri.alamat}
                      </td>
                      <td className="border border-neutral-300 px-2.5 py-2">
                        {santri.nomorWaOrangTua}
                      </td>
                      <td className="border border-neutral-300 px-2.5 py-2">
                        {santri.tahunAjaranNama}
                      </td>
                      <td className="border border-neutral-300 px-2.5 py-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleStartEdit(santri)}
                          className="border border-neutral-900"
                        >
                          Ubah
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Panel Kanan: Formulir Pendaftaran / Ubah Santri */}
        <section className="rounded-md border border-neutral-400 bg-white p-4">
          <h2 className="text-base font-bold text-neutral-900">
            {editingId
              ? "Ubah Data Santri"
              : "Formulir Pendaftaran Santri Baru"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-3 space-y-3" noValidate>
            <div>
              <label
                htmlFor="namaLengkap"
                className="mb-1 block text-xs font-medium text-neutral-900 sm:text-sm"
              >
                Nama Lengkap Santri *
              </label>
              <Input
                ref={namaInputRef}
                id="namaLengkap"
                name="namaLengkap"
                type="text"
                placeholder="Contoh: Ahmad Fauzan"
                value={form.namaLengkap}
                onChange={(e) => updateField("namaLengkap", e.target.value)}
                aria-invalid={Boolean(fieldErrors.namaLengkap)}
                className={cn(
                  fieldErrors.namaLengkap &&
                    "border-red-600 ring-1 ring-red-600",
                )}
              />
              {fieldErrors.namaLengkap && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.namaLengkap}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="asal"
                className="mb-1 block text-xs font-medium text-neutral-900 sm:text-sm"
              >
                Asal Sekolah / Daerah *
              </label>
              <Input
                id="asal"
                name="asal"
                type="text"
                placeholder="Contoh: SDN 01"
                value={form.asal}
                onChange={(e) => updateField("asal", e.target.value)}
                aria-invalid={Boolean(fieldErrors.asal)}
                className={cn(
                  fieldErrors.asal && "border-red-600 ring-1 ring-red-600",
                )}
              />
              {fieldErrors.asal && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.asal}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="alamat"
                className="mb-1 block text-xs font-medium text-neutral-900 sm:text-sm"
              >
                Alamat Tempat Tinggal *
              </label>
              <Input
                id="alamat"
                name="alamat"
                type="text"
                placeholder="Contoh: Jl. Merpati No. 4"
                value={form.alamat}
                onChange={(e) => updateField("alamat", e.target.value)}
                aria-invalid={Boolean(fieldErrors.alamat)}
                className={cn(
                  fieldErrors.alamat && "border-red-600 ring-1 ring-red-600",
                )}
              />
              {fieldErrors.alamat && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.alamat}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="alasanMasuk"
                className="mb-1 block text-xs font-medium text-neutral-900 sm:text-sm"
              >
                Alasan Masuk TPA *
              </label>
              <Input
                id="alasanMasuk"
                name="alasanMasuk"
                type="text"
                placeholder="Contoh: Ingin lancar membaca Al-Qur'an"
                value={form.alasanMasuk}
                onChange={(e) => updateField("alasanMasuk", e.target.value)}
                aria-invalid={Boolean(fieldErrors.alasanMasuk)}
                className={cn(
                  fieldErrors.alasanMasuk &&
                    "border-red-600 ring-1 ring-red-600",
                )}
              />
              {fieldErrors.alasanMasuk && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.alasanMasuk}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="nomorWaOrangTua"
                className="mb-1 block text-xs font-medium text-neutral-900 sm:text-sm"
              >
                Nomor WhatsApp Orang Tua *
              </label>
              <Input
                id="nomorWaOrangTua"
                name="nomorWaOrangTua"
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={form.nomorWaOrangTua}
                onChange={(e) => updateField("nomorWaOrangTua", e.target.value)}
                aria-invalid={Boolean(fieldErrors.nomorWaOrangTua)}
                className={cn(
                  fieldErrors.nomorWaOrangTua &&
                    "border-red-600 ring-1 ring-red-600",
                )}
              />
              {fieldErrors.nomorWaOrangTua && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.nomorWaOrangTua}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tahunAjaranId"
                className="mb-1 block text-xs font-medium text-neutral-900 sm:text-sm"
              >
                Tahun Ajaran *
              </label>
              <select
                id="tahunAjaranId"
                name="tahunAjaranId"
                value={form.tahunAjaranId}
                onChange={(e) => updateField("tahunAjaranId", e.target.value)}
                aria-invalid={Boolean(fieldErrors.tahunAjaranId)}
                className={cn(
                  "flex h-10 w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900",
                  fieldErrors.tahunAjaranId &&
                    "border-red-600 ring-1 ring-red-600",
                )}
              >
                {tahunAjaranList.map((ta) => (
                  <option key={ta.id} value={ta.id}>
                    {ta.nama}
                  </option>
                ))}
              </select>
              {fieldErrors.tahunAjaranId && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.tahunAjaranId}
                </p>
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
                className="rounded-md border border-neutral-900 bg-neutral-100 p-3 text-sm text-neutral-900"
              >
                {formSuccess}
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                onClick={handleCancel}
                className="w-full border border-neutral-900 sm:w-auto"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                {submitting
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Simpan Data Santri"}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
