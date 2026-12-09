import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { Peran } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { AUTH_ERROR_MESSAGE, type LoginInput } from "@/lib/validators/auth";

export interface AuthenticatedUser {
  id: number;
  identifier: string;
  peran: Peran;
  persetujuanDataDisetujui: boolean;
  tanggalPersetujuan: Date | null;
}

export function getHomePathByRole(
  peran: Peran,
  persetujuanDataDisetujui = true,
): string {
  switch (peran) {
    case Peran.PENGURUS_TPA:
      return "/pengurus/santri";
    case Peran.PENGAJAR:
      return "/pengajar/presensi";
    case Peran.ORANG_TUA:
      return persetujuanDataDisetujui ? "/orangtua" : "/persetujuan";
  }
}

export async function verifyCredentials(
  input: LoginInput,
): Promise<
  | { ok: true; user: AuthenticatedUser; redirectTo: string }
  | { ok: false; error: string }
> {
  const normalizedIdentifier =
    input.peran === Peran.ORANG_TUA
      ? input.identifier.replace(/[\s-]/g, "")
      : input.identifier.trim();

  const user = await prisma.pengguna.findUnique({
    where: { identifier: normalizedIdentifier },
  });

  if (!user || user.peran !== input.peran) {
    return { ok: false, error: AUTH_ERROR_MESSAGE };
  }

  const passwordValid = await bcrypt.compare(input.kataSandi, user.kataSandiHash);
  if (!passwordValid) {
    return { ok: false, error: AUTH_ERROR_MESSAGE };
  }

  const authUser: AuthenticatedUser = {
    id: user.id,
    identifier: user.identifier,
    peran: user.peran,
    persetujuanDataDisetujui: user.persetujuanDataDisetujui,
    tanggalPersetujuan: user.tanggalPersetujuan,
  };

  return {
    ok: true,
    user: authUser,
    redirectTo: getHomePathByRole(user.peran, user.persetujuanDataDisetujui),
  };
}

export async function recordParentConsent(
  penggunaId: number,
  waktuPersetujuan: Date = new Date(),
): Promise<AuthenticatedUser> {
  const updated = await prisma.pengguna.update({
    where: { id: penggunaId },
    data: {
      persetujuanDataDisetujui: true,
      tanggalPersetujuan: waktuPersetujuan,
    },
  });

  return {
    id: updated.id,
    identifier: updated.identifier,
    peran: updated.peran,
    persetujuanDataDisetujui: updated.persetujuanDataDisetujui,
    tanggalPersetujuan: updated.tanggalPersetujuan,
  };
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await getSession();
  if (!session.penggunaId) {
    return null;
  }

  const user = await prisma.pengguna.findUnique({
    where: { id: session.penggunaId },
    select: {
      id: true,
      identifier: true,
      peran: true,
      persetujuanDataDisetujui: true,
      tanggalPersetujuan: true,
    },
  });

  return user;
}

/**
 * Guard halaman Server Component (NFR-02, FR-01, FR-03, AC-N02.1, AC-N02.2).
 */
export async function requireAuthPage(
  allowedRoles: Peran[],
  options?: { requireConsent?: boolean },
): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/");
  }

  const requireConsent = options?.requireConsent ?? true;
  if (
    user.peran === Peran.ORANG_TUA &&
    requireConsent &&
    !user.persetujuanDataDisetujui
  ) {
    redirect("/persetujuan");
  }

  if (!allowedRoles.includes(user.peran)) {
    redirect(getHomePathByRole(user.peran, user.persetujuanDataDisetujui));
  }

  return user;
}

/**
 * Guard API Route Handler (NFR-02, AC-13.2, AC-N02.1, AC-N02.2).
 */
export async function requireAuthApi(
  allowedRoles: Peran[],
  options?: { requireConsent?: boolean },
): Promise<
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; response: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Sesi tidak ditemukan. Silakan masuk terlebih dahulu." },
        { status: 401 },
      ),
    };
  }

  const requireConsent = options?.requireConsent ?? true;
  if (
    user.peran === Peran.ORANG_TUA &&
    requireConsent &&
    !user.persetujuanDataDisetujui
  ) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Persetujuan pemrosesan data pribadi anak belum diberikan." },
        { status: 403 },
      ),
    };
  }

  if (!allowedRoles.includes(user.peran)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Anda tidak memiliki izin mengakses sumber daya ini." },
        { status: 403 },
      ),
    };
  }

  return { ok: true, user };
}
