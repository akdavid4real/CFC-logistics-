import Link from "next/link";
import { company, telLink } from "@/lib/config/company";
import { Container } from "./ui";

const links = [
  { href: "/services", label: "Services" },
  { href: "/countries", label: "Countries" },
  { href: "/track", label: "Track shipment" },
  { href: "/quote", label: "Get a quote" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto overflow-hidden bg-brand-950 text-brand-100">
      <Container className="grid gap-10 pb-14 pt-16 sm:grid-cols-2 lg:max-w-7xl lg:grid-cols-[1.4fr_1fr_1.2fr_0.7fr]">
        <div>
          <p className="display max-w-xs text-2xl text-white">{company.tagline}</p>
          <p className="mt-4">{company.hours}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Get in touch</p>
          <ul className="mt-3">
            {company.phones.map((p) => (
              <li key={p}>
                <a href={telLink(p)} className="inline-block py-1 hover:text-white">
                  {p}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${company.email}`} className="inline-block break-all py-1 hover:text-white">
                {company.email}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Our offices</p>
          <ul className="mt-4 space-y-3">
            {company.addresses.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer">
          <p className="font-semibold text-white">Explore</p>
          <ul className="mt-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1 hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <p className="border-t border-white/10 px-4 pb-24 pt-6 text-center text-sm text-brand-200 sm:pb-6">
        © {new Date().getFullYear()} {company.name}. All rights reserved.
      </p>
    </footer>
  );
}
