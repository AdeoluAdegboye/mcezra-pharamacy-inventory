"use client";

import { PanelLeftClose, PanelLeftOpen, Pill } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

const COLLAPSE_KEY = "sidebar-collapsed";
const SidebarContext = createContext<{ collapsed: boolean }>({ collapsed: false });

export function Sidebar({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    // Reading a persisted preference after mount to avoid a server/client render mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "true");
  }, []);

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem(COLLAPSE_KEY, String(next));
  }

  const widthClass = collapsed
    ? "w-[var(--sidebar-width-collapsed)]"
    : "w-[var(--sidebar-width-collapsed)] lg:w-[var(--sidebar-width)]";

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 ${widthClass}`}
    >
      <div className="flex h-[3.75rem] items-center gap-2 border-b border-border px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-white">
          <Pill className="h-[18px] w-[18px]" />
        </div>
        <span className={`font-semibold ${collapsed ? "hidden" : "hidden lg:inline"}`}>
          Pharmacy
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        <SidebarContext.Provider value={{ collapsed }}>{children}</SidebarContext.Provider>
      </nav>

      <button
        type="button"
        onClick={toggleCollapsed}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="mx-3 mb-3 hidden items-center justify-center rounded-md p-2 text-text-muted transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:flex"
      >
        {collapsed ? (
          <PanelLeftOpen className="h-[18px] w-[18px]" />
        ) : (
          <PanelLeftClose className="h-[18px] w-[18px]" />
        )}
      </button>
    </aside>
  );
}

export function SidebarLink({
  href,
  icon,
  label,
  trackActive = true,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  trackActive?: boolean;
}) {
  const pathname = usePathname();
  const { collapsed } = useContext(SidebarContext);
  const active = trackActive && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        active
          ? "bg-primary-soft text-primary"
          : "text-text-muted hover:bg-surface-muted hover:text-foreground"
      }`}
    >
      {icon}
      <span className={collapsed ? "hidden" : "hidden lg:inline"}>{label}</span>
    </Link>
  );
}
