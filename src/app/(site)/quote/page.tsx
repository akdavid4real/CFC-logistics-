import type { Metadata } from "next";
import { Container, SectionHeading } from "@/components/ui";
import { QuoteForm } from "./quote-form";

export const metadata: Metadata = {
  title: "Get a quote",
  description: "Tell us what you want to ship from Nigeria and where it's going. We'll get back to you with a price.",
};

export default function QuotePage() {
  return (
    <Container className="max-w-2xl py-14">
      <SectionHeading eyebrow="Quote" title="Request a shipping quote">
        Fill in the details and our team will contact you with a price.
      </SectionHeading>
      <div className="mt-8">
        <QuoteForm />
      </div>
    </Container>
  );
}
