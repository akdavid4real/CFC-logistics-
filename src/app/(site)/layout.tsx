import { Archivo } from "next/font/google";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { company, destinationNames, siteUrl } from "@/lib/config/company";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

const businessSchema = {
  "@context": "https://schema.org",
  "@type": "MovingCompany",
  "@id": `${siteUrl}/#business`,
  name: company.name,
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  image: `${siteUrl}/opengraph-image`,
  description:
    "Door-to-door cargo from Lagos, Nigeria to the UK, Europe and USA by sea, air and express (DHL & FedEx).",
  email: company.email,
  telephone: company.phones.map((p) => `+234${p.replace(/^0/, "")}`),
  address: company.addresses.map((a) => ({
    "@type": "PostalAddress",
    streetAddress: a,
    addressLocality: "Oshodi",
    addressRegion: "Lagos",
    addressCountry: "NG",
  })),
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    opens: "09:00",
    closes: "18:00",
  },
  areaServed: destinationNames.filter((n) => !n.startsWith("Other")),
};

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`site ${archivo.variable} flex flex-1 flex-col`}>
      <JsonLd data={businessSchema} />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}
