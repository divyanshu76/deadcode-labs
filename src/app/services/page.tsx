import { pageMetadata } from "@/lib/seo";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { TechnologySection } from "@/components/sections/TechnologySection";

export const metadata = pageMetadata({
  path: "/services",
  title: "Services & Capabilities",
  description:
    "Explore our premium digital services including web development, e-commerce, AI systems, and custom web applications.",
});

export default function ServicesPage() {
  return (
    <>
      <ServicesSection headingLevel="h1" from="dusty" />
      <PricingSection label="Pricing" />
      <TechnologySection from="ivory" to="ivory" />
    </>
  );
}
