import Link from "next/link";
import { company, telLink } from "@/lib/config/company";
import { Container } from "./ui";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-brand-900 text-brand-100">
      <Container className="grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">{company.name}</p>
          <p className="mt-2 text-sm">{company.tagline}</p>
          <p className="mt-4 text-sm">{company.hours}</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Our offices</p>
          <ul className="mt-2 space-y-2">
            {company.addresses.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Get in touch</p>
          <ul className="mt-2 space-y-2">
            {company.phones.map((p) => (
              <li key={p}>
                <a href={telLink(p)} className="hover:text-white">
                  {p}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${company.email}`} className="hover:text-white">
                {company.email}
              </a>
            </li>
          </ul>
          <p className="mt-4 space-x-4">
            <Link href="/track" className="hover:text-white">
              Track shipment
            </Link>
            <Link href="/quote" className="hover:text-white">
              Get a quote
            </Link>
          </p>
        </div>
      </Container>
      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-200">
        © {new Date().getFullYear()} {company.name}. All rights reserved.
      </div>
    </footer>
  );
}
