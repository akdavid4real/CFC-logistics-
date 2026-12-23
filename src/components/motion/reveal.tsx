"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { SplitText, gsap, motionOk, useGSAP } from "./gsap";

/** Raises its direct children into place, one after another, as they scroll into view. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current!;
      gsap.matchMedia().add(motionOk, () => {
        gsap.from(Array.from(el.children), {
          y: 48,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Section heading whose lines slide up from behind a mask. */
export function SplitHeading({ children, className = "" }: { children: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(motionOk, () => {
        const split = SplitText.create(ref.current, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1,
              ease: "power4.out",
              stagger: 0.1,
              scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
              // Put the plain text back so masks never clip descenders at rest.
              onComplete: () => self.revert(),
            }),
        });
        return () => split.revert();
      });
    },
    { scope: ref },
  );
  return (
    <h2 ref={ref} className={`display ${className}`}>
      {children}
    </h2>
  );
}

/** Image that drifts inside its frame while the page scrolls. The frame needs a size from className. */
export function ParallaxImage({
  src,
  alt,
  sizes,
  className = "",
  position,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  position?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(motionOk, () => {
        gsap.fromTo(
          "img",
          { yPercent: -7, scale: 1.16 },
          {
            yPercent: 7,
            scale: 1.16,
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={`relative overflow-hidden bg-brand-900 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" style={{ objectPosition: position }} />
    </div>
  );
}
