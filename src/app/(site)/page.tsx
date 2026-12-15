import Link from "next/link";
import { Container, SectionHeading, buttonAccent, buttonOutline, inputClass } from "@/components/ui";
import { company, destinations } from "@/lib/config/company";

const services = [
  { icon: "🚢", title: "Sea freight", text: "Cost-effective cargo for larger and heavier shipments from Nigeria." },
  { icon: "✈️", title: "Air freight", text: "Faster delivery for time-sensitive goods from Lagos to Europe and the USA." },
  { icon: "📦", title: "Express (DHL & FedEx)", text: "Documents and parcels delivered quickly through our official partners DHL and FedEx." },
  { icon: "🚪", title: "Door-to-door delivery", text: "We deliver to the doorstep in the countries we serve, and to any country on request." },
];

const steps = [
  { n: "1", title: "Request a quote", text: "Tell us what you're sending and where. We reply with a price." },
  { n: "2", title: "Bring your goods", text: "Drop your goods at our Oshodi warehouse in Lagos." },
  { n: "3", title: "Track online", text: "Get a CFC tracking number and follow every step of the journey." },
  { n: "4", title: "Delivered to the door", text: "Your cargo is delivered to the receiver's address abroad." },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 text-white">
        <Container className="grid gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-sm font-medium">
              Lagos, Nigeria → UK · Europe · USA
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              We ship from Nigeria to your doorstep.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-brand-100">
              Reliable cargo and logistics by sea, air and express with DHL and FedEx. Know where your goods are at
              every step.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/quote" className={buttonAccent}>
                Get a free quote
              </Link>
              <Link href="/services" className={`${buttonOutline} !border-white/30 !bg-transparent !text-white hover:!bg-white/10`}>
                Our services
              </Link>
            </div>
          </div>

          <div className="self-center rounded-2xl bg-white p-6 text-slate-900 shadow-2xl">
            <h2 className="text-xl font-bold text-brand-900">Track your shipment</h2>
            <p className="mt-1 text-sm text-slate-600">Enter your CFC tracking number (e.g. CFC-7K3M9QXD).</p>
            <form action="/track" method="get" className="mt-4 space-y-3">
              <label htmlFor="home-track" className="sr-only">
                Tracking number
              </label>
              <input
                id="home-track"
                name="id"
                required
                placeholder="CFC-XXXXXXXX"
                autoComplete="off"
                className={`${inputClass} uppercase`}
              />
              <button type="submit" className={`${buttonAccent} w-full`}>
                Track
              </button>
            </form>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="What we do" title="Cargo solutions that fit your goods and budget" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <div key={s.title} className="rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="text-3xl" aria-hidden="true">
                  {s.icon}
                </div>
                <h3 className="mt-3 text-lg font-semibold text-brand-900">{s.title}</h3>
                <p className="mt-2 text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-brand-50 py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="How it works" title="From our Lagos warehouse to your door in four steps" />
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <li key={s.n} className="rounded-2xl bg-white p-6 shadow-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-600 font-bold text-white">
                  {s.n}
                </span>
                <h3 className="mt-3 font-semibold text-brand-900">{s.title}</h3>
                <p className="mt-1 text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Where we deliver" title="20 destinations and counting">
            Don&apos;t see your country? We offer door-to-door delivery to any country. Just ask.
          </SectionHeading>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {destinations.map((d) => (
              <li key={d.name} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
                <span className="text-xl" aria-hidden="true">
                  {d.flag}
                </span>
                <span className="text-sm font-medium">{d.name}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-accent-600 py-12 text-white">
        <Container className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">Ready to ship?</h2>
            <p className="mt-1 text-red-100">{company.hours}. Visit us in Oshodi or request a quote online.</p>
          </div>
          <Link href="/quote" className="rounded-lg bg-white px-6 py-3 font-semibold text-accent-700 shadow hover:bg-red-50">
            Request a quote
          </Link>
        </Container>
      </section>
    </>
  );
}
