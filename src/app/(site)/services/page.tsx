import type { Metadata } from "next";
import { ParallaxImage, Reveal, SplitHeading } from "@/components/motion/reveal";
import { PageHero } from "@/components/page-hero";
import { ShipCta } from "@/components/ship-cta";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Cargo & freight services from Nigeria",
  description:
    "Sea freight, air freight and DHL/FedEx express shipping from Lagos, Nigeria to the UK, Europe and USA. Door-to-door delivery with online tracking.",
  alternates: { canonical: "/services" },
};

const services = [
  {
    title: "Sea freight",
    src: "/images/sea.jpg",
    alt: "Crane lifting a red container onto a cargo ship at dusk",
    best: "Large, heavy or bulk shipments where cost matters more than speed.",
    points: ["Suitable for large and heavy cargo", "Quoted per shipment", "Tracked from our warehouse to delivery"],
  },
  {
    title: "Air freight",
    src: "/images/air.jpg",
    alt: "Red-wrapped pallet being loaded into a cargo aircraft",
    best: "Urgent or high-value goods that need to arrive faster.",
    points: ["Faster transit to Europe and the USA", "Quoted per shipment", "Status updates at every stage"],
  },
  {
    title: "Express with DHL & FedEx",
    src: "/images/express.jpg",
    alt: "Courier carrying a red parcel from a van",
    best: "Documents, samples and small parcels that need the quickest route.",
    points: ["Handled with our official partners DHL and FedEx", "Carrier tracking number provided", "Fast, door-to-door"],
  },
  {
    title: "Door-to-door delivery",
    src: "/images/door.jpg",
    alt: "Woman receiving a red box at her front door",
    best: "Anyone who doesn't want to deal with collection points.",
    points: ["Delivered to the receiver's address", "Available to any country on request", "Ask us about your destination"],
  },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero title="Pick the speed and price that suits you" image="/images/warehouse.jpg" position="40% 50%">
        All services start at our Lagos warehouse and end at the receiver&apos;s door.
      </PageHero>
      <Container className="space-y-20 py-20 lg:max-w-7xl lg:space-y-32 lg:py-32">
        {services.map((s, i) => (
          <article key={s.title} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
            <ParallaxImage
              src={s.src}
              alt={s.alt}
              sizes="(min-width: 1024px) 58vw, 100vw"
              className={`aspect-4/3 lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}
            />
            <div className="lg:col-span-5">
              <SplitHeading className="text-4xl text-brand-900 lg:text-5xl">{s.title}</SplitHeading>
              <Reveal className="mt-5">
                <p className="text-lg text-slate-700">
                  <span className="font-semibold text-brand-900">Best for:</span> {s.best}
                </p>
                <ul className="mt-6 divide-y divide-brand-100 border-y border-brand-100 text-slate-800">
                  {s.points.map((p) => (
                    <li key={p} className="py-3.5">
                      {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </article>
        ))}
      </Container>
      <ShipCta title="Not sure which one?" text="Tell us what you're sending and where. We'll advise you and reply with a price." />
    </>
  );
}
