import { z } from "zod";
import { StatusIuran } from "@prisma/client";

export const bulanRegex = /^\d{4}-(0[1-9]|1[0-2])$/;

export const filterStatusIuranSchema = z.enum([
  "SEMUA",
  "LUNAS",
  "BELUM_LUNAS",
]);

export type FilterStatusIuran = z.infer<typeof filterStatusIuranSchema>;

export const updateIuranSchema = z.object({
  santriId: z.coerce.number().int().positive("ID santri tidak valid."),
  bulan: z
    .string()
    .regex(bulanRegex, "Format bulan tagihan harus YYYY-MM."),
  status: z.nativeEnum(StatusIuran),
});

export type UpdateIuranInput = z.infer<typeof updateIuranSchema>;
