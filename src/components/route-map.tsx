"use client";

import { useRef, useState } from "react";
import { desktopMotion, gsap, motionOk, useGSAP } from "@/components/motion/gsap";
import { destinations } from "@/lib/config/company";
import { destinationPoints, lagos, landDots, mapSize } from "@/lib/config/route-map-data";

/** Trims empty Arctic and Pacific so Europe and West Africa read larger. */
const crop = { x: 270, y: 60 };

/** Curve that bows outwards from Lagos; long hauls bow more. */
function route([x, y]: [number, number]): string {
  const [lx, ly] = lagos;
  const dx = x - lx;
  const bend = dx < 0 ? -1 : 1;
  const cx = (x + lx) / 2 + bend * (30 + Math.abs(dx) * 0.12);
  const cy = (y + ly) / 2 - Math.abs(dx) * 0.28;
  return `M${lx} ${ly}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}`;
}

const routes = destinations.flatMap((d) => {
  const point = destinationPoints[d.name];
  return point ? [{ name: d.name, point, d: route(point) }] : [];
});

/** Dotted map with a route from Lagos to every destination. Picking a country sends a parcel along its route. */
export function RouteMap({ showFlags = false }: { showFlags?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const current = routes.find((r) => r.name === active);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOk, () => {
        gsap.from("[data-land]", {
          autoAlpha: 0,
          duration: 1.2,
          scrollTrigger: { trigger: ref.current, start: "top 80%", once: true },
        });
        gsap.fromTo(
          "[data-origin-ring]",
          { attr: { r: 7 }, opacity: 0.9 },
          { attr: { r: 34 }, opacity: 0, duration: 2.2, ease: "power2.out", repeat: -1 },
        );
      });
      const draw = (end: string) => () => {
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-map]", start: "top 72%", end, scrub: 0.8 } })
          .fromTo("[data-route]", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", duration: 1, stagger: 0.09 })
          .fromTo("[data-dot]", { opacity: 0 }, { opacity: 1, duration: 0.15, stagger: 0.09 }, 0.9);
      };
      mm.add(desktopMotion, draw("bottom 75%"));
      mm.add(`(max-width: 1023px) and ${motionOk}`, draw("bottom 60%"));
    },
    { scope: ref },
  );

  useGSAP(
    () => {
      if (!current) return;
      gsap.matchMedia().add(motionOk, () => {
        gsap.fromTo("[data-highlight]", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, ease: "power2.inOut" });
        gsap.fromTo(
          "[data-parcel]",
          { motionPath: { path: current.d, start: 0, end: 0 } },
          { motionPath: { path: current.d, start: 0, end: 1 }, duration: 1.1, ease: "power2.inOut" },
        );
      });
    },
    { scope: ref, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className="lg:grid lg:grid-cols-[2fr_1fr] lg:items-center lg:gap-14">
      <svg
        data-map
        viewBox={`${crop.x} ${crop.y} ${mapSize.width - crop.x} ${mapSize.height - crop.y - 20}`}
        preserveAspectRatio="xMaxYMid slice"
        role="img"
        aria-label="Map of shipping routes from Lagos to our destinations"
        className="h-[440px] w-full sm:h-auto"
      >
        <path data-land d={landDots} className="stroke-brand-500/55" strokeWidth={4.6} strokeLinecap="round" fill="none" />
        <g fill="none" strokeLinecap="round" className={`transition-opacity duration-300 ${current ? "opacity-25" : ""}`}>
          {routes.map((r) => (
            <path key={r.name} data-route d={r.d} className="stroke-brand-200" strokeWidth={1.6} />
          ))}
        </g>
        {routes.map((r) => (
          <circle
            key={r.name}
            data-dot
            cx={r.point[0]}
            cy={r.point[1]}
            r={4.5}
            className="cursor-pointer fill-white"
            onPointerEnter={() => setActive(r.name)}
          />
        ))}
        {current && (
          <g key={current.name}>
            <path data-highlight d={current.d} fill="none" className="stroke-accent-500" strokeWidth={4} strokeLinecap="round" />
            {/* Resting position for reduced motion; GSAP overrides it. */}
            <g data-parcel transform={`translate(${current.point[0]} ${current.point[1]})`}>
              <rect x={-9} y={-9} width={18} height={18} className="fill-accent-500 stroke-white" strokeWidth={2.5} />
            </g>
          </g>
        )}
        <circle data-origin-ring cx={lagos[0]} cy={lagos[1]} r={14} fill="none" className="stroke-accent-500" strokeWidth={2} />
        <circle cx={lagos[0]} cy={lagos[1]} r={8} className="fill-accent-500 stroke-white" strokeWidth={2.5} />
        <text x={lagos[0] + 20} y={lagos[1] + 8} className="fill-white text-[24px] font-semibold">
          Lagos
        </text>
      </svg>

      <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-1 lg:mt-0 lg:gap-x-6" onPointerLeave={() => setActive(null)}>
        {destinations.map((d) => (
          <li key={d.name}>
            <button
              type="button"
              aria-pressed={active === d.name}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(d.name)}
              onFocus={() => setActive(d.name)}
              onClick={() => setActive(d.name)}
              className={`display cursor-pointer py-1.5 text-xl transition-colors sm:text-2xl ${
                active === d.name ? "text-white underline decoration-accent-500 decoration-4 underline-offset-8" : "text-brand-200 hover:text-white"
              }`}
            >
              {showFlags && (
                <span aria-hidden="true" className="mr-2 inline-block">
                  {d.flag}
                </span>
              )}
              {d.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
