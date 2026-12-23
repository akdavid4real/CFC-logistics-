import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { company, siteUrl } from "@/lib/config/company";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: company.shortName,
  keywords: [
    "cargo from Nigeria to UK",
    "shipping from Lagos",
    "Nigeria to UK freight",
    "sea freight Nigeria",
    "air freight Nigeria",
    "DHL FedEx Nigeria",
    "door-to-door cargo Nigeria",
    "CFC Logistics",
    "Oshodi cargo company",
    "track shipment Nigeria",
  ],
  openGraph: {
    type: "website",
    siteName: company.name,
    locale: "en_NG",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  title: {
    default: `${company.name} | Cargo & shipping from Nigeria`,
    template: `%s | ${company.shortName}`,
  },
  description:
    "Door-to-door cargo from Lagos, Nigeria to the UK, Europe and USA by sea, air and express (DHL & FedEx). Track your shipment online.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>{children}</body>
    </html>
  );
}
