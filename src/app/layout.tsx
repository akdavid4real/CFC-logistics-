import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { company } from "@/lib/config/company";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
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
