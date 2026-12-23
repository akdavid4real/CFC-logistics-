import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { Container } from "@/components/ui";
import { company, telLink, whatsappLink } from "@/lib/config/company";
import { QuoteForm } from "./quote-form";

export const metadata: Metadata = {
  title: "Get a cargo shipping quote from Nigeria",
  description:
    "Tell us what you want to ship from Nigeria and where it's going. CFC Logistics will get back to you with a price for sea, air or express.",
  alternates: { canonical: "/quote" },
};

export default function QuotePage() {
  return (
    <>
      <PageHero title="Request a shipping quote" image="/images/quote.jpg">
        Fill in the details and our team will contact you with a price.
      </PageHero>
      <Container className="grid gap-14 py-14 lg:max-w-7xl lg:grid-cols-[1.5fr_1fr] lg:gap-24 lg:py-24">
        <QuoteForm />
        <aside className="self-start border-t-4 border-accent-600 pt-6 lg:sticky lg:top-28">
          <h2 className="display text-2xl text-brand-900">Rather talk it through?</h2>
          <p className="mt-3 text-slate-700">{company.hours}.</p>
          <ul className="mt-4">
            {company.phones.map((p) => (
              <li key={p}>
                <a href={telLink(p)} className="display inline-block py-1.5 text-2xl text-brand-600 hover:text-accent-600">
                  {p}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={whatsappLink("Hello CFC Logistics, I'd like a shipping quote.")}
            target="_blank"
            rel="noopener noreferrer"
            className="link-line mt-4 inline-block text-brand-900"
          >
            Chat on WhatsApp
          </a>
        </aside>
      </Container>
    </>
  );
}
