// Works website content (Refs DecodedOps/delivery#872). One file feeds every /works page and the design artboards.
// Rules: no emojis, no em dashes, British English, no day rate, packaged from-prices only, no set-up figures,
// every figure sourced (see FIGURES). Prices are the 9 Dec rulings in the December sales pack and the 18 Dec price book
// (delivery#836). They move to the canon price file when decoded-ops-hub#500 lands.

export type Shot = { src: string; alt: string; caption: string };
export type Cta = { label: string; href: string; kind?: 'primary' | 'outline' };
export type Item = { title: string; body: string; href?: string; tag?: string };
export type FactRow = { label: string; works: string; them: string; source?: string };

export type Block =
  | { t: 'hero'; eyebrow: string; h1: string; lede: string; points?: string[]; ctas: Cta[]; shot?: string; note?: string }
  | { t: 'cards'; eyebrow?: string; h2: string; intro?: string; items: Item[]; cols?: 2 | 3 | 4; tone?: 'off' | 'white' | 'tint' | 'navy' }
  | { t: 'split'; eyebrow?: string; h2: string; body: string[]; bullets?: string[]; shot?: string; flip?: boolean; tone?: 'off' | 'white' | 'tint' | 'navy' }
  | { t: 'steps'; eyebrow?: string; h2: string; intro?: string; items: Item[] }
  | { t: 'stats'; eyebrow?: string; h2: string; intro?: string; items: { figure: string; label: string; source: string }[] }
  | { t: 'prices'; eyebrow?: string; h2: string; intro?: string }
  | { t: 'facts'; eyebrow?: string; h2: string; intro?: string; themLabel: string; rows: FactRow[] }
  | { t: 'quote'; text: string; by: string }
  | { t: 'faq'; h2: string; items: { q: string; a: string }[] }
  | { t: 'sources'; items: { label: string; url: string; read: string }[] }
  | { t: 'links'; h2: string; items: Item[] }
  | { t: 'cta'; h2: string; body: string; ctas: Cta[] };

export type WorksPage = {
  path: string;
  kind: 'home' | 'hub' | 'feature' | 'pricing' | 'sector' | 'compare' | 'customer' | 'walkthrough';
  title: string;
  description: string;
  crumbs: { name: string; href: string }[];
  blocks: Block[];
};

// ---------------------------------------------------------------- figures and their sources
export const FIGURES = {
  editions: [
    { name: 'Core', from: '£995', who: 'The minimum. Orders, stock, purchasing, catalogue and CRM on one system.', fit: 'A business moving off spreadsheets and a patchwork of tools onto one system.' },
    { name: 'Connected', from: '£1,395', who: 'Core plus the full decoration workflow, your web shop and your channels connected.', fit: 'A decorator or workwear supplier with a web shop and several suppliers.', recommended: true },
    { name: 'Scaled', from: '£2,445', who: 'Everything in Connected, with production, several warehouses and marketplace automation.', fit: 'A larger operation running production, several channels and more than one site.' },
  ],
  priceSource: 'December 2026 sales pack and the 18 Dec 2026 price book (delivery#836). Monthly, ex VAT.',
  hanicks: [
    { figure: '317,812', label: 'products brought in from supplier feeds', source: 'Live Hanicks catalogue, case study 01 on this site' },
    { figure: '154,518', label: 'matched to a supplier automatically', source: 'Live Hanicks catalogue, case study 01 on this site' },
    { figure: '40', label: 'active suppliers feeding in (89 on file)', source: 'Live Hanicks catalogue, case study 01 on this site' },
  ],
  branded: [
    { figure: '17', label: 'supplier feeds automated', source: 'Case study 02 on this site' },
    { figure: '952', label: 'products live on their website', source: 'Case study 02 on this site' },
    { figure: '100%', label: 'of stock held against a bin', source: 'Case study 02 on this site' },
  ],
};

// ---------------------------------------------------------------- shots (the product's own screens, demo data)
export const SHOTS: Record<string, Shot> = {
  dashboard: { src: '/images/site/screens/works/do-art-1019a-works-dashboard.webp', alt: 'Decoded Works Today screen, sample data', caption: 'Today: what needs a decision now. Sample data.' },
  garments: { src: '/images/site/screens/works/do-art-1019b-works-garments.webp', alt: 'Decoded Works garments catalogue, sample data', caption: 'Garments: one catalogue, every variant. Sample data.' },
  pick: { src: '/images/site/screens/works/do-art-1019c-works-pick-queue.webp', alt: 'Decoded Works pick queue, sample data', caption: 'Pick queue: starts the moment an order is ready. Sample data.' },
  goodsin: { src: '/images/site/screens/works/do-art-1019d-works-goods-in.webp', alt: 'Decoded Works goods in screen, sample data', caption: 'Goods in: scan the delivery, allocate the bin. Sample data.' },
  order: { src: '/images/site/screens/works/do-art-1019e-works-works-order.webp', alt: 'Decoded Works order job card, sample data', caption: 'A works order with its job card. Sample data.' },
  sync: { src: '/images/site/screens/works/do-art-1019g-works-woocommerce-sync.webp', alt: 'Decoded Works WooCommerce product sync, sample data', caption: 'Product sync to a web shop. Sample data.' },
  production: { src: '/images/site/screens/works/do-art-1019h-works-production.webp', alt: 'Decoded Works production board, sample data', caption: 'Production board: one route, three views. Sample data.' },
  readiness: { src: '/images/site/screens/works/do-art-1019i-works-order-readiness.webp', alt: 'Decoded Works order readiness view, sample data', caption: 'Order readiness: least slack first. Sample data.' },
  stock: { src: '/images/site/screens/works/do-art-1019j-works-stock-policies.webp', alt: 'Decoded Works stock policies, sample data', caption: 'Stock policies: minimum and maximum by bin. Sample data.' },
  tote: { src: '/images/site/screens/works/do-art-1019k-works-tote-scan.webp', alt: 'Decoded Works tote scan, sample data', caption: 'Tote scan at a production station. Sample data.' },
  suppliers: { src: '/images/site/screens/works/do-art-1019l-works-supplier-coverage.webp', alt: 'Decoded Works supplier coverage, sample data', caption: 'Supplier coverage across the catalogue. Sample data.' },
  proofjob: { src: '/images/site/screens/proof/do-art-1026a-proof-job-detail.webp', alt: 'Decoded Proof job detail, sample data', caption: 'A job with its artwork and versions. Sample data.' },
  proofcustomer: { src: '/images/site/screens/proof/do-art-1026c-proof-customer-proof.webp', alt: 'Decoded Proof customer proof page, sample data', caption: 'What your customer sees and approves. Sample data.' },
  proofcolour: { src: '/images/site/screens/proof/do-art-1026b-proof-colourways.webp', alt: 'Decoded Proof colourways, sample data', caption: 'Colourways on one design. Sample data.' },
  storefront: { src: '/images/site/screens/commerce/do-art-1027a-commerce-storefront.webp', alt: 'Decoded Commerce storefront, sample data', caption: 'The web shop, reading from the same catalogue. Sample data.' },
  basket: { src: '/images/site/screens/commerce/do-art-1027c-commerce-basket-approval.webp', alt: 'Decoded Commerce basket approval, sample data', caption: 'Trade basket approval. Sample data.' },
};

const WALK: Cta = { label: 'Book a walkthrough', href: '/works/walkthrough' };
const PRICES: Cta = { label: 'See editions and prices', href: '/works/pricing', kind: 'outline' };

// Craig's own words, from the voice corpus (recorded in the design brief)
const Q_STOCK = { text: 'If you can get the transparency on the stock, the rest of it becomes such a simple process.', by: 'Craig Blackman' };
const Q_PO = { text: 'Once the purchase order is raised, it is easy to push that through to them via the API. The guys out there never need to touch it.', by: 'Craig Blackman' };
const Q_OPTIONS = { text: 'I will give you options. It is not going to be: this is your only choice.', by: 'Craig Blackman' };

const START: Block = {
  t: 'steps', eyebrow: 'How a start works', h2: 'Every Works customer starts the same way.',
  intro: 'Nobody gets a login and a manual. I set it up with you, and I stay on it after go-live.',
  items: [
    { title: 'Walkthrough', body: 'Thirty minutes on a call. I show you Works running with sample data and ask how you run things now.' },
    { title: 'Clarity Audit', body: 'A day on site, then a written plan. It scopes the work: what moves across, what connects, what changes.' },
    { title: 'Implementation', body: 'I move your data across, connect your shop and suppliers, and set it up around the way you work. Priced from what the audit finds.' },
    { title: 'Running it', body: 'The monthly covers hosting, updates and help desk support. I stay on the end of the phone.' },
  ],
};

const CLOSER = (h2 = 'See it running before you decide anything.'): Block => ({
  t: 'cta', h2, body: 'A walkthrough is thirty minutes. No pitch. If Works is not right for you, that is what you will hear.', ctas: [WALK, PRICES],
});

// ---------------------------------------------------------------- pages
export const WORKS_PAGES: WorksPage[] = [
  // ============ HOME
  {
    path: '/works', kind: 'home',
    title: 'Decoded Works: ERP for decorators, workwear and product businesses | Decoded Ops',
    description: 'Decoded Works runs orders, production, stock, purchasing, your web shop and your accounts on one system, built for decorated goods. Book a walkthrough.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }],
    blocks: [
      { t: 'hero', eyebrow: 'Decoded Works', h1: 'One system for the whole of a decorated goods business.',
        lede: 'Orders, artwork, production, stock, purchasing, your web shop and your accounts, on one catalogue. Built for decorators, workwear suppliers and product businesses, and set up around how you work.',
        points: ['Live at Hanicks, with 317,812 products across 40 active suppliers', 'Set up and run with you, never self-service'],
        ctas: [WALK, PRICES], shot: 'dashboard', note: 'The Today screen, running with sample data.' },
      { t: 'cards', eyebrow: 'What it runs', h2: 'Six jobs, one catalogue underneath.', intro: 'Each job opens on its own screens. They all read the same products, customers and stock, so nothing gets keyed in twice.', cols: 3,
        items: [
          { title: 'Orders and production', body: 'Quotes, orders from every channel, works orders and job cards, with decoration steps that know the method.', href: '/works/features/orders-and-production' },
          { title: 'Artwork and proofs', body: 'Logos, versions and customer approvals held against the job, not in someone\u2019s inbox.', href: '/works/features/artwork-and-proofs' },
          { title: 'Stock and purchasing', body: 'Stock by bin, minimum and maximum policies, purchase orders to your suppliers, goods in by scan.', href: '/works/features/stock-and-purchasing' },
          { title: 'Marketplaces and web shop', body: 'Supplier feeds in, one clean catalogue, and every channel reading from it.', href: '/works/features/marketplaces-and-web-shop' },
          { title: 'Accounts connectors', body: 'Xero, QuickBooks and Zoho connectors, so invoices and payments reach your books without re-keying.', href: '/works/features/accounts-connectors' },
          { title: 'Tills', body: 'Sell over the counter and at events from the same stock as everything else.', href: '/works/features/tills' },
        ] },
      { t: 'split', eyebrow: 'Why it exists', h2: 'I built it because nothing on the market did the job.',
        body: ['Every Clarity Audit I ran ended in a written brief, and for years the same brief asked for an ERP built for decorated goods: supplier feeds, decoration data, blank to finished mapping, artwork held against the job. Nothing covered it, so I built it.', 'It has grown into the full system. It runs a live catalogue of 317,812 products at Hanicks today.'],
        bullets: ['Built once for everyone, so every fix reaches every customer', 'Differences between businesses are settings, not separate code', 'Implementation is part of every sale'], shot: 'production', tone: 'white' },
      { t: 'quote', ...Q_STOCK },
      { t: 'prices', eyebrow: 'Editions', h2: 'Three editions, one price each to start from.', intro: 'Monthly, ex VAT. Hosting, updates and help desk support are in the price. Implementation is scoped at the Clarity Audit.' },
      { t: 'cards', eyebrow: 'Your sector', h2: 'Set up for how your trade works.', cols: 3, tone: 'tint',
        items: [
          { title: 'Decoration', body: 'Garment decorators, print, embroidery and transfer.', href: '/works/sectors/decoration' },
          { title: 'Workwear and teamwear', body: 'Branded workwear, schoolwear and clubwear, from blank to finished.', href: '/works/sectors/workwear' },
          { title: 'Product businesses', body: 'Multi-channel sellers and trade and parts businesses.', href: '/works/sectors/product-businesses' },
        ] },
      START,
      { t: 'links', h2: 'Keep reading', items: [
        { title: 'Works against Tracker', body: 'Sourced facts side by side.', href: '/works/compare/tracker' },
        { title: 'Works against DecoNetwork', body: 'Sourced facts side by side.', href: '/works/compare/deconetwork' },
        { title: 'Customers', body: 'Hanicks, and two more in delivery.', href: '/works/customers' },
      ] },
      CLOSER(),
    ],
  },

  // ============ FEATURES HUB
  {
    path: '/works/features', kind: 'hub',
    title: 'Decoded Works features by job | Decoded Ops',
    description: 'What Decoded Works does, job by job: orders and production, artwork and proofs, stock and purchasing, marketplaces and web shop, accounts connectors and tills.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Features', href: '/works/features' }],
    blocks: [
      { t: 'hero', eyebrow: 'Features', h1: 'What Works does, one job at a time.', lede: 'Pick the job that is costing you the most hours. Each page shows the screens and what changes.', ctas: [WALK], shot: 'readiness' },
      { t: 'cards', h2: 'Six jobs', cols: 3, items: [
        { title: 'Orders and production', body: 'Quotes to despatch, with job cards and tote scanning.', href: '/works/features/orders-and-production' },
        { title: 'Artwork and proofs', body: 'Versions, approvals and the job sheet.', href: '/works/features/artwork-and-proofs' },
        { title: 'Stock and purchasing', body: 'Bins, policies, purchase orders and goods in.', href: '/works/features/stock-and-purchasing' },
        { title: 'Marketplaces and web shop', body: 'One catalogue out to every channel.', href: '/works/features/marketplaces-and-web-shop' },
        { title: 'Accounts connectors', body: 'Xero, QuickBooks and Zoho.', href: '/works/features/accounts-connectors' },
        { title: 'Tills', body: 'Counter and event sales on the same stock.', href: '/works/features/tills' },
      ] },
      CLOSER(),
    ],
  },

  // ============ FEATURE: orders and production
  {
    path: '/works/features/orders-and-production', kind: 'feature',
    title: 'Order management and production for decorators | Decoded Works',
    description: 'Quotes, orders from every channel, works orders, job cards and tote scanning in Decoded Works, with decoration steps that know the method.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Features', href: '/works/features' }, { name: 'Orders and production', href: '/works/features/orders-and-production' }],
    blocks: [
      { t: 'hero', eyebrow: 'Orders and production', h1: 'From quote to despatch without a spreadsheet in the middle.', lede: 'Companies, contacts, quotes and orders from every channel sit in one place. A works order gets a job card per run, and the floor scans totes at each station.', ctas: [WALK], shot: 'order' },
      { t: 'split', eyebrow: 'Orders', h2: 'Every channel lands in one order list.', body: ['Quotes carry the customer\u2019s own account pricing. When an order is ready the pick queue starts, so nobody is asking whether something can go out.'], bullets: ['Companies, contacts, quotes and orders together', 'Account pricing on the quote', 'A pick queue that starts when the order is ready'], shot: 'pick', tone: 'white' },
      { t: 'split', eyebrow: 'Production', h2: 'Decoration steps that know the method.', body: ['Embroidery, print and transfer are scheduled by their own logic, not forced through one generic route. The production board shows the route as a board, a list or a timeline.'], bullets: ['A job card per run', 'Tote scanning at each station', 'Order readiness ranked by least slack first'], shot: 'production', flip: true },
      { t: 'split', eyebrow: 'On the floor', h2: 'Scan the tote, move the job.', body: ['The station scans the tote and the job moves. Nobody walks to the office to say a run is finished.'], shot: 'tote', tone: 'white' },
      { t: 'links', h2: 'Related', items: [
        { title: 'Artwork and proofs', body: 'The artwork the job card points at.', href: '/works/features/artwork-and-proofs' },
        { title: 'Stock and purchasing', body: 'Blanks ordered and booked in against the job.', href: '/works/features/stock-and-purchasing' },
      ] },
      CLOSER(),
    ],
  },

  // ============ FEATURE: artwork and proofs
  {
    path: '/works/features/artwork-and-proofs', kind: 'feature',
    title: 'Artwork approval and online proofing | Decoded Works',
    description: 'Logos, versions and customer proof approval held against the job in Decoded Works, with colourways, a job sheet and the digitised design.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Features', href: '/works/features' }, { name: 'Artwork and proofs', href: '/works/features/artwork-and-proofs' }],
    blocks: [
      { t: 'hero', eyebrow: 'Artwork and proofs', h1: 'Artwork held against the job, and a customer who can say yes online.', lede: 'Versions, approvals and the production sheet sit with the order. The customer sees a proof page and approves it. You see the date, the version and who agreed.', ctas: [WALK], shot: 'proofcustomer' },
      { t: 'split', eyebrow: 'Versions', h2: 'Every version, and which one was approved.', body: ['A logo gets a gallery entry once and is reused on every job that needs it. Each job keeps its own versions, so you can show exactly what was signed off.'], bullets: ['A logo gallery you reuse', 'Versions per job', 'Colourways on one design'], shot: 'proofjob', tone: 'white' },
      { t: 'split', eyebrow: 'Approval', h2: 'The customer approves on a page, not in an email thread.', body: ['The proof page shows the artwork on the garment. When the customer approves, the job can move to production.'], shot: 'proofcolour', flip: true },
      { t: 'links', h2: 'Related', items: [
        { title: 'Orders and production', body: 'Where the approved artwork goes next.', href: '/works/features/orders-and-production' },
      ] },
      CLOSER(),
    ],
  },

  // ============ FEATURE: stock and purchasing
  {
    path: '/works/features/stock-and-purchasing', kind: 'feature',
    title: 'Stock control and purchasing software for decorators | Decoded Works',
    description: 'Stock by bin, minimum and maximum policies, purchase orders and goods in by scan in Decoded Works, one stock position across every channel.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Features', href: '/works/features' }, { name: 'Stock and purchasing', href: '/works/features/stock-and-purchasing' }],
    blocks: [
      { t: 'hero', eyebrow: 'Stock and purchasing', h1: 'Know what you have, and order what you are short of.', lede: 'Stock by bin, with minimum and maximum policies. Purchase orders raised against those policies, issued to the supplier, and booked in by scanning the delivery.', ctas: [WALK], shot: 'stock' },
      { t: 'quote', ...Q_STOCK },
      { t: 'split', eyebrow: 'Stock', h2: 'Every unit has a bin.', body: ['Adjustments need a reason. Batch picking walks the warehouse once for several orders. Despatch closes the order.'], bullets: ['Stock by bin', 'Minimum and maximum policies', 'Adjustments with a reason', 'Batch picking'], shot: 'pick', tone: 'white' },
      { t: 'split', eyebrow: 'Purchasing', h2: 'Raise it, send it, book it in.', body: ['Purchase orders come out of your stock policies and go to the supplier. At goods in, scan the delivery, allocate the bin and stock updates.'], shot: 'goodsin', flip: true },
      { t: 'quote', ...Q_PO },
      CLOSER(),
    ],
  },

  // ============ FEATURE: marketplaces and web shop
  {
    path: '/works/features/marketplaces-and-web-shop', kind: 'feature',
    title: 'Supplier feeds, product catalogue and web shop sync | Decoded Works',
    description: 'Supplier feeds land in Decoded Works, get matched and enriched, then publish to your web shop and marketplaces from one clean catalogue.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Features', href: '/works/features' }, { name: 'Marketplaces and web shop', href: '/works/features/marketplaces-and-web-shop' }],
    blocks: [
      { t: 'hero', eyebrow: 'Marketplaces and web shop', h1: 'One catalogue out to every place you sell.', lede: 'Supplier feeds arrive in every format. Works matches them against what you sell, enriches the data and pushes it to your shop and marketplaces, so they stop disagreeing with the warehouse.', ctas: [WALK], shot: 'garments' },
      { t: 'stats', eyebrow: 'In use', h2: 'What it does at Hanicks.', intro: 'Hanicks sells heating spares, not decorated goods. The problem is the same one a decorator or a promo house has: supplier ranges in different formats that have to stay clean on every channel.', items: FIGURES.hanicks },
      { t: 'split', eyebrow: 'Feeds', h2: 'Matched, enriched, then published.', body: ['Feeds land here, get matched against what you already sell and get enriched. A publish queue sends the result to each channel.'], bullets: ['Supplier coverage you can see', 'Products flagged for review before they go out', 'Product sync to your shop'], shot: 'suppliers', tone: 'white' },
      { t: 'split', eyebrow: 'Web shop', h2: 'Your shop reads the same catalogue.', body: ['Decoded Commerce is the web shop and trade portal that sits on the same data. Prices, stock and products are the ones in Works, not a copy that drifts.'], shot: 'storefront', flip: true },
      { t: 'links', h2: 'Related', items: [
        { title: 'Accounts connectors', body: 'Orders and payments through to your books.', href: '/works/features/accounts-connectors' },
        { title: 'Product businesses', body: 'Works for multi-channel sellers.', href: '/works/sectors/product-businesses' },
      ] },
      CLOSER(),
    ],
  },

  // ============ FEATURE: accounts connectors
  {
    path: '/works/features/accounts-connectors', kind: 'feature',
    title: 'Xero, QuickBooks and Zoho connectors for your ERP | Decoded Works',
    description: 'Decoded Works connects to Xero, QuickBooks and Zoho Books so invoices and payments reach your accounts without re-keying.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Features', href: '/works/features' }, { name: 'Accounts connectors', href: '/works/features/accounts-connectors' }],
    blocks: [
      { t: 'hero', eyebrow: 'Accounts connectors', h1: 'Your orders and invoices reach your books without anyone re-keying them.', lede: 'Works has connectors for Xero, QuickBooks and Zoho Books. The first connector of each kind is part of the set-up, so you do not pay extra for the one you use.', ctas: [WALK] },
      { t: 'cards', h2: 'Three accounts packages', cols: 3, items: [
        { title: 'Xero', body: 'Invoices and payments from Works into Xero.' },
        { title: 'QuickBooks', body: 'The same flow into QuickBooks.' },
        { title: 'Zoho Books', body: 'The same flow into Zoho Books.' },
      ] },
      { t: 'split', eyebrow: 'Why it matters', h2: 'The order is the source of truth.', body: ['The order, its invoice and its payment live in Works. The connector sends them to your accounts, so your bookkeeper works from the same numbers as the warehouse.'], bullets: ['No second set of invoices to type', 'One set of customers and suppliers', 'Your accountant keeps the package they already use'], tone: 'white' },
      { t: 'cta', h2: 'On another accounts package?', body: 'A connector we have not built yet takes a short time to add. Tell me which one on the walkthrough.', ctas: [WALK] },
    ],
  },

  // ============ FEATURE: tills
  {
    path: '/works/features/tills', kind: 'feature',
    title: 'Till and point of sale on the same stock | Decoded Works',
    description: 'Sell over the counter and at events from the same stock and customer records as the rest of Decoded Works.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Features', href: '/works/features' }, { name: 'Tills', href: '/works/features/tills' }],
    blocks: [
      { t: 'hero', eyebrow: 'Tills', h1: 'A counter or an event stand that sells from the same stock.', lede: 'A shop is a stock location plus a till. Counter and event sales take stock from the same bins as your web shop and your orders.', ctas: [WALK] },
      { t: 'split', eyebrow: 'One stock', h2: 'No separate system for the shop.', body: ['A sale at the counter reduces the same stock a web order would. You see one position, not one per place.'], bullets: ['Stock locations are included in every edition', 'Tills are added per till point', 'Sales and customers in the same records'], tone: 'white' },
      { t: 'cta', h2: 'Need tills at events?', body: 'Tell me how you sell away from the shop and I will show you how it would run.', ctas: [WALK] },
    ],
  },

  // ============ PRICING
  {
    path: '/works/pricing', kind: 'pricing',
    title: 'Decoded Works editions and prices | Decoded Ops',
    description: 'Decoded Works editions: Core from £995 a month, Connected from £1,395 and Scaled from £2,445. Hosting, updates and help desk support included.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Pricing', href: '/works/pricing' }],
    blocks: [
      { t: 'hero', eyebrow: 'Editions and prices', h1: 'Three editions. Start from the one that fits.', lede: 'One monthly price per edition, ex VAT. Hosting, updates and help desk support are in it. Implementation is separate, scoped at a Clarity Audit and priced from what it finds.', ctas: [WALK] },
      { t: 'prices', h2: 'Works editions', intro: 'Prices are from-prices. Add-on modules for decoration, price lists, production board, tills and more are quoted at the audit.' },
      { t: 'cards', eyebrow: 'In every edition', h2: 'What the monthly covers.', cols: 3, tone: 'tint', items: [
        { title: 'Hosting and updates', body: 'Run for you. Every fix and improvement reaches every customer.' },
        { title: 'Help desk support', body: 'Broken things and how-to questions, with fair use. Change work and new reports are separate.' },
        { title: 'Your AI assistant', body: 'The Works connector for your own Claude or ChatGPT subscription is included. I bill no AI usage.' },
      ] },
      START,
      { t: 'faq', h2: 'Questions on price', items: [
        { q: 'Is there a set-up fee?', a: 'Implementation is part of every sale and is priced after the Clarity Audit, from what actually needs to happen. I will not guess a figure before I have seen your business.' },
        { q: 'Can I start on a smaller scope?', a: 'Every customer starts on Core as the minimum, and can add modules without taking a whole edition.' },
        { q: 'Does the price include VAT?', a: 'No. Prices are ex VAT.' },
        { q: 'Can I move up an edition later?', a: 'Yes. Your monthly changes to the new edition and you pay the difference.' },
      ] },
      CLOSER('Want it priced for your business?'),
    ],
  },

  // ============ SECTORS
  {
    path: '/works/sectors/decoration', kind: 'sector',
    title: 'ERP for garment decorators, print and embroidery | Decoded Works',
    description: 'Decoded Works for garment decorators, print shops and embroiderers: blank to finished mapping, artwork held against the job, production by decoration method.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Sectors', href: '/works/sectors/decoration' }, { name: 'Decoration', href: '/works/sectors/decoration' }],
    blocks: [
      { t: 'hero', eyebrow: 'Decoration', h1: 'Built for garment decorators, print shops and embroiderers.', lede: 'A blank garment becomes a decorated product with a logo, a position and a method. Works holds all of that on the order, so production is told what to do and nobody asks.', ctas: [WALK], shot: 'garments' },
      { t: 'cards', h2: 'What decorators get', cols: 3, items: [
        { title: 'Blank to finished', body: 'Supplier blanks mapped to your decorated products, with every variant.', href: '/works/features/marketplaces-and-web-shop' },
        { title: 'Artwork on the job', body: 'Logos, versions and customer approval held with the order.', href: '/works/features/artwork-and-proofs' },
        { title: 'Production by method', body: 'Embroidery, print and transfer scheduled by their own logic.', href: '/works/features/orders-and-production' },
      ] },
      { t: 'quote', ...Q_STOCK },
      START,
      CLOSER(),
    ],
  },
  {
    path: '/works/sectors/workwear', kind: 'sector',
    title: 'ERP for workwear, teamwear and schoolwear suppliers | Decoded Works',
    description: 'Decoded Works for branded workwear, teamwear and schoolwear suppliers: size runs, trade accounts, supplier feeds and a web shop on one catalogue.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Sectors', href: '/works/sectors/decoration' }, { name: 'Workwear', href: '/works/sectors/workwear' }],
    blocks: [
      { t: 'hero', eyebrow: 'Workwear and teamwear', h1: 'For suppliers of workwear, teamwear and schoolwear.', lede: 'Trade accounts with their own pricing, supplier ranges kept current, and a web shop or portal where your customers can order for themselves.', ctas: [WALK], shot: 'basket' },
      { t: 'cards', h2: 'What workwear suppliers get', cols: 3, items: [
        { title: 'Trade accounts and pricing', body: 'Account pricing on the quote and the basket, with approvals for trade orders.', href: '/works/features/orders-and-production' },
        { title: 'Ranges that stay current', body: 'Supplier feeds matched and enriched, so your shop shows what you can actually get.', href: '/works/features/marketplaces-and-web-shop' },
        { title: 'Stock you can trust', body: 'Stock by bin and minimum and maximum policies for the lines you reorder.', href: '/works/features/stock-and-purchasing' },
      ] },
      { t: 'stats', eyebrow: 'In delivery', h2: 'A branded apparel and decoration business.', intro: 'From case study 02 on this site.', items: FIGURES.branded },
      START,
      CLOSER(),
    ],
  },
  {
    path: '/works/sectors/product-businesses', kind: 'sector',
    title: 'ERP for multi-channel product businesses | Decoded Works',
    description: 'Decoded Works for businesses that sell products across several channels and suppliers: one catalogue, one stock position and connected accounts.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Sectors', href: '/works/sectors/decoration' }, { name: 'Product businesses', href: '/works/sectors/product-businesses' }],
    blocks: [
      { t: 'hero', eyebrow: 'Product businesses', h1: 'Not decorated goods? The catalogue problem is the same.', lede: 'If you buy from many suppliers and sell through your own shop and marketplaces, the hard part is one clean catalogue and one honest stock figure. That is what Works was first built to fix.', ctas: [WALK], shot: 'suppliers' },
      { t: 'stats', eyebrow: 'Proof', h2: 'Heating spares at Hanicks.', items: FIGURES.hanicks },
      { t: 'cards', h2: 'Where it earns its keep', cols: 3, items: [
        { title: 'Suppliers in many formats', body: 'Feeds land, get matched and enriched.', href: '/works/features/marketplaces-and-web-shop' },
        { title: 'Trade and parts', body: 'Account pricing and a trade portal on the same data.', href: '/works/features/orders-and-production' },
        { title: 'Accounts', body: 'Xero, QuickBooks and Zoho connectors.', href: '/works/features/accounts-connectors' },
      ] },
      CLOSER(),
    ],
  },

  // ============ CUSTOMERS
  {
    path: '/works/customers', kind: 'hub',
    title: 'Decoded Works customers | Decoded Ops',
    description: 'Who runs on Decoded Works: Hanicks, a branded apparel and decoration business, and a workwear distributor.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Customers', href: '/works/customers' }],
    blocks: [
      { t: 'hero', eyebrow: 'Customers', h1: 'Who runs on Works.', lede: 'Real businesses, real numbers. Only what customers have agreed to or what is already public on this site.', ctas: [WALK] },
      { t: 'cards', h2: 'Case studies', cols: 3, items: [
        { title: 'Hanicks', body: 'Heating spares and eCommerce. 317,812 products brought in, 154,518 matched automatically.', href: '/works/customers/hanicks', tag: 'Live' },
        { title: 'Branded apparel and decoration', body: '17 supplier feeds automated and 952 products live on their website.', href: '/case-studies/case-study-02', tag: 'In delivery' },
        { title: 'Workwear B2B distributor', body: 'A B2B ordering portal and ERP evaluation.', href: '/case-studies/case-study-03', tag: 'In delivery' },
      ] },
      CLOSER(),
    ],
  },
  {
    path: '/works/customers/hanicks', kind: 'customer',
    title: 'Hanicks: 317,812 products on one catalogue | Decoded Works',
    description: 'How Hanicks runs a 317,812 product catalogue from 40 active suppliers on Decoded Works, with 154,518 products matched automatically.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Customers', href: '/works/customers' }, { name: 'Hanicks', href: '/works/customers/hanicks' }],
    blocks: [
      { t: 'hero', eyebrow: 'Customer: Hanicks', h1: 'A catalogue nobody trusted became one the warehouse and the website both use.', lede: 'Hanicks sells heating spares. It is not decorated goods, but the problem is the same: a big catalogue arriving from lots of suppliers in different formats, which has to be clean and current on every channel.', ctas: [WALK], shot: 'suppliers' },
      { t: 'stats', h2: 'The numbers', intro: 'From the live Hanicks system.', items: FIGURES.hanicks },
      { t: 'split', eyebrow: 'What changed', h2: 'The platform did not change. The layer around it did.', body: ['Feeds land in Works, get matched against what Hanicks already sells, get enriched and get pushed back into the shop clean. No re-keying and no second version of the truth.'], shot: 'garments', tone: 'white' },
      { t: 'links', h2: 'Read the full case study', items: [{ title: 'Case study 01', body: 'The longer write-up.', href: '/case-studies/case-study-01' }] },
      CLOSER(),
    ],
  },

  // ============ WALKTHROUGH
  {
    path: '/works/walkthrough', kind: 'walkthrough',
    title: 'Book a Decoded Works walkthrough | Decoded Ops',
    description: 'Book a thirty minute walkthrough of Decoded Works with Craig. See it running with sample data and talk through how you run things now.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Book a walkthrough', href: '/works/walkthrough' }],
    blocks: [
      { t: 'hero', eyebrow: 'Walkthrough', h1: 'Thirty minutes. I show you Works running, you tell me how you work.', lede: 'No pitch and no slide deck. I will ask what you run now, show you the screens that matter for that, and tell you straight whether Works fits.', ctas: [] },
      { t: 'quote', ...Q_OPTIONS },
    ],
  },
];

// ---------------------------------------------------------------- compare pages (facts read 19 Dec 2026, see the sources block on each page)
const READ = '19 Dec 2026';
export const COMPARE_PAGES: WorksPage[] = [
  {
    path: '/works/compare', kind: 'hub',
    title: 'Decoded Works compared | Decoded Ops',
    description: 'Decoded Works set against Tracker and DecoNetwork, using only what each vendor publishes on its own site, with the page and date for every fact.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Compare', href: '/works/compare' }],
    blocks: [
      { t: 'hero', eyebrow: 'Compare', h1: 'Works next to the others, on facts you can check.', lede: 'Every statement about another product comes from that vendor\u2019s own site, with the page and the date I read it. Where a vendor publishes nothing, the page says so.', ctas: [WALK] },
      { t: 'cards', h2: 'Compare pages', cols: 2, items: [
        { title: 'Works and Tracker', body: 'A cloud production system for garment decoration.', href: '/works/compare/tracker' },
        { title: 'Works and DecoNetwork', body: 'Print shop software with online stores and a public price list.', href: '/works/compare/deconetwork' },
      ] },
      CLOSER('Rather see it than read about it?'),
    ],
  },
  {
    path: '/works/compare/tracker', kind: 'compare',
    title: 'Decoded Works compared with Tracker | Decoded Ops',
    description: 'Decoded Works and Tracker side by side, using only what Tracker publishes on its own site. Tracker publishes no price; Works starts from £995 a month.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Compare', href: '/works/compare' }, { name: 'Tracker', href: '/works/compare/tracker' }],
    blocks: [
      { t: 'hero', eyebrow: 'Works and Tracker', h1: 'Decoded Works compared with Tracker.', lede: 'Tracker describes itself as a cloud production system for garment decoration. Works covers decoration too, and also runs stock, purchasing, your web shop and your accounts on the same catalogue. Here is what each publishes.', ctas: [WALK] },
      { t: 'facts', h2: 'Side by side', intro: 'Tracker\u2019s column is only what its own site says, read on ' + READ + '. Where its site says nothing, the row says so rather than guess.', themLabel: 'Tracker', rows: [
        { label: 'What it calls itself', works: 'An ERP for decorated goods and product businesses.', them: 'The Cloud Production OS for Garment Decoration.', source: 'trackmybusiness.us home page' },
        { label: 'Modules published', works: 'Orders, artwork and proofs, production, stock, purchasing, web shop, CRM, accounts connectors, tills.', them: 'Sales and orders, warehouse, customer database, base garments, logos, product designer, inventory, production, with purchasing, dispatch and finance categories.', source: 'trackmybusiness.us home page' },
        { label: 'Price', works: 'From £995 a month (Core), £1,395 (Connected), £2,445 (Scaled), ex VAT.', them: 'No price published. The pricing page is a contact page.', source: 'trackmybusiness.us/pricing' },
        { label: 'Implementation', works: 'Part of every sale, with me. Scoped at a Clarity Audit.', them: 'The pricing page names Mebuis Works as the exclusive US implementation partner. Implementation cost is not published.', source: 'trackmybusiness.us/pricing' },
        { label: 'Hosting', works: 'Hosted and run for you.', them: 'Cloud. No other option mentioned.', source: 'trackmybusiness.us home page' },
        { label: 'Integrations named', works: 'Xero, QuickBooks, Zoho Books, WooCommerce.', them: 'Shopify, WooCommerce, ShipStation, alphabroder, SanMar, and Barudan and Tajima machines through bNET or Pulse. Accounting is "sync with your accounting software", with no package named.', source: 'trackmybusiness.us home page' },
      ] },
      { t: 'cards', eyebrow: 'Fairly', h2: 'Where Tracker may be the better fit.', cols: 2, tone: 'tint', items: [
        { title: 'Machine connections', body: 'Tracker publishes connections to Barudan and Tajima machines. If that is the deciding feature for you, ask me what Works does today on the walkthrough.' },
        { title: 'A US implementation partner', body: 'If you are in the US, Tracker has a named implementation partner there. I work with UK businesses.' },
      ] },
      { t: 'sources', items: [
        { label: 'Tracker home page', url: 'https://www.trackmybusiness.us/', read: READ },
        { label: 'Tracker pricing page', url: 'https://www.trackmybusiness.us/pricing', read: READ },
      ] },
      CLOSER('See Works against your own list.'),
    ],
  },
  {
    path: '/works/compare/deconetwork', kind: 'compare',
    title: 'Decoded Works compared with DecoNetwork | Decoded Ops',
    description: 'Decoded Works and DecoNetwork side by side, using only what DecoNetwork publishes. DecoNetwork lists plans from £239 a month; Works starts from £995 and runs a full ERP.',
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Works', href: '/works' }, { name: 'Compare', href: '/works/compare' }, { name: 'DecoNetwork', href: '/works/compare/deconetwork' }],
    blocks: [
      { t: 'hero', eyebrow: 'Works and DecoNetwork', h1: 'Decoded Works compared with DecoNetwork.', lede: 'DecoNetwork is print shop software with quotes, orders, online stores and a production calendar, and it publishes its prices. Works costs more and does more. Here is the detail.', ctas: [WALK] },
      { t: 'facts', h2: 'Side by side', intro: 'DecoNetwork\u2019s column is only what its own site says, read on ' + READ + '.', themLabel: 'DecoNetwork', rows: [
        { label: 'What it does', works: 'Orders, artwork and proofs, production, stock, purchasing, web shop, CRM, accounts connectors, tills.', them: 'Quotes, orders, invoices, eCommerce, production calendar, product mockups, payments, automations, supplier catalogues, purchase orders and shipping.', source: 'deconetwork.com features pages' },
        { label: 'Price', works: 'From £995 a month (Core), £1,395 (Connected), £2,445 (Scaled), ex VAT. Implementation scoped at an audit.', them: '£239 a month (Standard, 3 staff, 1 online store), £339 (Premium, 5 staff, 500 stores), £439 (Enterprise, 25 staff, unlimited stores, API).', source: 'deconetwork.com/pricing' },
        { label: 'Contract', works: 'Implementation is part of every sale.', them: 'Month to month, "no long-term contracts", and the FAQ says no setup fees.', source: 'deconetwork.com/pricing' },
        { label: 'Onboarding', works: 'Implementation with me, scoped at a Clarity Audit.', them: 'One, two or three onboarding sessions depending on plan.', source: 'deconetwork.com/pricing' },
        { label: 'Supplier catalogues named', works: 'Supplier feeds built to your suppliers, matched and enriched.', them: 'SanMar, S&S, BTC, AS Colour, Gildan, Stormtech and Ralawise.', source: 'deconetwork.com home page' },
        { label: 'Accounts', works: 'Xero, QuickBooks and Zoho Books connectors.', them: 'The site refers to "supported accounting" apps without naming them on the pages read.', source: 'deconetwork.com home page' },
      ] },
      { t: 'cards', eyebrow: 'Fairly', h2: 'Where DecoNetwork may be the better fit.', cols: 2, tone: 'tint', items: [
        { title: 'Price and commitment', body: 'It is cheaper to start and month to month. If you are a small decorator who mainly needs quotes, orders and an online store, that may be enough.' },
        { title: 'Team and fundraiser stores', body: 'Its plans advertise fundraiser, team sports and corporate merchandise stores.' },
      ] },
      { t: 'sources', items: [
        { label: 'DecoNetwork pricing', url: 'https://www.deconetwork.com/pricing', read: READ },
        { label: 'DecoNetwork home page', url: 'https://www.deconetwork.com/', read: READ },
        { label: 'DecoNetwork production calendar', url: 'https://www.deconetwork.com/home/features/production-calendar/', read: READ },
      ] },
      CLOSER('See Works against your own list.'),
    ],
  },
];

export function allWorksPages(): WorksPage[] {
  return [...WORKS_PAGES, ...COMPARE_PAGES];
}

export function findWorksPage(path: string): WorksPage | undefined {
  return allWorksPages().find((p) => p.path === path);
}
