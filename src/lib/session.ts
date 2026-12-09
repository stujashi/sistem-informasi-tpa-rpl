import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";
import type { Peran } from "@prisma/client";

export interface SessionData {
  penggunaId?: number;
  identifier?: string;
  peran?: Peran;
  persetujuanDataDisetujui?: boolean;
}

const DEFAULT_DEV_SECRET =
  "sistem-informasi-tpa-kelompok10-secret-key-minimal-32-chars";

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET || DEFAULT_DEV_SECRET,
  cookieName: "tpa_session",
  cookieOptions: {
    httpOnly: true,
    sameSite: "lax",
    // Aplikasi dijalankan lokal via HTTP; aktifkan COOKIE_SECURE=true bila memakai HTTPS
    secure: process.env.COOKIE_SECURE === "true",
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}
