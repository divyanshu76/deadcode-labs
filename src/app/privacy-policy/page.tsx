import { LegalLayout, LegalSection } from "@/components/layout/LegalLayout";
import { pageMetadata } from "@/lib/seo";
import { isAiEnabled } from "@/lib/workroom/ai/assistant";

export const metadata = pageMetadata({
  path: "/privacy-policy",
  title: "Privacy Policy",
  description: "How DEADCODE LABS collects, uses and protects personal data submitted through deadcode.space.",
});

export default function privacypolicyPage() {
  // Read when the site is built: adding or removing the AI key needs a redeploy, which updates this page too
  const aiEnabled = isAiEnabled();

  return (
    <LegalLayout title="Privacy Policy" lastUpdated="December 29, 2026">
      
      <LegalSection title="1. Introduction">
        <p>This Privacy Policy explains how DEADCODE LABS (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) collects, uses, and safeguards your personal data when you visit our website (deadcode.space) or engage our digital engineering services. We respect your privacy and are committed to protecting your personal information.</p>
        <p>This policy complies with applicable data protection principles, including the Digital Personal Data Protection Act, 2023 (DPDP Act) of India and international standards.</p>
      </LegalSection>

      <LegalSection title="2. Information We Collect">
        <p>We only collect information necessary to provide our services and respond to your project requests. This includes:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Information provided directly by you:</strong> Name, business name, email address, phone number, project budget, and technical details submitted through our Project Inquiry form or direct correspondence.</li>
          <li><strong>Questions you ask The Workroom:</strong> The messages you type into our website assistant. We do not store these conversations ourselves. They stay in your browser tab until you clear them or close it. {aiEnabled ? "Section 4 explains what is sent to Google to write a reply." : "Our own website matches them to answers prepared by our team. They are not sent to an AI service."}</li>
          <li><strong>Technical Data:</strong> Anonymized server logs, basic rate limiting metadata, and technical diagnostic telemetry. We do not use intrusive cross-site ad tracking pixels.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Purpose of Processing">
        <p>We process your personal data strictly for legitimate operational purposes:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>To evaluate project scopes, respond to inquiries, and provide architectural estimates.</li>
          <li>To communicate effectively regarding ongoing contracts, engineering sprints, and support.</li>
          <li>To maintain platform security, prevent automated spam, and enforce rate limiting.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Data Storage and Third-Party Services">
        <p>Your data is stored with encrypted enterprise-grade protocols. We utilize vetted infrastructure providers:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Supabase:</strong> Encrypted PostgreSQL database storage for project inquiries.</li>
          <li><strong>Resend:</strong> Secure transactional email delivery for client notifications.</li>
          {aiEnabled && (
            <li><strong>Google:</strong> Provides the AI model behind The Workroom, through the free tier of its Gemini API. Before a message is sent, we automatically remove details we can recognise, such as email addresses, phone numbers, payment and ID numbers, and passwords. This can&apos;t catch everything, so please don&apos;t share personal or confidential information in the chat. Google uses these messages and replies to provide and improve its products, and its reviewers may read them. If you are in the European Economic Area, the United Kingdom or Switzerland, The Workroom answers with our own prepared replies and your messages are not sent to Google.</li>
          )}
          <li><strong>Vercel:</strong> High-performance edge cloud hosting and delivery network.</li>
        </ul>
        <p>We do not sell, rent, monetize, or trade your personal data to any external third party.</p>
      </LegalSection>

      <LegalSection title="5. Data Retention and Security">
        <p>We retain your personal inquiry data only for as long as necessary to fulfill project requirements, legal accounting obligations, and ongoing advisory relationships.</p>
        <p>To prevent misuse of The Workroom, we count questions against a scrambled form of your network address that changes every day. The address itself is not stored.</p>
        <p>We implement stringent technical security controls, including TLS/HTTPS encryption, strict server validation, database row-level security, and rate limiting.</p>
      </LegalSection>

      <LegalSection title="6. Your Privacy Rights">
        <p>You have the right to request access, correction, or deletion of your personal data at any time. You may also withdraw consent for ongoing communications.</p>
        <p>To exercise any of these privacy rights, email us directly at <a href="mailto:contact@deadcode.space" className="text-accent font-semibold underline hover:text-ink">contact@deadcode.space</a>.</p>
      </LegalSection>

      <LegalSection title="7. Contact Us">
        <p>If you have questions regarding this Privacy Policy or data governance practices, please reach out to:</p>
        <p><strong>DEADCODE LABS</strong></p>
        <p>Email: <a href="mailto:contact@deadcode.space" className="text-accent font-semibold underline hover:text-ink">contact@deadcode.space</a></p>
        <p>Location: Mirzapur, Uttar Pradesh, India. Services are delivered online; we do not operate a customer-facing office.</p>
      </LegalSection>
    
    </LegalLayout>
  );
}