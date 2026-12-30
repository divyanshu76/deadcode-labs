-- ============================================================
-- DEADCODE LABS: THE WORKROOM (studio concierge)
--
-- Adds two tables of business information and one usage counter.
-- Only adds: nothing existing is altered or deleted, and running it
-- twice changes nothing, including any edits you have made since.
--
-- Run in the Supabase SQL Editor. See docs/WORKROOM.md.
-- ============================================================

begin;

-- ── What the concierge may say ───────────────────────────────

create table if not exists public.studio_knowledge (
  id          bigint generated always as identity primary key,
  category    text        not null check (category in ('company', 'service', 'delivery', 'payment', 'policy', 'project', 'faq')),
  title       text        not null check (char_length(title) between 1 and 200),
  body        text        not null check (char_length(body) between 1 and 4000),
  sort_order  integer     not null default 1000,
  published   boolean     not null default false,
  updated_at  timestamptz not null default now(),
  unique (category, title)
);

create table if not exists public.studio_pricing (
  id              bigint generated always as identity primary key,
  market          text          not null check (market in ('india', 'international')),
  currency        text          not null check (currency ~ '^[A-Z]{3}$'),
  plan            text          not null check (char_length(plan) between 1 and 200),
  price           text          check (char_length(price) between 1 and 200),
  details         text          not null check (char_length(details) between 1 and 4000),
  sort_order      integer       not null default 1000,
  published       boolean       not null default false,
  updated_at      timestamptz   not null default now(),
  unique (market, plan)
);

comment on table  public.studio_knowledge              is 'Business information THE WORKROOM may repeat to anyone. Never put private notes here.';
comment on column public.studio_knowledge.published    is 'Only rows set to true reach visitors.';
comment on table  public.studio_pricing                is 'Approved prices per market. INR and USD are separate lists and are never converted.';
comment on column public.studio_pricing.price          is 'Worded as visitors should hear it, such as Starting from ₹15,000. Empty means no approved price: a custom quotation is needed.';

create index if not exists studio_knowledge_published_idx on public.studio_knowledge (category, sort_order) where published;
create index if not exists studio_pricing_published_idx   on public.studio_pricing (market, sort_order) where published;

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create or replace trigger studio_knowledge_touch before update on public.studio_knowledge
  for each row execute function public.touch_updated_at();
create or replace trigger studio_pricing_touch before update on public.studio_pricing
  for each row execute function public.touch_updated_at();

-- ── Usage counter ────────────────────────────────────────────
-- Counts only. The visitor key is a hash that changes daily; no address,
-- message or conversation is stored, and rows are removed after two days.

create table if not exists public.chat_usage (
  bucket        text        not null,
  window_start  timestamptz not null,
  turns         integer     not null default 1,
  primary key (bucket, window_start)
);

comment on table public.chat_usage is 'Question counts for THE WORKROOM limits. No personal data.';

create or replace function public.claim_chat_turn(p_visitor text, p_visitor_limit integer, p_daily_limit integer) returns text
language plpgsql set search_path = '' as $$
declare
  used integer;
begin
  delete from public.chat_usage where window_start < now() - interval '2 days';

  insert into public.chat_usage as u (bucket, window_start) values ('visitor:' || p_visitor, date_trunc('hour', now()))
  on conflict (bucket, window_start) do update set turns = u.turns + 1
  returning turns into used;
  if used > p_visitor_limit then return 'visitor_limit'; end if;

  insert into public.chat_usage as u (bucket, window_start) values ('all', date_trunc('day', now()))
  on conflict (bucket, window_start) do update set turns = u.turns + 1
  returning turns into used;
  if used > p_daily_limit then return 'daily_limit'; end if;

  return 'ok';
end $$;

-- ── Access ───────────────────────────────────────────────────
-- Row Level Security with no policies: visitors' browsers can read and write
-- nothing. Only the website's server, using the service role, has access.

alter table public.studio_knowledge enable row level security;
alter table public.studio_pricing   enable row level security;
alter table public.chat_usage       enable row level security;

revoke all on public.studio_knowledge, public.studio_pricing, public.chat_usage from anon, authenticated;
grant select on public.studio_knowledge, public.studio_pricing to service_role;
grant select, insert, update, delete on public.chat_usage to service_role;

revoke all on function public.claim_chat_turn(text, integer, integer) from public, anon, authenticated;
grant execute on function public.claim_chat_turn(text, integer, integer) to service_role;

-- ── Starting content: approved business information ───────────
-- Generated by `npm run knowledge:sql`. Skipped once a table has any rows.

insert into public.studio_knowledge (category, title, body, sort_order, published)
select v.category, v.title, v.body, v.sort_order, true
from (values
  ('company', 'About DEADCODE LABS', 'An online digital product studio based in Mirzapur, Uttar Pradesh, India, founded by Divyanshu Verma. It designs and builds websites, web applications, e-commerce, SaaS, AI features and workflow automation. The studio is remote: there is no customer-facing office.', 10),
  ('company', 'Team', 'Divyanshu Verma is the Founder and Full Stack Developer. Alok Verma is the Founding Client Success Lead.', 20),
  ('company', 'Contact', 'Email contact@deadcode.space. General line and WhatsApp: +91 9151741310 (https://wa.me/919151741310). Custom quotations, on WhatsApp only: +91 9453824472 (https://wa.me/919453824472). Project brief form: /start-a-project. Contact page: /contact.', 30),
  ('company', 'Registration', 'Registered MSME in India. Udyam Registration UDYAM-UP-57-0055432.', 40),
  ('service', 'Web Experiences', 'High-performance brand flagship websites and interactive digital experiences. Typical tools: Next.js, Framer Motion, Tailwind.', 50),
  ('service', 'E-Commerce Systems', 'Online stores, including headless Shopify, optimised for checkout speed. Typical tools: Shopify, headless storefronts, Stripe.', 60),
  ('service', 'Web Applications', 'Dashboards, client portals with sign-in, and internal business software. Typical tools: React, Supabase, Node.js.', 70),
  ('service', 'AI Product Design', 'Custom assistants, LLM agents that use a business''s own context, and automated data pipelines.', 80),
  ('service', 'Workflow Automation', 'End-to-end automation connecting CRMs, databases and operational APIs. Typical tools: n8n, webhooks, Zapier.', 90),
  ('service', 'SaaS & Systems', 'MVP architecture from UX design through to production cloud infrastructure. Typical tools: TypeScript, PostgreSQL, AWS.', 100),
  ('delivery', 'How a project runs', 'Six stages: Brief (goals, audience, commercial requirements), Strategy (technical structure, UX direction, milestones), Design, Build, Refine (performance, responsive and cross-browser checks) and Launch (production deployment).', 110),
  ('delivery', 'Timelines', 'No standard delivery times are published. The schedule depends on the scope and is confirmed in the written proposal.', 120),
  ('delivery', 'What affects a timeline', 'Change requests outside the agreed scope need a separate agreement and may add cost and time. Late feedback, approvals or assets from the client can extend the schedule.', 130),
  ('payment', 'Payment structure', 'Work is billed in milestones. The percentages and dates are set in the project''s own agreement, not published. Applicable taxes are added as required by law.', 140),
  ('payment', 'Not confirmed yet', 'These are not published and need the studio''s confirmation for each project: advance payment percentage, payment milestones, accepted payment methods, GST and other taxes, delivery timelines, number of revisions, maintenance and support charges, domain and hosting charges, third-party service charges, and payment methods and currencies for international projects.', 150),
  ('payment', 'Refund and cancellation policy', 'DEADCODE LABS follows a strict no-refund policy. All payments are non-refundable, including advance payments and payments made during or after project development. No refund is given for: Project cancellations; A change of mind; Dissatisfaction after the agreed scope has been approved; Work that has already started; Partially completed projects; Completed projects; Advance payments; Milestone payments; Any other ordinary cancellation or refund request. Please review the project scope and agreed terms carefully before making a payment. This policy remains subject to applicable legal requirements. Full policy: /refund-policy', 160),
  ('policy', 'Ownership', 'After full and final payment the client receives the agreed rights to the final deliverables. The studio keeps its pre-existing tools and reusable components, and may show finished work in its portfolio unless an NDA restricts it.', 170),
  ('policy', 'Maintenance and support', 'Post-launch support and ongoing maintenance are not included by default. They are available when written into the project agreement or as a separate maintenance contract. Charges need confirmation.', 180),
  ('policy', 'Quotes are not contracts', 'Prices on the website are starting prices and indicative ranges. A written proposal or signed agreement governs every project.', 190),
  ('project', 'LUXE', 'A real-estate web experience built around property discovery, featured residences, global destinations and an enquiry flow. Live: https://luxe-real-estate-blond.vercel.app/ Case study: /work/luxe-real-estate', 200),
  ('project', 'CozyCraft', 'An online store for a small-batch handmade gifts brand in India, with category browsing, search, wishlist, cart and order tracking. Live: https://www.cozycrafts.shop/ Case study: /work/cozycraft', 210),
  ('project', 'DukaanX', 'The studio''s own Android app for shop owners, with billing, stock, purchases, customer credit, expenses and reports. It works offline. Live: https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx Case study: /work/dukaanx', 220),
  ('project', 'Ashirwad Hampers', 'A gifting store for handmade hampers, wedding boxes and resin art, with a cart and WhatsApp contact. Live: https://www.ashirwadhampers.store/ Case study: /work/ashirwad-hampers', 230),
  ('faq', 'What services do you offer?', 'We design and build websites, e-commerce stores, web applications, SaaS products, AI assistants and workflow automation. If you tell us what you''re trying to achieve, we can point you to the right fit. You can also see everything on our [services page](/services).', 240),
  ('faq', 'How much does a website cost?', 'For projects in India:

- **Starter Website**: from ₹15,000
- **Professional Business Website**: from ₹30,000–₹35,000
- **Advanced Website / Web Application**: typically ₹50,000–₹80,000
- **Enterprise / Custom Software**: from ₹1,00,000+

These are starting prices and indicative ranges, not fixed quotations. The final figure depends on the number of pages, design complexity, features, backend, integrations, authentication, content and maintenance you need.', 250),
  ('faq', 'What is the minimum website price in India?', 'Our starting price is **₹15,000**, for a simple website, landing page or basic business website in India. These are starting prices and indicative ranges, not fixed quotations. The final figure depends on the number of pages, design complexity, features, backend, integrations, authentication, content and maintenance you need.', 260),
  ('faq', 'How much does a business website cost?', 'In India, a professional multi-page business website with custom design starts from **₹30,000–₹35,000**. A basic one can start from ₹15,000. These are starting prices and indicative ranges, not fixed quotations. The final figure depends on the number of pages, design complexity, features, backend, integrations, authentication, content and maintenance you need.', 270),
  ('faq', 'How much does a custom SaaS application cost?', 'In India, web applications with dashboards, databases and sign-in are typically ₹50,000–₹80,000, and complex SaaS products start from **₹1,00,000+**. Every SaaS product is different, so message our studio for a quotation based on your requirements.

[Get a quotation on WhatsApp](https://wa.me/919453824472)', 280),
  ('faq', 'Do you provide AI automation?', 'Yes. We build custom assistants, AI agents that work with your business''s own context, and workflow automation that connects your CRM, databases and APIs. This work is quoted individually.

[Get a quotation on WhatsApp](https://wa.me/919453824472)', 290),
  ('faq', 'Do you accept international clients?', 'Yes. We''re an online studio in India and work remotely with clients worldwide. For projects outside India, our starting prices are:

- **Starter Website**: from $199
- **Business Website**: from $699
- **Premium Website**: from $999

These are not fixed quotations. For an accurate one, message our studio on WhatsApp.

[Get a quotation on WhatsApp](https://wa.me/919453824472)', 300),
  ('faq', 'What is your refund policy?', 'DEADCODE LABS follows a strict no-refund policy. All payments are non-refundable, including advance payments and payments made during or after project development. Please review the project scope and agreed terms carefully before making a payment. This policy remains subject to applicable legal requirements.

[Read the full policy](/refund-policy)', 310),
  ('faq', 'Can I cancel my project?', 'Please contact us if you need to stop a project. Payments already made are non-refundable, including when a project is cancelled, already started or only partly finished. This policy remains subject to applicable legal requirements. Your written agreement covers the other terms.

[Read the full policy](/refund-policy)', 320),
  ('faq', 'How do I request a custom quotation?', 'Every project is different. For an accurate quotation based on your requirements, please message our studio on WhatsApp. We''ll help you understand the suitable solution and estimated project cost.

[Get a quotation on WhatsApp](https://wa.me/919453824472)', 330),
  ('faq', 'How do I contact DeadCode Labs?', '- **Quotations**: WhatsApp +91 9453824472
- **General questions**: [WhatsApp +91 9151741310](https://wa.me/919151741310)
- **Email**: contact@deadcode.space
- **Project brief**: [send it here](/start-a-project)

[Get a quotation on WhatsApp](https://wa.me/919453824472)', 340),
  ('faq', 'How long does development take?', 'It depends on the scope: the number of pages, the features and the integrations. We confirm the schedule in your written proposal. [Send us your brief](/start-a-project) and we can look at it properly.', 350),
  ('faq', 'What are your payment terms?', 'The advance, milestones, payment methods and taxes need to be confirmed for your project, and your written proposal sets them out. All payments are non-refundable, subject to applicable law.

[Get a quotation on WhatsApp](https://wa.me/919453824472)', 360),
  ('faq', 'Do you provide maintenance?', 'Yes, by agreement. Ongoing maintenance isn''t included by default after launch, but it can be written into your project agreement or set up as a separate contract. The charges are confirmed for each project.', 370),
  ('faq', 'How can I start a project?', '[Send us your project brief](/start-a-project): it covers the project type, details, budget and contact information. You can also email contact@deadcode.space.', 380),
  ('faq', 'What is DukaanX?', 'DukaanX is our own Android app for running a shop. It keeps billing, stock, purchases, customer udhaar, expenses and reports together on your phone. It works offline, in English and Hindi.

You can also [read the case study](/work/dukaanx).

[Download DukaanX on Google Play](https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx)', 390),
  ('faq', 'What problem does DukaanX solve?', 'Small shops often keep bills, stock and udhaar in separate notebooks, so it''s hard to know what sold, what is running out and who still owes money. DukaanX keeps those records together: saving a bill also updates the stock, and the customer''s balance if it was on credit. It works without internet and needs no account.', 400),
  ('faq', 'Who is DukaanX for?', 'DukaanX is for owners of small retail shops who look after billing, stock and customer credit themselves. It handles loose items by weight or volume as well as packed ones, so it suits grocery and general stores.', 410),
  ('faq', 'What are the main features of DukaanX?', 'With DukaanX you can:

- **Bill**: make bills and PDF invoices
- **Payments**: record cash, UPI or udhaar
- **Stock**: track items, scan barcodes and get optional low-stock alerts
- **Udhaar**: keep a ledger for each customer
- **Purchases**: record suppliers and what you owe them
- **Expenses and reports**: see sales and estimated profit
- **Backup**: save your records to a file and restore them

It works offline, in English and Hindi.

[Download DukaanX on Google Play](https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx)', 420),
  ('faq', 'How can I manage my shop with DukaanX?', 'Enter your shop''s name in DukaanX, choose English or Hindi, and add your items with their prices and stock. Then make a bill for each sale: stock and customer balances update as you save it. Record purchases and expenses as they happen, and open Reports to see how the shop is doing.

[Download DukaanX on Google Play](https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx)', 430),
  ('faq', 'Can I create bills in DukaanX?', 'Yes. In DukaanX you scan, search or type each item, add a discount if you want, and record whether the customer paid by cash, UPI or udhaar. You can share the bill as a PDF invoice. If a bill was a mistake, you can void it, which returns the stock and reverses any udhaar.', 440),
  ('faq', 'Does DukaanX support barcode scanning?', 'Yes. DukaanX scans product barcodes with your phone''s camera, so you can add items to a bill quickly. You can also save a barcode with each item in your stock list.', 450),
  ('faq', 'Can I manage udhaar in DukaanX?', 'Yes. DukaanX keeps a ledger for each customer, showing the udhaar given, the payments received and the balance still due. You can share a PDF receipt or statement, or send the customer a text reminder.', 460),
  ('faq', 'Can I manage inventory in DukaanX?', 'Yes. In DukaanX you save each item with its price and stock, and add a barcode if you like. Stock goes down when you save a bill and up when you record a purchase. It handles pieces and loose goods in grams, kilograms, millilitres or litres, and can alert you when an item runs low.', 470),
  ('faq', 'Can I record purchases and suppliers in DukaanX?', 'Yes. DukaanX records what you buy from each supplier, what you have paid and what you still owe. Saving a purchase adds the items to your stock, and you can create a PDF purchase record or supplier statement.', 480),
  ('faq', 'Can I track expenses and profit in DukaanX?', 'Yes. You can record shop expenses such as rent, salaries, electricity and transport in DukaanX. Its reports show sales, bills, udhaar, expenses and profit for today, the last 7 days or the last 30 days. The profit is an estimate, and it''s more accurate when your items have cost prices.', 490),
  ('faq', 'Does DukaanX process UPI payments?', 'No. DukaanX only records how a customer paid: cash, UPI or udhaar. It doesn''t process UPI payments, transfer money or connect to your bank. Take the payment in your usual way, then record it with the bill.', 500),
  ('faq', 'Does DukaanX work offline?', 'Yes. DukaanX works fully offline: your shop''s records are stored on your phone, so you can bill, check stock and see udhaar without internet.', 510),
  ('faq', 'Can I back up my DukaanX data?', 'Yes. Your DukaanX records stay on your phone, with no account and no automatic cloud backup. You can save a backup file somewhere safe, such as Google Drive, and restore it later. Do this regularly, because uninstalling the app deletes its data. Restoring a backup replaces the records already in the app.', 520),
  ('faq', 'Can I create PDF documents in DukaanX?', 'Yes. DukaanX makes PDF invoices, payment receipts, customer statements, purchase records and supplier statements. You can save them or share them through other apps, such as WhatsApp or email.', 530),
  ('faq', 'Is DukaanX available in Hindi?', 'Yes. DukaanX is available in English and Hindi, including its bills and PDF documents.', 540),
  ('faq', 'How can I download DukaanX?', 'DukaanX is available on Google Play for phones with Android 7.0 or later. We haven''t published an iPhone or computer version.

[Download DukaanX on Google Play](https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx)', 550),
  ('faq', 'Is DukaanX free?', 'Google Play currently lists DukaanX as free to install, with no in-app purchases. We haven''t published any subscription or paid plan. For anything about future pricing, please ask the studio to confirm.

[Download DukaanX on Google Play](https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx)', 560),
  ('faq', 'Who developed DukaanX?', 'DukaanX was designed and developed by us, DEADCODE LABS. It''s our own product, and it''s published on Google Play under DeadCode Labs. You can [read the case study](/work/dukaanx).', 570)
) as v (category, title, body, sort_order)
where not exists (select 1 from public.studio_knowledge);

insert into public.studio_pricing (market, currency, plan, price, details, sort_order, published)
select v.market, v.currency, v.plan, v.price, v.details, v.sort_order, true
from (values
  ('india', 'INR', 'Starter Website', 'Starting from ₹15,000', 'Simple websites, landing pages and basic business websites. Suited to: Simple business websites, Landing pages, Personal websites, Small service businesses, Basic informational websites.', 10),
  ('india', 'INR', 'Professional Business Website', 'Starting from ₹30,000–₹35,000', 'Multi-page business websites with custom design and business functionality. Suited to: Professional business websites, Multiple pages, Business enquiry forms, Custom UI/UX, Advanced content sections, Business integrations.', 20),
  ('india', 'INR', 'Advanced Website / Web Application', 'Indicative range ₹50,000–₹80,000', 'Advanced functionality, dashboards, databases and custom application development. Suited to: Complex web applications, Advanced functionality, Custom dashboards, Database integrations, Authentication, Frontend and backend development.', 30),
  ('india', 'INR', 'Enterprise / Custom Software', 'Starting from ₹1,00,000+', 'Complex SaaS products, custom platforms, advanced AI integrations and enterprise solutions. Suited to: Large custom platforms, Complex SaaS applications, Advanced business systems, Complex and AI integrations, Custom software architecture.', 40),
  ('international', 'USD', 'Starter Website', 'Starting from $199', 'A starting price for projects outside India, not a fixed quotation.', 50),
  ('international', 'USD', 'Business Website', 'Starting from $699', 'A starting price for projects outside India, not a fixed quotation.', 60),
  ('international', 'USD', 'Premium Website', 'Starting from $999', 'A starting price for projects outside India, not a fixed quotation.', 70)
) as v (market, currency, plan, price, details, sort_order)
where not exists (select 1 from public.studio_pricing);

commit;
