import { redirect } from "next/navigation";
import { Peran } from "@prisma/client";
import { ConsentForm } from "@/components/auth/consent-form";
import { requireAuthPage } from "@/lib/auth";

export default async function PersetujuanPage() {
  const user = await requireAuthPage([Peran.ORANG_TUA], {
    requireConsent: false,
  });

  if (user.persetujuanDataDisetujui) {
    redirect("/orangtua");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4 py-8">
      <ConsentForm />
    </main>
  );
}
