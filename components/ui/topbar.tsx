"use client";

import { usePathname } from "next/navigation";

function getPageTitle(pathname: string): string {
  if (pathname === "/") return "Dashboard";
  if (pathname.startsWith("/customers")) return "Customers";
  if (pathname.startsWith("/inventory")) return "Inventory";
  if (pathname.startsWith("/sales")) return "Sales";
  if (pathname.startsWith("/admin/users")) return "Staff";
  return "Pharmacy";
}

export function Topbar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-10 flex h-[3.75rem] shrink-0 items-center justify-between border-b border-border bg-surface/80 px-6 backdrop-blur">
      <h1 className="text-xl font-semibold text-foreground">{getPageTitle(pathname)}</h1>
      <div className="flex items-center gap-3">{children}</div>
    </header>
  );
}
