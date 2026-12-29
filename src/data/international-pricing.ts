/**
 * Starting prices for projects outside India, approved by the owner on 29 December 2026.
 * Never derive them from the INR prices, or the reverse. Setting `approved` to
 * false hides them on the site and in THE WORKROOM, which then offer a quotation.
 */
export const INTERNATIONAL_PRICING: { approved: boolean; currency: string; plans: { name: string; startingPrice: number }[] } = {
  approved: true,
  currency: "USD",
  plans: [
    { name: "Starter Website", startingPrice: 199 },
    { name: "Business Website", startingPrice: 699 },
    { name: "Premium Website", startingPrice: 999 },
  ],
};

export const publishedInternationalPlans = INTERNATIONAL_PRICING.approved ? INTERNATIONAL_PRICING.plans : [];
