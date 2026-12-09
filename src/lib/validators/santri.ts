import { z } from "zod";

export const SANTRI_REQUIRED_ERROR_MESSAGE =
  "Seluruh kolom wajib harus diisi.";

export function normalizeWaNumber(raw: string): string {
  return raw.trim().replace(/[\s-]/g, "");
}

export const santriSchema = z.object({
  namaLengkap: z.string().trim().min(1, "Nama lengkap santri wajib diisi."),
  asal: z.string().trim().min(1, "Asal sekolah/daerah wajib diisi."),
  alamat: z.string().trim().min(1, "Alamat tempat tinggal wajib diisi."),
  alasanMasuk: z.string().trim().min(1, "Alasan masuk TPA wajib diisi."),
  nomorWaOrangTua: z
    .string()
    .transform(normalizeWaNumber)
    .refine((val) => val.length > 0, {
      message: "Nomor WhatsApp orang tua wajib diisi.",
    })
    .refine((val) => /^(08|62)\d{8,13}$/.test(val), {
      message:
        "Nomor WhatsApp harus berupa 10–15 digit angka diawali 08 atau 62.",
    }),
  tahunAjaranId: z.coerce
    .number()
    .int()
    .positive("Tahun Ajaran wajib dipilih."),
});

export type SantriInput = z.infer<typeof santriSchema>;

export type SantriFieldErrors = Partial<
  Record<keyof SantriInput, string>
>;

export function extractSantriFieldErrors(
  error: z.ZodError,
): SantriFieldErrors {
  const fieldErrors: SantriFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof SantriInput | undefined;
    if (key && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
