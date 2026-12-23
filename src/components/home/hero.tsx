"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, motionOk, useGSAP } from "@/components/motion/gsap";
import { TrackForm } from "@/components/track-form";
import { Container } from "@/components/ui";

/**
 * Layered scene: sea, wake and ship are separate images. The opening sail-in is CSS
 * (runs before hydration); GSAP only takes over for scroll, on a separate wrapper.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(motionOk, () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: 0.8 },
          })
          .to("[data-ship]", { yPercent: -75 }, 0)
          .to("[data-wake]", { scaleY: 1.35 }, 0)
          .to("[data-sea]", { yPercent: 9 }, 0)
          .to("[data-copy]", { y: -50, autoAlpha: 0.1 }, 0);
        gsap.to("[data-sway]", { rotation: 0.9, x: 7, duration: 4.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-brand-950 text-white">
      <div data-sea className="absolute inset-x-0 -top-[12%] bottom-0 -z-20">
        <Image src="/images/ocean.jpg" alt="" fill preload fetchPriority="high" sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 -z-10 hidden bg-linear-to-r from-brand-950/85 via-brand-950/35 to-transparent lg:block" />

      {/* Course set to the north-east, like the plane in the logo. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[6%] top-[-26%] -z-10 h-[78%] w-[180px] rotate-[24deg] sm:right-[14%] sm:w-[260px] lg:right-[14%] lg:top-[-4%] lg:h-[118%]"
      >
        <div data-ship className="h-full">
          <div className="sail-in h-full">
            <div data-sway className="relative h-full">
              <div data-wake className="absolute left-1/2 top-[3%] h-[150%] w-[330%] origin-top -translate-x-1/2">
                <Image src="/images/wake.webp" alt="" fill loading="eager" sizes="700px" className="object-fill opacity-80" />
              </div>
              <Image
                src="/images/ship.webp"
                alt=""
                width={237}
                height={1145}
                loading="eager"
                sizes="260px"
                className="absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 drop-shadow-[-22px_26px_22px_rgba(3,10,30,0.6)]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* On small screens the copy sits below the ship, so the shade comes from the bottom instead. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-brand-950 via-brand-950/75 via-50% to-transparent to-75% lg:hidden" />

      <Container className="flex min-h-[calc(100svh-4.5rem)] flex-col justify-end gap-10 pb-10 pt-16 sm:pb-14 lg:max-w-7xl lg:gap-14">
        <div data-copy>
          <h1 className="display text-[clamp(2.15rem,9.6vw,6rem)] lg:text-[clamp(3.75rem,6.4vw,6rem)]">
            <span className="rise">
              <span>We ship from </span>
            </span>
            <span className="rise [--d:90ms]">
              <span>Nigeria to </span>
            </span>
            <span className="rise [--d:180ms]">
              <span>your doorstep.</span>
            </span>
          </h1>
          <p className="fade-up mt-6 max-w-md text-lg text-brand-100 [--d:450ms]">
            Cargo by sea, air and express with DHL and FedEx, from Lagos to the UK, Europe and the USA. Know where your
            goods are at every step.
          </p>
        </div>
        <div className="fade-up flex flex-col gap-4 [--d:600ms] lg:flex-row lg:items-end lg:gap-6">
          <TrackForm id="home-track" className="w-full max-w-xl" />
          <Link href="/quote" className="btn btn-red self-start lg:self-auto">
            Get a free quote
          </Link>
        </div>
      </Container>
    </section>
  );
}
