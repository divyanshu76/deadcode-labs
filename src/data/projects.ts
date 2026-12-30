/** One heading on a case-study page, with the text and points beside it. */
export interface CaseStudySection {
  title: string;
  /** Large opening text. */
  lead?: string;
  text?: string;
  points?: { title: string; text?: string }[];
  /** The points are steps, so number them. */
  numbered?: boolean;
}

interface ProjectBase {
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  url: string;
  liveUrl?: string;
  /** The project is an app on Google Play, so its link says so. */
  onGooglePlay?: boolean;
  /** Give a replaced picture a new file name: browsers and the CDN keep the old one by its address. */
  image?: string;
  imageAlt?: string;
  technology: string[];
  hasScreenshots: boolean;
}

export type Project = ProjectBase &
  ({ challenge: string; approach: string; features: string[]; sections?: undefined } | { sections: CaseStudySection[] });

/** Width / height of the portfolio pictures. Frames use it, so nothing is cropped. */
export const PROJECT_IMAGE = { width: 1673, height: 940 };

/** The parts of a case study: its own, or the standard three. */
export function caseStudy(project: Project): CaseStudySection[] {
  if (project.sections) return project.sections;
  return [
    { title: "The Challenge", lead: project.challenge },
    { title: "The Approach", text: project.approach },
    { title: "Key Features", points: project.features.map((title) => ({ title })) },
  ];
}

export const projects: Project[] = [
  {
    title: "LUXE",
    slug: "luxe-real-estate",
    category: "Real Estate / Web Experience",
    shortDescription: "A premium real-estate digital experience designed around property discovery, luxury presentation and enquiry conversion.",
    url: "https://luxe-real-estate-blond.vercel.app/",
    liveUrl: "https://luxe-real-estate-blond.vercel.app/",
    image: "/projects/luxe-showcase.webp",
    imageAlt: "Mock-up of the LUXE real-estate website on a laptop, a tablet and a phone",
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
    image: "/projects/cozycraft-showcase.webp",
    imageAlt: "Mock-up of the CozyCraft handmade gifts store on a laptop, a tablet and a phone",
    challenge: "How can a small-batch handmade gifts brand show the care behind each piece online, while keeping browsing and buying simple?",
    approach: "We built a Next.js storefront on Vercel with Supabase powering the product catalogue and images. Shoppers browse by category or search, save favourites to a wishlist, and buy through Quick Add, the cart or Buy Now. Product pages carry structured data, and customers can track their orders.",
    features: ["Category Browsing & Search", "Wishlist", "Cart, Quick Add & Buy Now", "Order Tracking", "Product Structured Data"],
    technology: ["Next.js", "Supabase", "Tailwind CSS", "Vercel"],
    hasScreenshots: false
  },
  {
    title: "DukaanX",
    slug: "dukaanx",
    category: "Android Application / Retail & Store Management",
    shortDescription: "Our own Android app for shop owners. It brings billing, stock, purchases, customer credit, expenses and reports into one place, and works offline.",
    url: "#",
    liveUrl: "https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx",
    onGooglePlay: true,
    image: "/projects/dukaanx-showcase.webp",
    imageAlt: "Illustrated mock-up of the DukaanX store management app on two Android phones, beside a clay shop and a bill printer",
    technology: ["Flutter", "Dart", "SQLite", "Drift", "Kotlin", "ML Kit"],
    hasScreenshots: false,
    sections: [
      {
        title: "Project Overview",
        lead: "DukaanX is a store management app for Android, designed, built and published by DEADCODE LABS. It gives a shop owner one place to make bills, watch stock, record purchases and expenses, and keep track of who owes what.",
        text: "The app is our own product rather than a client commission, so we handled every stage: the interface, the engineering, the testing and the release on Google Play.",
      },
      {
        title: "The Problem",
        text: "A small shop runs on many small records. Sales, stock, supplier dues and customer credit, known in India as udhaar, are often kept in separate notebooks or in someone's memory. When those records don't connect, simple questions become hard to answer: what is running out, who still has to pay, what is owed to a supplier, and whether the week made money. Business software can answer them, but it often expects an account, a steady connection and time to learn.",
      },
      {
        title: "Our Solution",
        text: "We connected those records, so one action updates everything it affects. Saving a bill reduces the stock. Selling on credit adds to the customer's balance. Recording a purchase adds the stock and updates what the shop owes its supplier. There is no login, and billing, stock and accounts all work without an internet connection because the shop's data is stored on the phone.",
      },
      {
        title: "Key Features",
        points: [
          { title: "Billing and payments", text: "Scan a barcode, search for an item or add a custom one, apply a discount, and record the sale as cash, UPI or udhaar. DukaanX records how a customer paid; it does not process the payment." },
          { title: "Inventory management", text: "Prices, barcodes and stock levels for packaged goods, and for loose goods sold by weight or volume." },
          { title: "Purchases and suppliers", text: "Record stock as it arrives and see the balance owed to each supplier." },
          { title: "Customer ledger", text: "Each customer's credit, payments and current balance in one history." },
          { title: "Expense tracking", text: "Rent, salaries, electricity, transport and other running costs, by category." },
          { title: "Business reports", text: "Sales, expenses and an estimated net profit, always labelled as an estimate." },
          { title: "PDF documents", text: "Invoices, payment receipts and customer statements, ready to save or share." },
          { title: "Low-stock alerts", text: "An optional notification when an item falls to the level the owner has set." },
          { title: "Backup and restore", text: "The owner can save the shop's records to a file and restore them later." },
        ],
      },
      {
        title: "How DukaanX Works",
        numbered: true,
        points: [
          { title: "Set up the shop", text: "Enter the shop's name and choose English or Hindi. No account is needed." },
          { title: "Add the items", text: "Save each item with its price and opening stock, plus a barcode and low-stock level if they are useful." },
          { title: "Make a bill", text: "Scan, search or type an item, check the total and choose how the customer paid." },
          { title: "Let the records follow", text: "Stock and customer balances update as the bill is saved. A mistaken bill can be voided, which returns its stock and reverses its credit." },
          { title: "Record what comes in and goes out", text: "Add supplier purchases, supplier payments and shop expenses as they happen." },
          { title: "Review the business", text: "Open Reports to see sales, expenses and estimated profit for a chosen period." },
        ],
      },
      {
        title: "Target Users",
        text: "DukaanX is for owners of small retail shops who handle billing, stock and customer credit themselves, often between customers and on the phone they already carry. Loose-item billing and udhaar make it a natural fit for grocery and general stores in India.",
      },
      {
        title: "Product Experience and UI/UX",
        text: "The counter is a busy place, so the app opens on billing, and five tabs hold the daily work: Bill, Items, Bills, Udhaar and Reports. Every screen, bill and PDF is available in English and Hindi, and amounts use Indian number grouping. An unfinished bill is kept if the app closes. Light and dark themes share one set of raised, rounded surfaces, and controls are labelled for screen readers.",
      },
      {
        title: "Technology Stack",
        points: [
          { title: "Flutter and Dart", text: "The interface and the business logic." },
          { title: "SQLite with Drift", text: "The shop's records, stored on the phone with typed queries and tested upgrades." },
          { title: "Kotlin", text: "PDF drawing, notifications and other work that belongs to Android itself." },
          { title: "ML Kit barcode scanning", text: "Reads product barcodes with the phone's camera." },
        ],
      },
      {
        title: "Development Approach",
        text: "We began with an offline core of billing, stock, udhaar, reports and backup. Suppliers, purchases, PDF documents, Hindi, low-stock alerts and expenses followed in stages. Each new version of the database only adds to the last, so existing shops keep their records. Automated tests cover money calculations, stock, credit, backups and database upgrades, and the app was also checked on a real Android phone.",
      },
      {
        title: "Challenges and Implementation",
        points: [
          { title: "Money that adds up", text: "Decimal arithmetic can lose fractions of a rupee. DukaanX stores every amount as whole paise and every quantity in thousandths, so totals stay exact." },
          { title: "One bill, saved once", text: "A double tap at a busy counter must not record a sale twice. Each checkout has its own key, so a repeated save cannot create a second bill." },
          { title: "Hindi in PDF documents", text: "Hindi letters join and change shape, which many PDF tools draw incorrectly. We use Android's own text engine to lay out these documents." },
          { title: "Safe restores", text: "Restoring a backup replaces the shop's records, so the app checks the file and keeps a safety copy of the current data first." },
        ],
      },
      {
        title: "Final Outcome",
        text: "DukaanX was released on Google Play in December 2026 for phones running Android 7.0 or later. Version 1.1.0 followed the same month with a new visual design and redesigned invoices. It shows how we take a product from first build to public release.",
      },
    ],
  },
  {
    title: "Ashirwad Hampers",
    slug: "ashirwad-hampers",
    category: "E-Commerce / B2B",
    shortDescription: "A bespoke corporate gifting platform handling complex bulk orders and customization.",
    url: "#",
    liveUrl: "https://www.ashirwadhampers.store/#home",
    image: "/projects/ashirwad-hampers-showcase.webp",
    imageAlt: "Mock-up of the Ashirwad Hampers gifting store on a laptop, a tablet and a phone",
    challenge: "Handling complex B2B ordering logic involving custom gift configurations, multi-address shipping, and bulk volume pricing.",
    approach: "Developed a custom B2B portal integrated directly with their inventory and fulfillment systems.",
    features: ["Bulk Ordering", "Custom Box Configuration", "B2B Pricing Logic"],
    technology: ["Next.js", "Supabase", "Stripe"],
    hasScreenshots: false
  }
];
