import { z } from "zod";
import { StatusHafalan } from "@prisma/client";

export const HAFALAN_REQUIRED_ERROR_MESSAGE =
  "Nama Surah/Jilid, Ayat/Halaman, dan Status wajib diisi.";

export const createLogHafalanSchema = z.object({
  santriId: z.coerce.number().int().positive("Santri wajib dipilih."),
  surahJilid: z.string().trim().min(1, "Nama Surah / Jilid wajib diisi."),
  ayatHalaman: z.string().trim().min(1, "Ayat / Halaman wajib diisi."),
  status: z.nativeEnum(StatusHafalan, {
    message: "Status capaian (Lancar atau Mengulang) wajib dipilih.",
  }),
});

export type CreateLogHafalanInput = z.infer<typeof createLogHafalanSchema>;

export type HafalanFieldErrors = Partial<
  Record<keyof CreateLogHafalanInput, string>
>;

export function extractHafalanFieldErrors(
  error: z.ZodError,
): HafalanFieldErrors {
  const fieldErrors: HafalanFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof CreateLogHafalanInput | undefined;
    if (key && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
