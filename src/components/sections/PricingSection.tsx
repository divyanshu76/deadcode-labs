import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ClayIcon, type ClayIconName } from "@/components/ui/ClayIcon";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { QuoteOnWhatsApp } from "@/components/ui/QuoteOnWhatsApp";
import { Reveal, Words } from "@/components/ui/Reveal";
import { Section, type Tone } from "@/components/ui/Section";
import { INDIA_PLANS, PRICING_NOTE, REFUND_POLICY, UDYAM_REGISTRATION, type IndiaPlan } from "@/data/business";
import { publishedInternationalPlans } from "@/data/international-pricing";
import { cn } from "@/lib/utils";

// A server component on purpose: amounts that aren't approved never reach the browser.

const PLAN_ICONS: Record<IndiaPlan["id"], ClayIconName> = {
  starter: "launch",
  business: "strategy",
  advanced: "software",
  enterprise: "product",
};

/** Compact MSME badge reusing the site's existing Udyam registration. */
function MsmeBadge() {
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-ink-soft"
      title={`Udyam Registration: ${UDYAM_REGISTRATION}`}
    >
      <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
      MSME Verified
      <span className="sr-only">, Udyam Registration {UDYAM_REGISTRATION}</span>
    </span>
  );
}

function PlanCard({ plan }: { plan: IndiaPlan }) {
  return (
    <article
      aria-labelledby={`plan-${plan.id}`}
      className={cn(
        "clay clay-lift group flex w-full flex-col rounded-[34px] p-6 motion-safe:hover:-translate-y-1.5 sm:p-8 lg:p-10",
        plan.highlighted ? "tone-plum" : "tone-peach"
      )}
    >
      <div className="flex items-start justify-between">
        <ClayIcon
          name={PLAN_ICONS[plan.id]}
          size={150}
          className="-ml-2 h-[108px] w-[108px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:rotate-[-4deg]"
        />
        {plan.highlighted && (
          <span className="tone-ivory clay-sm rounded-full px-4 py-2 text-[13.5px] font-semibold">Most Popular</span>
        )}
      </div>

      <h3 id={`plan-${plan.id}`} className="title mt-4 text-[27px]">{plan.name}</h3>
      <div className="mt-1.5"><MsmeBadge /></div>
      <p className="mt-4 text-base leading-relaxed text-ink-soft">{plan.summary}</p>

      <div className="mt-6">
        <p className="text-[15px] text-ink-soft">{plan.priceLabel}</p>
        <p className="display text-[length:clamp(32px,8.6vw,54px)] md:text-[length:clamp(34px,4.1vw,54px)]">{plan.price}</p>
      </div>

      <div className="clay-well mt-7 rounded-[24px] p-5 sm:p-6">
        <h4 className="text-[15px] font-semibold">Suited to</h4>
        <ul className="mt-4 grid gap-x-5 gap-y-3 lg:grid-cols-2">
          {plan.suitedTo.map((item) => (
            <li key={item} className="flex items-start gap-3 text-[15px] leading-snug">
              <span className="clay-sm mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full" aria-hidden="true">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Keeps the buttons of a row on one line */}
      <div className="flex-1" />
      {plan.quoted ? (
        <QuoteOnWhatsApp label={plan.cta} className="mt-7 min-h-14 w-full px-5" />
      ) : (
        <Button className="mt-7 h-auto min-h-14 w-full whitespace-normal px-5 py-3 text-center leading-tight" asChild>
          <Link href="/start-a-project">
            {plan.cta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      )}
    </article>
  );
}

export function PricingSection({ label = "05 — Engagement Models", from = "peach" }: { label?: string; from?: Tone }) {
  return (
    <Section id="pricing" tone="ivory" from={from}>
      <Container>
        <div className="mx-auto mb-14 max-w-3xl text-center md:mb-20">
          <Reveal>
            <span className="label">{label}</span>
          </Reveal>
          <h2 className="display mt-6 text-[length:clamp(40px,6vw,88px)]">
            <Words text={"Clear frameworks.\n*No* guesswork."} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-ink-soft">{PRICING_NOTE}</p>
          </Reveal>
        </div>

        <div className="mx-auto grid max-w-[560px] grid-cols-1 items-stretch gap-7 md:max-w-none md:grid-cols-2">
          {INDIA_PLANS.map((plan, index) => (
            <Reveal key={plan.id} delay={(index % 2) * 0.1} y={56} className="flex">
              <PlanCard plan={plan} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-7">
          <article aria-labelledby="pricing-international" className="tone-dusty clay grid items-center gap-7 rounded-[34px] p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:gap-12 lg:p-10">
            <div>
              <h3 id="pricing-international" className="title text-[27px]">Outside India?</h3>
              {publishedInternationalPlans.length ? (
                <>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft">
                    Starting prices in US dollars for projects outside India. They are not fixed quotations, and the rupee prices above don&apos;t apply.
                  </p>
                  <ul className="mt-6 grid gap-4 sm:grid-cols-3">
                    {publishedInternationalPlans.map((plan) => (
                      <li key={plan.name} className="clay-well rounded-[24px] p-5">
                        <h4 className="text-[15px] font-semibold">{plan.name}</h4>
                        <p className="mt-3 text-sm text-ink-soft">Starting from</p>
                        <p className="display text-[40px]">${plan.startingPrice}</p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft">
                  We work with clients worldwide. Our international price list is awaiting confirmation, so projects outside India are quoted individually. The rupee prices above don&apos;t apply to them.
                </p>
              )}
            </div>
            <QuoteOnWhatsApp label="Request an international quotation" size="lg" />
          </article>
        </Reveal>

        <p className="mx-auto mt-12 max-w-2xl text-balance text-center text-sm leading-relaxed text-ink-soft">
          {REFUND_POLICY.short} Read the{" "}
          <Link href={REFUND_POLICY.path} className="font-semibold text-ink underline underline-offset-4">refund policy</Link>{" "}
          before making a payment.
        </p>
      </Container>
    </Section>
  );
}
