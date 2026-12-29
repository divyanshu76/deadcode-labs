import { pageMetadata } from "@/lib/seo";
import { FeaturedWorkSection } from "@/components/sections/FeaturedWorkSection";
import { Container } from "@/components/ui/Container";

export const metadata = pageMetadata({
  path: "/work",
  title: "Work & Projects",
  description:
    "Explore our portfolio of bespoke websites, e-commerce platforms, and scalable web applications engineered by DEADCODE LABS.",
});

export default function WorkPage() {
  return (
    <>
      <div className="tone-dusty bg-background pb-10 pt-40 md:pt-52">
        <Container>
          <h1 className="display text-[length:clamp(52px,10vw,160px)]">Our Work.</h1>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-soft md:text-lg">
            A selection of digital products, websites, and systems we&apos;ve engineered.
          </p>
        </Container>
      </div>
      <FeaturedWorkSection from="dusty" to="ivory" fullPage />
    </>
  );
}
