export interface Project {
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  url: string;
  liveUrl?: string;
  image?: string;
  challenge: string;
  approach: string;
  features: string[];
  technology: string[];
  hasScreenshots: boolean;
}

export const projects: Project[] = [
  {
    title: "LUXE",
    slug: "luxe-real-estate",
    category: "Real Estate / Web Experience",
    shortDescription: "A premium real-estate digital experience designed around property discovery, luxury presentation and enquiry conversion.",
    url: "https://luxe-real-estate-blond.vercel.app/",
    liveUrl: "https://luxe-real-estate-blond.vercel.app/",
    image: "/projects/luxe.webp",
    challenge: "How can a premium real-estate brand present high-value properties in a sophisticated digital experience?",
    approach: "We used editorial layouts, premium visual hierarchy, property discovery logic, and sophisticated location browsing to elevate luxury positioning. A seamless, responsive experience ensures high enquiry conversion across global destinations.",
    features: ["Property Discovery", "Featured Residences", "Global Destinations", "Market Intelligence", "Enquiry Flow"],
    technology: ["Next.js", "Tailwind CSS", "Framer Motion", "Vercel"],
    hasScreenshots: false
  },
  {
    title: "CozyCraft",
    slug: "cozycraft",
    category: "E-Commerce / Handmade Gifts",
    shortDescription: "An online store for a handmade gifts brand: keychains, flower bouquets, charms, hair accessories and gift bundles, made in small batches in India.",
    url: "#",
    liveUrl: "https://www.cozycrafts.shop/",
    image: "/projects/cozycraft.webp",
    challenge: "How can a small-batch handmade gifts brand show the care behind each piece online, while keeping browsing and buying simple?",
    approach: "We built a Next.js storefront on Vercel with Supabase powering the product catalogue and images. Shoppers browse by category or search, save favourites to a wishlist, and buy through Quick Add, the cart or Buy Now. Product pages carry structured data, and customers can track their orders.",
    features: ["Category Browsing & Search", "Wishlist", "Cart, Quick Add & Buy Now", "Order Tracking", "Product Structured Data"],
    technology: ["Next.js", "Supabase", "Tailwind CSS", "Vercel"],
    hasScreenshots: false
  },
  {
    title: "FinFlow",
    slug: "finflow",
    category: "SaaS / Fintech",
    shortDescription: "A sophisticated dashboard and analytics platform for modern financial teams.",
    url: "#",
    liveUrl: "https://fin-flow-saa-s-analytics-dashboard.vercel.app/",
    image: "/projects/finflow.webp",
    challenge: "Organizing complex financial data into an intuitive, high-performance interface for enterprise teams.",
    approach: "Designed a component-driven, dark-mode specialized UI with real-time data visualization and complex state management.",
    features: ["Real-time Analytics", "Data Visualization", "Role-based Access"],
    technology: ["React", "TypeScript", "Recharts"],
    hasScreenshots: false
  },
  {
    title: "Ashirwad Hampers",
    slug: "ashirwad-hampers",
    category: "E-Commerce / B2B",
    shortDescription: "A bespoke corporate gifting platform handling complex bulk orders and customization.",
    url: "#",
    liveUrl: "https://www.ashirwadhampers.store/#home",
    image: "/projects/ashirwad-hampers.webp",
    challenge: "Handling complex B2B ordering logic involving custom gift configurations, multi-address shipping, and bulk volume pricing.",
    approach: "Developed a custom B2B portal integrated directly with their inventory and fulfillment systems.",
    features: ["Bulk Ordering", "Custom Box Configuration", "B2B Pricing Logic"],
    technology: ["Next.js", "Supabase", "Stripe"],
    hasScreenshots: false
  }
];
