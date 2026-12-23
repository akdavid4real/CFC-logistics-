"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { desktopMotion, gsap, motionOk, useGSAP } from "@/components/motion/gsap";
import { Container } from "@/components/ui";

const modes = [
  {
    title: "Sea freight",
    text: "Cost-effective cargo for larger and heavier shipments from Nigeria.",
    src: "/images/sea.jpg",
    alt: "Crane lifting a red container onto a cargo ship at dusk",
  },
  {
    title: "Air freight",
    text: "Faster delivery for time-sensitive goods from Lagos to Europe and the USA.",
    src: "/images/air.jpg",
    alt: "Red-wrapped pallet being loaded into a cargo aircraft",
  },
  {
    title: "DHL & FedEx express",
    text: "Documents and parcels delivered quickly through our official partners DHL and FedEx.",
    src: "/images/express.jpg",
    alt: "Courier carrying a red parcel from a van",
  },
  {
    title: "Door to door",
    text: "We deliver to the doorstep in the countries we serve, and to any country on request.",
    src: "/images/door.jpg",
    alt: "Woman receiving a red box at her front door",
  },
];

/** On desktop the row is pinned and scrolls sideways like a loaded train; elsewhere it is a plain stack. */
export function FreightModes() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(desktopMotion, () => {
        const track = ref.current!.querySelector<HTMLElement>("[data-track]")!;
        const distance = () => track.scrollWidth - document.documentElement.clientWidth;
        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        gsap.fromTo(
          "[data-progress]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top top", end: () => `+=${distance()}`, scrub: 0.8 },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((panel) => {
          gsap.fromTo(
            panel.querySelector("img"),
            { xPercent: -7, scale: 1.16 },
            {
              xPercent: 7,
              scale: 1.16,
              ease: "none",
              scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
            },
          );
        });
      });
      mm.add(`(max-width: 1023px) and ${motionOk}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((panel) => {
          gsap.from(panel, {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 1.1,
            ease: "power3.inOut",
            scrollTrigger: { trigger: panel, start: "top 80%", once: true },
          });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="overflow-hidden bg-white py-20 lg:flex lg:h-svh lg:min-h-[640px] lg:flex-col lg:justify-center lg:py-10 lg:motion-reduce:h-auto">
      <Container className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 lg:max-w-7xl">
        <h2 className="display max-w-3xl text-4xl text-brand-900 sm:text-5xl">Four ways to move your goods</h2>
        <Link href="/services" className="link-line text-brand-600">
          Compare services
        </Link>
      </Container>
      <div
        data-track
        className="mt-10 grid gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:mt-8 lg:flex lg:w-max lg:min-h-0 lg:flex-1 lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:pr-[8vw] lg:motion-reduce:grid lg:motion-reduce:w-auto lg:motion-reduce:grid-cols-2"
      >
        {modes.map((m) => (
          <article
            key={m.title}
            data-panel
            className="relative isolate aspect-4/5 overflow-hidden bg-brand-900 text-white lg:aspect-auto lg:h-full lg:w-[62vw] lg:max-w-[1000px] lg:motion-reduce:aspect-video lg:motion-reduce:w-auto"
          >
            <Image src={m.src} alt={m.alt} fill sizes="(min-width: 1024px) 72vw, (min-width: 640px) 50vw, 100vw" className="-z-20 object-cover" />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-brand-950/95 via-brand-950/65 via-30% to-transparent to-65%" />
            <div className="absolute inset-x-0 bottom-0 p-6 lg:p-10">
              <h3 className="display text-3xl lg:text-5xl">{m.title}</h3>
              <p className="mt-3 max-w-md text-lg text-brand-100">{m.text}</p>
            </div>
          </article>
        ))}
      </div>
      <Container className="mt-7 hidden lg:block lg:max-w-7xl lg:motion-reduce:hidden">
        <div className="h-1 bg-brand-100">
          <div data-progress className="h-full origin-left bg-accent-600" />
        </div>
      </Container>
    </section>
  );
}
