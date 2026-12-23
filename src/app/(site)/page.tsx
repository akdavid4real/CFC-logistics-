import type { Metadata } from "next";
import { FreightModes } from "@/components/home/freight-modes";
import { Hero } from "@/components/home/hero";
import { Journey } from "@/components/home/journey";
import { SplitHeading } from "@/components/motion/reveal";
import { RouteMap } from "@/components/route-map";
import { ShipCta } from "@/components/ship-cta";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: { absolute: "CFC Logistics | Cargo & Shipping from Lagos, Nigeria to UK, Europe & USA" },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FreightModes />
      <Journey />
      <section className="bg-brand-900 py-20 text-white lg:py-28">
        <Container className="lg:max-w-7xl">
          <SplitHeading className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl">20 destinations and counting</SplitHeading>
          <p className="mt-5 max-w-xl text-lg text-brand-100">
            Don&apos;t see your country? We offer door-to-door delivery to any country. Just ask.
          </p>
          <div className="mt-8">
            <RouteMap />
          </div>
        </Container>
      </section>
      <ShipCta />
    </>
  );
}
