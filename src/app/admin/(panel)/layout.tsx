import Image from "next/image";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/dal";
import { logout } from "../login/actions";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/shipments", label: "Shipments" },
  { href: "/admin/quotes", label: "Quote requests" },
];

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const staff = await requireStaff();
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link href="/admin">
              <Image src="/logo.png" alt="CFC Logistics" width={120} height={53} className="h-10 w-auto" />
            </Link>
            <nav className="flex gap-4 text-sm font-medium" aria-label="Admin">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="text-slate-700 hover:text-brand-600">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">{staff.name}</span>
            <form action={logout}>
              <button className="rounded-md border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
