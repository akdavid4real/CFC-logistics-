import type { Metadata } from "next";
import Link from "next/link";
import { Container, SectionHeading, buttonAccent } from "@/components/ui";
import { destinations } from "@/lib/config/company";

export const metadata: Metadata = {
  title: "Countries we ship to",
  description: "We ship from Nigeria to the UK, Germany, Belgium, Italy, Ireland, Netherlands, USA and more.",
};

export default function CountriesPage() {
  return (
    <Container className="py-14">
      <SectionHeading eyebrow="Destinations" title="Countries we ship to">
        We ship from Nigeria to your doorstep in these countries, and offer door-to-door delivery to any other country on request.
      </SectionHeading>
      <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {destinations.map((d) => (
          <li key={d.name} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 shadow-sm">
            <span className="text-3xl" aria-hidden="true">
              {d.flag}
            </span>
            <span className="font-semibold text-brand-900">{d.name}</span>
          </li>
        ))}
      </ul>
      <div className="mt-10">
        <Link href="/quote" className={buttonAccent}>
          Ask about your country
        </Link>
      </div>
    </Container>
  );
}
