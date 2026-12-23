"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, motionOk, useGSAP } from "@/components/motion/gsap";
import { Container } from "@/components/ui";
import { company } from "@/lib/config/company";

/** Closing band: the ship from the hero crosses the page as you reach the end. */
export function ShipCta({ title = "Ready to ship?", text }: { title?: string; text?: string }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(motionOk, () => {
        const ship = ref.current!.querySelector<HTMLElement>("[data-crossing]")!;
        // Ends with the bow just inside the right edge at any screen width.
        gsap.fromTo(
          ship,
          { x: () => -ship.offsetWidth * 0.6 },
          {
            x: () => ref.current!.offsetWidth * 0.95 - ship.offsetWidth,
            ease: "none",
            scrollTrigger: {
              trigger: ref.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    },
    { scope: ref },
  );
  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-accent-600 pb-44 pt-20 text-white sm:pb-56 lg:pb-72 lg:pt-28">
      <div
        data-crossing
        aria-hidden="true"
        className="absolute bottom-6 left-0 -z-10 aspect-[1145/237] w-[620px] sm:w-[820px] lg:bottom-10 lg:w-[1080px]"
      >
        <Image
          src="/images/ship.webp"
          alt=""
          width={237}
          height={1145}
          sizes="240px"
          className="absolute left-1/2 top-1/2 h-[620px] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 rotate-90 sm:h-[820px] lg:h-[1080px]"
        />
      </div>
      <Container className="flex flex-col items-start justify-between gap-8 lg:max-w-7xl lg:flex-row lg:items-end">
        <div>
          <h2 className="display text-5xl sm:text-6xl lg:text-8xl">{title}</h2>
          <p className="mt-5 max-w-lg text-lg text-white">
            {text ?? `${company.hours}. Visit us in Oshodi or request a quote online.`}
          </p>
        </div>
        <Link href="/quote" className="btn btn-white">
          Request a quote
        </Link>
      </Container>
    </section>
  );
}
