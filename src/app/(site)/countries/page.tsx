import type { Metadata } from "next";
import { RouteMap } from "@/components/route-map";
import { ShipCta } from "@/components/ship-cta";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Countries we ship to from Nigeria",
  description:
    "We ship cargo from Lagos, Nigeria to the UK, Germany, Belgium, Italy, Ireland, Netherlands, USA and more, with door-to-door delivery to any country on request.",
  alternates: { canonical: "/countries" },
};

export default function CountriesPage() {
  return (
    <>
      <section className="bg-brand-900 pb-20 pt-14 text-white lg:pb-28 lg:pt-20">
        <Container className="lg:max-w-7xl">
          <h1 className="display text-[clamp(2.25rem,7vw,5rem)]">
            <span className="rise">
              <span>Countries we ship to</span>
            </span>
          </h1>
          <p className="fade-up mt-5 max-w-2xl text-lg text-brand-100 [--d:250ms]">
            We ship from Nigeria to your doorstep in these countries, and offer door-to-door delivery to any other
            country on request.
          </p>
          <div className="mt-6">
            <RouteMap showFlags />
          </div>
        </Container>
      </section>
      <ShipCta title="Somewhere else?" text="We offer door-to-door delivery to any country. Ask us about yours." />
    </>
  );
}
