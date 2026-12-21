"use client";

import {
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Plus,
  Sun,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { logout } from "../login/actions";

const navItems = [
  { href: "/admin", label: "Dashboard", exact: true, Icon: LayoutDashboard },
  { href: "/admin/shipments", label: "Shipments", exact: false, Icon: Package },
  { href: "/admin/quotes", label: "Quote requests", exact: false, Icon: FileText },
];

export function AdminShell({
  staffName,
  staffRole,
  children,
}: {
  staffName: string;
  staffRole: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [dark, setDark] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("cfc-admin-theme");
    if (saved === "light") setDark(false);
    else if (saved === "dark") setDark(true);
  }, []);

  function toggleTheme() {
    setDark((prev) => {
      const next = !prev;
      window.localStorage.setItem("cfc-admin-theme", next ? "dark" : "light");
      return next;
    });
  }

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const initials = staffName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800/80 dark:bg-slate-900/95 lg:flex">
          <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5 dark:border-slate-800/80">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="rounded-lg bg-white p-1 shadow-xs">
                <Image src="/logo.png" alt="CFC Logistics" width={96} height={42} className="h-7 w-auto" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Admin
              </span>
            </Link>
          </div>

          <div className="p-4">
            <Link
              href="/admin/shipments/new"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-700"
            >
              <Plus className="h-4 w-4" />
              <span>New shipment</span>
            </Link>
          </div>

          <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
            {navItems.map(({ href, label, exact, Icon }) => {
              const active = isActive(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-4 dark:border-slate-800/80">
            <Link
              href="/"
              className="mb-3 flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <span>View public site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <div className="flex items-center gap-3 rounded-xl bg-slate-100/80 p-2.5 dark:bg-slate-800/70">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
                {initials || "AD"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{staffName}</p>
                <p className="truncate text-xs capitalize text-slate-500 dark:text-slate-400">{staffRole}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/85 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle navigation"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <Link href="/admin" className="flex items-center gap-2 lg:hidden">
                <div className="rounded bg-white p-0.5">
                  <Image src="/logo.png" alt="CFC Logistics" width={84} height={37} className="h-6 w-auto" />
                </div>
              </Link>
              <span className="hidden text-sm font-medium text-slate-500 dark:text-slate-400 lg:inline">
                CFC Logistics Operations
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{dark ? "Light" : "Dark"}</span>
              </button>
              <form action={logout}>
                <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </form>
            </div>
          </header>

          {/* Mobile Nav Drawer */}
          {mobileOpen && (
            <div className="border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
              <nav className="flex flex-col gap-1">
                {navItems.map(({ href, label, exact, Icon }) => {
                  const active = isActive(href, exact);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                        active
                          ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}

          {/* Page Content */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
