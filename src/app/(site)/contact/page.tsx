import type { Metadata } from "next";
import { Reveal, SplitHeading } from "@/components/motion/reveal";
import { PageHero } from "@/components/page-hero";
import { ShipCta } from "@/components/ship-cta";
import { Container } from "@/components/ui";
import { company, telLink, whatsappLink } from "@/lib/config/company";

export const metadata: Metadata = {
  title: "Contact CFC Logistics in Oshodi, Lagos",
  description:
    "Visit CFC Logistics at Mafoluku, Oshodi, Lagos or call 09023469229 / 08109901982. Open daily 9am to 6pm. WhatsApp and email available.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero title="Talk to the CFC team" image="/images/express.jpg" position="50% 30%">
        {company.hours}
      </PageHero>
      <Container className="py-20 lg:max-w-7xl lg:py-28">
        <h2 className="text-lg font-semibold text-slate-700">Call us</h2>
        <Reveal className="mt-2 flex flex-col items-start lg:flex-row lg:gap-16">
          {company.phones.map((p) => (
            <a
              key={p}
              href={telLink(p)}
              className="display py-2 text-[clamp(2.25rem,6vw,4.5rem)] text-brand-600 transition-colors hover:text-accent-600"
            >
              {p}
            </a>
          ))}
        </Reveal>
        <div className="mt-16 grid gap-14 border-t-4 border-brand-900 pt-10 lg:grid-cols-2 lg:gap-24">
          <section>
            <SplitHeading className="text-3xl text-brand-900">Email & WhatsApp</SplitHeading>
            <p className="mt-5 text-lg">
              <a href={`mailto:${company.email}`} className="link-line break-all text-brand-600">
                {company.email}
              </a>
            </p>
            <a
              href={whatsappLink("Hello CFC Logistics")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-blue mt-8"
            >
              Chat on WhatsApp
            </a>
          </section>
          <section>
            <SplitHeading className="text-3xl text-brand-900">Visit our offices</SplitHeading>
            <ul className="mt-5 divide-y divide-brand-100 text-lg text-slate-800">
              {company.addresses.map((a) => (
                <li key={a} className="py-4 first:pt-0">
                  <p>{a}</p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block py-1 text-base font-semibold text-brand-600 underline underline-offset-4 hover:text-accent-600"
                  >
                    Get directions
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Container>
      <ShipCta />
    </>
  );
}
