import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "./ui";

/** Opening band for inner pages. Entrance is CSS only, so it plays before hydration. */
export function PageHero({
  title,
  children,
  image,
  alt = "",
  position,
}: {
  title: string;
  children?: ReactNode;
  image: string;
  alt?: string;
  position?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-900 text-white">
      <Container className="py-14 lg:flex lg:min-h-[460px] lg:max-w-7xl lg:flex-col lg:justify-end lg:py-16">
        <div className="lg:w-[56%]">
          <h1 className="display text-[clamp(2.1rem,6.4vw,4.25rem)]">
            <span className="rise">
              <span>{title}</span>
            </span>
          </h1>
          {children && <div className="fade-up mt-5 max-w-lg text-lg text-brand-100 [--d:250ms]">{children}</div>}
        </div>
      </Container>
      {/* Slanted to match the lean of the logo lettering. */}
      <div className="slant-wipe relative h-60 lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:h-auto lg:w-[44%]">
        <Image
          src={image}
          alt={alt}
          fill
          preload
          sizes="(min-width: 1024px) 44vw, 100vw"
          className="object-cover"
          style={{ objectPosition: position }}
        />
      </div>
    </section>
  );
}
