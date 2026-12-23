"use client";

import Image from "next/image";
import { useRef } from "react";
import { desktopMotion, gsap, useGSAP } from "@/components/motion/gsap";
import { SplitHeading } from "@/components/motion/reveal";
import { Container } from "@/components/ui";

const steps = [
  {
    title: "Request a quote",
    text: "Tell us what you're sending and where. We reply with a price.",
    src: "/images/quote.jpg",
    alt: "Shop owner on her phone beside packed boxes",
  },
  {
    title: "Bring your goods",
    text: "Drop your goods at our Oshodi warehouse in Lagos.",
    src: "/images/warehouse.jpg",
    alt: "Workers wrapping and weighing boxes in a warehouse",
  },
  {
    title: "Track online",
    text: "Get a CFC tracking number and follow every step of the journey.",
    src: "/images/coast.jpg",
    alt: "Container ship leaving the coast at dawn",
  },
  {
    title: "Delivered to the door",
    text: "Your cargo is delivered to the receiver's address abroad.",
    src: "/images/unbox.jpg",
    alt: "Family opening a red box together at home",
  },
];

/** The frame stays put on desktop while each step wipes in the next picture. */
export function Journey() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(desktopMotion, () => {
        const frames = gsap.utils.toArray<HTMLElement>("[data-frame]");
        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step, i) => {
          if (i > 0) {
            gsap.fromTo(
              frames[i],
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                ease: "none",
                scrollTrigger: { trigger: step, start: "top 85%", end: "top 40%", scrub: 0.4 },
              },
            );
          }
          gsap.fromTo(
            step.children,
            { opacity: 0.25 },
            {
              opacity: 1,
              duration: 0.4,
              scrollTrigger: { trigger: step, start: "top 62%", end: "bottom 38%", toggleActions: "play reverse play reverse" },
            },
          );
        });
        gsap.fromTo(
          "[data-rail]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-steps]", start: "top 55%", end: "bottom 55%", scrub: 0.4 },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="bg-brand-50 py-20 lg:py-32">
      <Container className="lg:max-w-7xl">
        <SplitHeading className="max-w-4xl text-4xl text-brand-900 sm:text-5xl lg:text-6xl">
          From our Lagos warehouse to your door in four steps
        </SplitHeading>
        <div className="mt-12 lg:grid lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:motion-reduce:block">
          <div className="hidden lg:block lg:motion-reduce:hidden">
            <div className="sticky top-[14vh] h-[72vh] overflow-hidden bg-brand-900">
              {steps.map((s) => (
                <div key={s.src} data-frame className="absolute inset-0">
                  <Image src={s.src} alt="" fill sizes="50vw" className="object-cover" />
                </div>
              ))}
            </div>
          </div>
          <ol data-steps className="relative space-y-14 lg:space-y-0 lg:pl-12 lg:motion-reduce:grid lg:motion-reduce:grid-cols-2 lg:motion-reduce:gap-14 lg:motion-reduce:pl-0">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-1 bg-brand-200 lg:block lg:motion-reduce:hidden">
              <span data-rail className="block h-full origin-top bg-accent-600" />
            </span>
            {steps.map((s, i) => (
              <li key={s.title} data-step className="lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center">
                <div className="relative mb-6 aspect-4/3 overflow-hidden bg-brand-900 lg:hidden lg:motion-reduce:block">
                  <Image src={s.src} alt={s.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
                </div>
                <h3 className="display flex gap-4 text-3xl text-brand-900 lg:text-4xl">
                  <span className="text-accent-600">{i + 1}</span>
                  {s.title}
                </h3>
                <p className="mt-3 max-w-md text-lg text-slate-700">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
