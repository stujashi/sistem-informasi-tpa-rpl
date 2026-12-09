import Link from "next/link";
import { Peran } from "@prisma/client";
import { LogoutButton } from "@/components/logout-button";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
}

const ROLE_NAV_ITEMS: Record<Peran, NavItem[]> = {
  [Peran.PENGURUS_TPA]: [
    { href: "/pengurus/santri", label: "Data Santri" },
    { href: "/pengurus/iuran", label: "Iuran Bulanan" },
    { href: "/pengurus/pencadangan", label: "Pencadangan" },
  ],
  [Peran.PENGAJAR]: [
    { href: "/pengajar/presensi", label: "Presensi Kelas" },
    { href: "/pengajar/hafalan", label: "Log Hafalan" },
  ],
  [Peran.ORANG_TUA]: [],
};

interface RoleHeaderProps {
  title: string;
  subtitle: string;
  peran: Peran;
  activeHref?: string;
}

export function RoleHeader({
  title,
  subtitle,
  peran,
  activeHref,
}: RoleHeaderProps) {
  const navItems = ROLE_NAV_ITEMS[peran];

  return (
    <header className="border-b border-neutral-900 pb-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight sm:text-xl">
            {title}
          </h1>
          <p className="text-xs text-neutral-600 sm:text-sm">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {peran === Peran.PENGURUS_TPA &&
            navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                  activeHref === item.href
                    ? "border-neutral-900 bg-neutral-200 font-semibold text-neutral-950"
                    : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50",
                )}
              >
                {item.label}
              </Link>
            ))}
          <LogoutButton />
        </div>
      </div>

      {peran === Peran.PENGAJAR && navItems.length > 0 && (
        <nav
          aria-label="Navigasi Pengajar"
          className="mt-3 flex flex-wrap gap-2 border-t border-neutral-200 pt-3"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                activeHref === item.href
                  ? "border-neutral-900 bg-neutral-200 font-semibold text-neutral-950"
                  : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
