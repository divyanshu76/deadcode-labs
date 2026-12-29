import Link from "next/link";
import { LegalLayout, LegalSection } from "@/components/layout/LegalLayout";
import { REFUND_POLICY, STUDIO_EMAIL } from "@/data/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: REFUND_POLICY.path,
  title: "Refund & Cancellation Policy",
  description: "All payments to DEADCODE LABS are non-refundable, subject to applicable law. Read what the policy covers before making a payment.",
});

export default function RefundPolicyPage() {
  return (
    <LegalLayout title="Refund & Cancellation Policy" lastUpdated="December 29, 2026">
      <LegalSection title="1. No refunds">
        <p className="font-semibold text-ink">{REFUND_POLICY.statement}</p>
      </LegalSection>
      <LegalSection title="2. What this covers">
        <p>No refund is offered for:</p>
        <ul className="list-disc space-y-2 pl-6">
          {REFUND_POLICY.covers.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </LegalSection>
      <LegalSection title="3. Before you pay">
        <p>
          {REFUND_POLICY.beforePaying} The scope and terms of your project are set out in your written proposal or agreement. See also our{" "}
          <Link href="/service-terms" className="text-accent hover:underline">Service Terms</Link>.
        </p>
      </LegalSection>
      <LegalSection title="4. Applicable law">
        <p>{REFUND_POLICY.law}</p>
      </LegalSection>
      <LegalSection title="5. Questions">
        <p>
          If anything is unclear, ask us before you pay:{" "}
          <a href={`mailto:${STUDIO_EMAIL}`} className="text-accent hover:underline">{STUDIO_EMAIL}</a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
