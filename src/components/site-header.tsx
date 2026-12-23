"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, gsap, motionOk, useGSAP } from "@/components/motion/gsap";
import { company, telLink } from "@/lib/config/company";
import { Container } from "./ui";

const nav = [
  { href: "/services", label: "Services" },
  { href: "/countries", label: "Countries" },
  { href: "/track", label: "Track" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  // Slides away while reading down, returns on the way up.
  useGSAP(
    () => {
      gsap.matchMedia().add(motionOk, () => {
        const move = gsap.quickTo(ref.current, "yPercent", { duration: 0.45, ease: "power3.out" });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const focused = ref.current?.contains(document.activeElement);
            move(self.direction === 1 && self.scroll() > 160 && !focused ? -100 : 0);
          },
        });
      });
    },
    { scope: ref },
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header ref={ref} className="sticky top-0 z-[60] bg-white">
      <Container className="flex h-18 items-center justify-between gap-6 lg:max-w-7xl">
        <Link href="/" aria-label={`${company.name} home`} onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt={company.name} width={170} height={75} loading="eager" className="h-14 w-auto" />
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {nav.map((n) => {
            const here = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={here ? "page" : undefined}
                className={`relative py-2 font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-accent-600 after:transition-transform after:duration-300 hover:text-brand-600 hover:after:scale-x-100 ${
                  here ? "text-brand-600 after:scale-x-100" : "text-slate-700 after:scale-x-0"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
          <a href={telLink(company.phones[0])} className="hidden font-medium text-slate-700 hover:text-brand-600 xl:block">
            {company.phones[0]}
          </a>
          <Link href="/quote" className="btn btn-red !min-h-11 !px-5 !py-2">
            Get a quote
          </Link>
        </nav>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
          className="min-h-11 px-3 font-semibold text-brand-900 md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        className={`on-dark absolute inset-x-0 top-full flex h-[calc(100dvh-4.5rem)] flex-col justify-between overflow-y-auto bg-brand-900 px-4 pb-8 pt-8 text-white transition-[clip-path,visibility] duration-500 ease-[cubic-bezier(0.65,0,0.2,1)] motion-reduce:transition-none sm:px-6 md:hidden ${
          open ? "visible [clip-path:inset(0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <ul className="space-y-1">
          {nav.map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={pathname === n.href ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="display block py-3 text-4xl aria-[current=page]:text-brand-200"
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <div>
          <p className="mb-5 text-brand-100">
            {company.hours}
            <br />
            {company.phones.map((p) => (
              <a key={p} href={telLink(p)} className="mr-5 inline-block py-2 font-semibold text-white">
                {p}
              </a>
            ))}
          </p>
          <Link href="/quote" onClick={() => setOpen(false)} className="btn btn-red w-full">
            Get a quote
          </Link>
        </div>
      </nav>
    </header>
  );
}
