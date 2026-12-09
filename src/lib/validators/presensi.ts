import { z } from "zod";
import { StatusPresensi } from "@prisma/client";

export const tanggalRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export const presensiEntrySchema = z.object({
  santriId: z.coerce.number().int().positive("ID santri tidak valid."),
  status: z.nativeEnum(StatusPresensi),
});

export const savePresensiSchema = z.object({
  tahunAjaranId: z.coerce
    .number()
    .int()
    .positive("Tahun Ajaran wajib dipilih."),
  tanggal: z
    .string()
    .regex(tanggalRegex, "Format tanggal sesi harus YYYY-MM-DD."),
  entries: z.array(presensiEntrySchema).default([]),
});

export type SavePresensiInput = z.infer<typeof savePresensiSchema>;
