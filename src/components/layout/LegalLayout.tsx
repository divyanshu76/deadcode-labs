import { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

interface LegalLayoutProps {
  title: string;
  lastUpdated: string;
  children: ReactNode;
}

export function LegalLayout({ title, lastUpdated, children }: LegalLayoutProps) {
  return (
    <div className="tone-ivory bg-[linear-gradient(to_bottom_in_oklab,var(--dusty),var(--ivory)_440px)] pb-24 pt-32 md:pb-32 md:pt-44">
      <Container className="max-w-[1000px]">
        <span className="label tone-dusty">Legal & Governance</span>
        <h1 className="display mt-5 text-[length:clamp(36px,5.6vw,72px)]">{title}</h1>
        <p className="mt-5 text-base text-mauve">Last Updated: {lastUpdated}</p>
        <div className="clay mt-10 space-y-10 rounded-[32px] p-6 text-[17px] leading-[1.7] text-ink-soft sm:p-10 md:mt-14 md:rounded-[44px] md:p-16 [&_li]:marker:text-accent">
          {children}
        </div>
      </Container>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="title text-[22px] text-ink md:text-[26px]">{title}</h2>
      <div className="max-w-[68ch] space-y-4">{children}</div>
    </section>
  );
}
