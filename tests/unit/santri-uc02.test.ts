import bcrypt from "bcryptjs";
import { afterAll, describe, expect, it } from "vitest";
import { Peran } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  createSantri,
  DEFAULT_PARENT_ACCESS_CODE,
  listSantriByTahunAjaran,
  listTahunAjaran,
  updateSantri,
} from "@/lib/services/santri";
import {
  extractSantriFieldErrors,
  santriSchema,
} from "@/lib/validators/santri";

const createdSantriIds: number[] = [];
const createdWaIdentifiers: string[] = [];

afterAll(async () => {
  if (createdSantriIds.length > 0) {
    await prisma.santri.deleteMany({
      where: { id: { in: createdSantriIds } },
    });
  }
  if (createdWaIdentifiers.length > 0) {
    await prisma.pengguna.deleteMany({
      where: { identifier: { in: createdWaIdentifiers } },
    });
  }
  await prisma.$disconnect();
});

describe("UC-02 Mengelola Data Santri dan Tahun Ajaran", () => {
  it("AC-05.1: memfilter daftar santri hanya menampilkan santri pada Tahun Ajaran 2025/2026", async () => {
    const tahunAjaranList = await listTahunAjaran();
    const ta2025 = tahunAjaranList.find((ta) => ta.nama === "2025/2026");
    expect(ta2025).toBeDefined();
    if (!ta2025) return;

    const list2025 = await listSantriByTahunAjaran(ta2025.id);
    expect(list2025).toHaveLength(2);
    expect(list2025.every((s) => s.tahunAjaranNama === "2025/2026")).toBe(true);
    expect(list2025.some((s) => s.namaLengkap === "Ahmad Fauzan")).toBe(false);
  });

  it("AC-04.2: menolak pendaftaran jika nama santri atau nomor WA orang tua kosong", () => {
    const parsed = santriSchema.safeParse({
      namaLengkap: "",
      asal: "SDN 01",
      alamat: "Jl. Merpati No. 4",
      alasanMasuk: "Ingin lancar membaca Al-Qur'an",
      nomorWaOrangTua: "",
      tahunAjaranId: 2,
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = extractSantriFieldErrors(parsed.error);
      expect(errors.namaLengkap).toBeDefined();
      expect(errors.nomorWaOrangTua).toBeDefined();
    }
  });

  it("AC-04.1: menyimpan santri baru ke Tahun Ajaran 2026/2027 dan membuat akun Orang Tua otomatis", async () => {
    const tahunAjaranList = await listTahunAjaran();
    const ta2026 = tahunAjaranList.find((ta) => ta.nama === "2026/2027");
    expect(ta2026).toBeDefined();
    if (!ta2026) return;

    const testWa = "081277778888";
    createdWaIdentifiers.push(testWa);

    const parsed = santriSchema.parse({
      namaLengkap: "Hasan Al-Banna",
      asal: "SDN 01",
      alamat: "Jl. Merpati No. 14",
      alasanMasuk: "Ingin lancar membaca Al-Qur'an",
      nomorWaOrangTua: testWa,
      tahunAjaranId: ta2026.id,
    });

    const result = await createSantri(parsed);
    createdSantriIds.push(result.santri.id);

    expect(result.akunOrangTuaBaru).toBe(true);
    expect(result.santri.namaLengkap).toBe("Hasan Al-Banna");
    expect(result.santri.tahunAjaranNama).toBe("2026/2027");

    // Muncul pada daftar santri Tahun Ajaran 2026/2027
    const list2026 = await listSantriByTahunAjaran(ta2026.id, "Hasan");
    expect(list2026.some((s) => s.id === result.santri.id)).toBe(true);

    // Akun Orang Tua dibuat otomatis dengan peran ORANG_TUA, consent false, kode bawaan 123456
    const akunOrtu = await prisma.pengguna.findUnique({
      where: { identifier: testWa },
    });
    expect(akunOrtu).not.toBeNull();
    expect(akunOrtu?.peran).toBe(Peran.ORANG_TUA);
    expect(akunOrtu?.persetujuanDataDisetujui).toBe(false);
    expect(
      await bcrypt.compare(
        DEFAULT_PARENT_ACCESS_CODE,
        akunOrtu?.kataSandiHash ?? "",
      ),
    ).toBe(true);

    // Uji pembaruan data santri (tombol Ubah Wireframe 2)
    const updated = await updateSantri(result.santri.id, {
      ...parsed,
      asal: "SDN 09",
    });
    expect(updated.asal).toBe("SDN 09");
  });
});
