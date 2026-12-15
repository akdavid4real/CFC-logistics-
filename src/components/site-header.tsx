import Image from "next/image";
import Link from "next/link";
import { company, telLink } from "@/lib/config/company";
import { Container, buttonAccent } from "./ui";

const nav = [
  { href: "/services", label: "Services" },
  { href: "/countries", label: "Countries" },
  { href: "/track", label: "Track" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="hidden bg-brand-900 text-sm text-brand-100 sm:block">
        <Container className="flex items-center justify-between py-1.5">
          <span>{company.hours}</span>
          <span className="flex gap-4">
            {company.phones.map((p) => (
              <a key={p} href={telLink(p)} className="hover:text-white">
                {p}
              </a>
            ))}
          </span>
        </Container>
      </div>
      <Container className="flex items-center justify-between py-2.5">
        <Link href="/" aria-label={`${company.name} home`}>
          <Image src="/logo.png" alt={company.name} width={170} height={75} priority className="h-14 w-auto sm:h-16" />
        </Link>
        {/* No JS needed: <details> gives a working mobile menu without a client component. */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="font-medium text-slate-700 hover:text-brand-600">
              {n.label}
            </Link>
          ))}
          <Link href="/quote" className={buttonAccent}>
            Get a quote
          </Link>
        </nav>
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold">
            Menu
          </summary>
          <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-slate-50">
                {n.label}
              </Link>
            ))}
            <Link href="/quote" className={`${buttonAccent} mt-2 w-full`}>
              Get a quote
            </Link>
          </div>
        </details>
      </Container>
    </header>
  );
}
