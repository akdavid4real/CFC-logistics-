import type { Metadata } from "next";
import Link from "next/link";
import { Container, SectionHeading, buttonAccent } from "@/components/ui";

export const metadata: Metadata = {
  title: "Services",
  description: "Sea freight, air freight and DHL/FedEx express shipping from Nigeria to the UK, Europe and USA.",
};

const services = [
  {
    title: "Sea freight",
    best: "Large, heavy or bulk shipments where cost matters more than speed.",
    points: ["Suitable for large and heavy cargo", "Quoted per shipment", "Tracked from our warehouse to delivery"],
  },
  {
    title: "Air freight",
    best: "Urgent or high-value goods that need to arrive faster.",
    points: ["Faster transit to Europe and the USA", "Quoted per shipment", "Status updates at every stage"],
  },
  {
    title: "Express with DHL & FedEx",
    best: "Documents, samples and small parcels that need the quickest route.",
    points: ["Handled with our official partners DHL and FedEx", "Carrier tracking number provided", "Fast, door-to-door"],
  },
  {
    title: "Door-to-door delivery",
    best: "Anyone who doesn't want to deal with collection points.",
    points: ["Delivered to the receiver's address", "Available to any country on request", "Ask us about your destination"],
  },
];

export default function ServicesPage() {
  return (
    <Container className="py-14">
      <SectionHeading eyebrow="Services" title="Pick the speed and price that suits you">
        All services start at our Lagos warehouse and end at the receiver&apos;s door.
      </SectionHeading>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {services.map((s) => (
          <article key={s.title} className="rounded-2xl border border-slate-200 p-7 shadow-sm">
            <h3 className="text-xl font-semibold text-brand-900">{s.title}</h3>
            <p className="mt-2 text-slate-600">
              <span className="font-medium text-slate-800">Best for:</span> {s.best}
            </p>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-slate-700">
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <div className="mt-10">
        <Link href="/quote" className={buttonAccent}>
          Get a quote
        </Link>
      </div>
    </Container>
  );
}
