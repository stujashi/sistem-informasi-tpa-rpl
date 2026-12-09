import { z } from "zod";
import { Peran } from "@prisma/client";

export const AUTH_ERROR_MESSAGE = "Nomor WhatsApp atau kata sandi tidak valid.";

export const loginSchema = z.object({
  peran: z.nativeEnum(Peran),
  identifier: z.string().trim().min(1, "Nomor WhatsApp atau nama pengguna wajib diisi."),
  kataSandi: z.string().min(1, "Kata sandi atau kode akses wajib diisi."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const consentSchema = z.object({
  disetujui: z.literal(true, {
    message: "Anda harus mencentang kotak persetujuan terlebih dahulu.",
  }),
});

export type ConsentInput = z.infer<typeof consentSchema>;
