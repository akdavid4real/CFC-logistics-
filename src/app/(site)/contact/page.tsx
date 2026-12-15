import type { Metadata } from "next";
import { Container, SectionHeading, buttonAccent, buttonOutline } from "@/components/ui";
import { company, telLink, whatsappLink } from "@/lib/config/company";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Visit CFC Logistics at Mafoluku, Oshodi, Lagos or call 09023469229 / 08109901982.",
};

export default function ContactPage() {
  return (
    <Container className="py-14">
      <SectionHeading eyebrow="Contact" title="Talk to the CFC team">
        {company.hours}
      </SectionHeading>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-semibold text-brand-900">Call us</h3>
          <ul className="mt-3 space-y-2">
            {company.phones.map((p) => (
              <li key={p}>
                <a href={telLink(p)} className="text-lg font-medium text-brand-600 hover:underline">
                  {p}
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-semibold text-brand-900">Email & WhatsApp</h3>
          <p className="mt-3">
            <a href={`mailto:${company.email}`} className="break-all font-medium text-brand-600 hover:underline">
              {company.email}
            </a>
          </p>
          <a href={whatsappLink("Hello CFC Logistics")} target="_blank" rel="noopener noreferrer" className={`${buttonOutline} mt-4`}>
            Chat on WhatsApp
          </a>
        </section>
        <section className="rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-semibold text-brand-900">Visit our offices</h3>
          <ul className="mt-3 space-y-3 text-slate-700">
            {company.addresses.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
      </div>
      <div className="mt-10">
        <a href="/quote" className={buttonAccent}>
          Request a quote online
        </a>
      </div>
    </Container>
  );
}
