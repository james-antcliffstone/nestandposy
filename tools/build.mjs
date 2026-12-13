import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";
import { load as loadYaml } from "js-yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public_html");
const SITE = "https://nestandposy.co.uk";
const IMG = SITE + "/images/";

const SETTINGS_FILE = path.join(ROOT, "content", "settings.yml");
const settings = fs.existsSync(SETTINGS_FILE)
  ? (loadYaml(fs.readFileSync(SETTINGS_FILE, "utf8")) || {})
  : {};
const EMAIL = settings.contact_email || "nestandposy@gmail.com";
const ANNOUNCEMENT_ENABLED =
  settings.announcement_enabled === true && String(settings.announcement_text || "").trim() !== "";

const imageUrl = (value, fallback = "hero.jpg") => {
  if (!value) return IMG + fallback;
  if (/^https?:\/\//i.test(value)) return value;
  let clean = String(value).trim().replace(/^\/+/, "");
  if (clean.startsWith("images/")) clean = clean.slice(7);
  return IMG + clean;
};

const formatDate = (value) => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

const dateKey = (value) => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString().slice(0, 10);
};

const estimateRead = (text) => {
  const words = String(text)
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(3, Math.ceil(words / 200)) + " min read";
};

const renderBody = (markdown) => {
  let html = marked.parse(markdown || "");
  html = html.replace(/src="\/?images\//g, `src="${IMG}`);
  return html;
};

const loadCollection = (folder) => {
  const dir = path.join(ROOT, "content", folder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const slug = file.replace(/\.md$/, "");
      const parsed = matter(fs.readFileSync(path.join(dir, file), "utf8"));
      return { slug, data: parsed.data || {}, body: parsed.content || "" };
    });
};

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const BUSINESS_ID = `${SITE}/#business`;
const WEBSITE_ID = `${SITE}/#website`;

const jsonLdScript = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const countWords = (text) =>
  String(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_>`~-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

const priceNumber = (value) => {
  const match = String(value || "").match(/(\d+(?:\.\d{1,2})?)/);
  return match ? Number(match[1]) : null;
};

const businessNode = {
  "@type": "Florist",
  "@id": BUSINESS_ID,
  name: "Nest & Posy",
  url: SITE + "/",
  image: IMG + "hero.jpg",
  logo: { "@type": "ImageObject", url: IMG + "logo.png" },
  email: EMAIL,
  slogan: "Beautiful Blooms for Every Moment",
  description:
    "Artisanal florist in North Walsham, Norfolk, creating wedding flowers, funeral tributes, custom bouquets and seasonal floral designs.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "North Walsham Garden Centre, Norwich Road",
    addressLocality: "North Walsham",
    addressRegion: "Norfolk",
    addressCountry: "GB",
  },
  areaServed: { "@type": "AdministrativeArea", name: "North Walsham, Norfolk" },
  priceRange: "££",
  currenciesAccepted: "GBP",
  sameAs: ["https://www.facebook.com/", "https://www.instagram.com/"],
};

const websiteNode = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE + "/",
  name: "Nest & Posy",
  inLanguage: "en-GB",
  publisher: { "@id": BUSINESS_ID },
};

const webPageNode = (url, title, description, image) => ({
  "@type": "WebPage",
  "@id": url + "#webpage",
  url,
  name: title,
  description,
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": BUSINESS_ID },
  inLanguage: "en-GB",
  primaryImageOfPage: { "@type": "ImageObject", url: image },
});

const breadcrumb = (trail) =>
  `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${trail
    .map(
      (item, i) =>
        `<li>${
          i < trail.length - 1 && item.href
            ? `<a href="${item.href}">${esc(item.name)}</a>`
            : `<span aria-current="page">${esc(item.name)}</span>`
        }</li>`
    )
    .join("")}</ol></nav>`;

const breadcrumbNode = (trail) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: item.url,
  })),
});

const collectionNode = (url, name, description, items) => ({
  "@type": "CollectionPage",
  "@id": url + "#collection",
  url,
  name,
  description,
  isPartOf: { "@id": WEBSITE_ID },
  mainEntity: { "@type": "ItemList", itemListElement: items },
});

/* ----------------------------------------------------------------
   Icons
   ---------------------------------------------------------------- */
const icons = {
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1.2 12.2a1 1 0 0 1-1 1.1H5.8a1 1 0 0 1-1-1.1L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  arrowDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.7"/></svg>`,
  comment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.2A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.8C19 15.7 12 20 12 20z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>`,
  flower: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M12 9.8c0-2.6 1.1-5.8 3.4-5.8 1.7 0 2.5 2.1 1.1 3.8-.9 1-2.5 1.6-4.5 2zM14.2 12c2.6 0 5.8 1.1 5.8 3.4 0 1.7-2.1 2.5-3.8 1.1-1-.9-1.6-2.5-2-4.5zM12 14.2c0 2.6-1.1 5.8-3.4 5.8-1.7 0-2.5-2.1-1.1-3.8.9-1 2.5-1.6 4.5-2zM9.8 12c-2.6 0-5.8-1.1-5.8-3.4 0-1.7 2.1-2.5 3.8-1.1 1 .9 1.6 2.5 2 4.5z"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg>`,
  share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.7l6.8-4.2M8.6 13.3l6.8 4.2"/></svg>`,
};

const social = {
  facebook: {
    color: "#1877F2",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.2c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.2H7.2v3.2H10V21h3.4z"/></svg>`,
  },
  instagram: {
    color: "#E1306C",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>`,
  },




};

/* ----------------------------------------------------------------
   Data
   ---------------------------------------------------------------- */
function navItems() {
  return [
    ["index.html", "Home", "home"],
    ["events.html", "Events", "events"],
    ["book-online.html", "Order Online", "order"],
    ["portfolio.html", "Portfolio", "portfolio"],
    ["blog.html", "Blog", "blog"],
    ["memberships.html", "Memberships", "memberships"],
  ];
}

const services = [
  {
    slug: "funeral-flowers",
    name: "Funeral Flowers",
    duration: "45 min",
    image: "service-funeral.jpg",
    short: "Sympathy bouquets, wreaths and standing tributes arranged with care.",
    long:
      "A gentle, considered consultation to arrange sympathy flowers, funeral tributes or a bespoke wreath. We will talk through colours, flowers and the tone of the service, and create something thoughtful and personal.",
  },
  {
    slug: "wedding-florals",
    name: "Wedding Florals",
    duration: "1 hr",
    image: "service-wedding.jpg",
    short: "Bridal bouquets, buttonholes and ceremony flowers for your day.",
    long:
      "A relaxed planning session for your wedding flowers. We will discuss your palette, venue, season and the pieces you need — from the bridal bouquet to table centrepieces — and shape a proposal around your day.",
  },
  {
    slug: "custom-bouquets",
    name: "Custom Bouquets",
    duration: "15 min",
    image: "service-custom.jpg",
    short: "A hand-tied bouquet made to order for any occasion.",
    long:
      "Tell us the occasion, colours and feeling you have in mind and we will create a hand-tied bouquet to suit. Perfect for birthdays, anniversaries, thank-yous and just-because moments.",
  },
];

const categories = services.map(({ slug, name, image, short, long }) => ({
  slug,
  name,
  image,
  short,
  long,
}));

const faqs = [
  {
    q: "How do I place an order?",
    a: "Choose the type of flowers that you desire from our product pages, add them to the basket and follow our secure easy-to-use checkout facility. You will then receive a confirmation of your order via email.",
  },
  {
    q: "Can I request a bespoke design?",
    a: "Yes. Use the Request a consultation button on any collection, or email the studio, and we will create something around your colours, venue and occasion.",
  },
  {
    q: "What if my chosen flowers are out of season?",
    a: "Seasonal flowers change through the year. If something you have chosen is not available, we will suggest the closest alternative and confirm it with you before taking payment.",
  },
  {
    q: "How do I pay?",
    a: "We accept all major debit and credit cards as well as cash if ordering from our premises in North Walsham.",
  },
  {
    q: "Do you deliver?",
    a: "Delivery and collection are arranged when we confirm your order. Tell us the date and address in your request and we will confirm the options.",
  },
];

const productsFor = (categorySlug) => products.filter((product) => product.category === categorySlug);

const gallery = [
  { img: "gallery-bridal.webp", title: "Bridal Bouquet", sub: "Soft sage and rose tones.", cls: "landscape" },
  { img: "gallery-eternal.webp", title: "Eternal Tribute", sub: "Cinematic and serene.", cls: "landscape" },
  { img: "gallery-centerpiece.webp", title: "Wedding Centerpiece", sub: "Artisanal elegance.", cls: "tall" },
  { img: "gallery-custom.webp", title: "Custom Arrangement", sub: "Botanical details.", cls: "square" },
  { img: "gallery-minimalist.webp", title: "Minimalist Table", sub: "Serene atmosphere.", cls: "landscape" },
  { img: "gallery-romantic.webp", title: "Romantic Bloom", sub: "Soft morning light.", cls: "tall" },
];

const testimonials = [
  {
    quote:
      "The most beautiful bouquet for our wedding. The attention to detail and the ethereal feel of the flowers made our celebration truly unforgettable.",
    name: "Sarah Jenkins",
  },
  {
    quote:
      "Nest & Posy captured the essence of our grief with such grace. Their floral arrangements are a sanctuary of beauty and serenity.",
    name: "Michael Chen",
  },
  {
    quote:
      "Artisanal, serene, and absolutely stunning. Every custom arrangement feels like a piece of art. Truly the best florist in the city.",
    name: "Elena Rodriguez",
  },
];

const posts = loadCollection("posts")
  .map(({ slug, data, body }) => ({
    slug,
    title: data.title || slug,
    date: formatDate(data.date),
    sortDate: dateKey(data.date),
    excerpt: data.excerpt || "",
    image: imageUrl(data.image, "blog-custom.jpg"),
    read: data.read_time || estimateRead(body),
    author: data.author || "nestandposy",
    draft: data.draft === true,
    bodyHtml: renderBody(body),
    wordCount: countWords(body),
  }))
  .filter((post) => !post.draft)
  .sort((a, b) => b.sortDate.localeCompare(a.sortDate));

const portfolio = loadCollection("portfolio")
  .map(({ slug, data, body }, index) => {
    const order = Number(data.order ?? index + 1);
    return {
      slug,
      num: String(order).padStart(2, "0"),
      order,
      title: data.title || slug,
      image: imageUrl(data.image, "portfolio-custom.jpg"),
      desc: data.description || "",
      seasonal: data.seasonal === true,
      available: data.available !== false,
      price: data.price || "",
      paymentLink: data.payment_link || "",
      bodyHtml: body.trim() ? renderBody(body) : "",
    };
  })
  .sort((a, b) => a.order - b.order);

const events = loadCollection("events")
  .map(({ data }, index) => ({
    name: data.title || "Event",
    location: data.location || "",
    address: data.address || "",
    date: data.date_text || "Date and time is TBD",
    cta: data.cta || "RSVP",
    blurb: data.blurb || "",
    order: Number(data.order ?? index + 1),
  }))
  .sort((a, b) => a.order - b.order);

const products = loadCollection("products")
  .map(({ slug, data, body }, index) => ({
    slug,
    title: data.title || slug,
    category: data.category || "",
    image: imageUrl(data.image, "service-custom.jpg"),
    price: data.price || "",
    description: data.description || "",
    order: Number(data.order ?? index + 1),
    available: data.available !== false,
    bodyHtml: body.trim() ? renderBody(body) : "",
  }))
  .filter((product) => product.category)
  .sort((a, b) => a.order - b.order);

const address = "North Walsham Garden Centre\nNorwich Road\nNorth Walsham, Norfolk";

/* ----------------------------------------------------------------
   Shared chrome
   ---------------------------------------------------------------- */
function header(active) {
  const items = navItems();
  const links = items
    .map(
      ([href, label, key]) =>
        `<a href="${href}"${key === active ? ' class="is-active" aria-current="page"' : ""}>${label}</a>`
    )
    .join("\n          ");
  const mobile = items
    .map(
      ([href, label, key]) =>
        `<a href="${href}"${key === active ? ' class="is-active" aria-current="page"' : ""}>${label}</a>`
    )
    .join("\n        ");

  return `<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="index.html" aria-label="Nest &amp; Posy — home">
      <img src="${IMG}logo.png" width="72" height="72" alt="Nest &amp; Posy florist logo">
      <span class="brand__name">Nest &amp; Posy</span>
    </a>

    <nav class="main-nav" aria-label="Main navigation">
          ${links}
    </nav>

    <div class="header-actions">
      <a class="icon-btn icon-btn--members" href="memberships.html" aria-label="Members sign in" title="Members sign in">
        ${icons.user}
      </a>
      <a class="icon-btn" href="cart.html" aria-label="Shopping bag, 0 items" title="Shopping bag">
        ${icons.bag}
        <span class="cart-count" aria-hidden="true">0</span>
      </a>
    </div>

    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">
      ${icons.menu}
    </button>
  </div>

  <nav class="container mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
        ${mobile}
        <a href="cart.html" data-cart-label>Shopping bag (0)</a>
  </nav>
</header>`;
}

function footer() {
  const socials = [
    ["facebook", "Facebook", "https://www.facebook.com/"],
    ["instagram", "Instagram", "https://www.instagram.com/"],
  ]
    .map(
      ([key, label, href]) =>
        `<a class="social-link" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}" style="background:${social[key].color}">${social[key].svg}</a>`
    )
    .join("\n        ");

  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <a class="footer-brand" href="index.html" aria-label="Nest &amp; Posy — home">
        <img src="${IMG}logo.png" width="62" height="62" alt="">
      </a>
      <address class="footer-address">
        North Walsham Garden Centre<br>
        Norwich Road<br>
        North Walsham, Norfolk
      </address>
      <div class="footer-social">
        ${socials}
      </div>
    </div>
    <div class="footer-legal">
      © <span data-year>2026</span> Nest &amp; Posy. All rights reserved.
      &nbsp;·&nbsp; <a href="mailto:${EMAIL}">${EMAIL}</a>
    </div>
  </div>
</footer>`;
}

function announcement() {
  if (!ANNOUNCEMENT_ENABLED) return "";
  const text = String(settings.announcement_text || "").trim();
  const href = String(settings.announcement_link || "").trim();
  const label = String(settings.announcement_link_label || "Find out more").trim();
  return `<div class="announcement">
  <div class="container announcement__inner">
    <span>${esc(text)}</span>
    ${href ? `<a href="${esc(href)}">${esc(label)} ${icons.arrow}</a>` : ""}
  </div>
</div>`;
}

/* ----------------------------------------------------------------
   Layout
   ---------------------------------------------------------------- */
function layout({
  title,
  description,
  active,
  content,
  pathName,
  extra = "",
  bodyClass = "",
  image = IMG + "hero.jpg",
  type = "website",
  robots = "index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1",
  schema = "",
  publishedTime = "",
  modifiedTime = "",
  author = "Nest & Posy",
}) {
  const url = SITE + "/" + pathName;
  const pageSchema = jsonLdScript({
    "@context": "https://schema.org",
    "@graph": [businessNode, websiteNode, webPageNode(url, title, description, image)],
  });
  return `<!doctype html>
<html lang="en-GB">
<head>
  <!-- build: pages-cms-v1 -->
  <meta charset="utf-8">
  <meta name="generator" content="Nest &amp; Posy static site (Pages CMS)">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${robots}">
  <meta name="author" content="${esc(author)}">
  <meta name="geo.region" content="GB-NFK">
  <meta name="geo.placename" content="North Walsham, Norfolk">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#fffbf7">

  <meta property="og:type" content="${type}">
  <meta property="og:locale" content="en_GB">
  <meta property="og:site_name" content="Nest &amp; Posy">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:alt" content="${esc(title)}">
  ${publishedTime ? `<meta property="article:published_time" content="${publishedTime}">` : ""}
  ${modifiedTime ? `<meta property="article:modified_time" content="${modifiedTime}">` : ""}
  ${publishedTime ? `<meta property="article:author" content="${esc(author)}">` : ""}
  ${publishedTime ? `<meta property="article:section" content="Journal">` : ""}

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${image}">

  <link rel="alternate" type="application/rss+xml" title="Nest &amp; Posy Journal" href="${SITE}/feed.xml">
  <link rel="icon" type="image/png" href="${IMG}favicon.png">
  <link rel="apple-touch-icon" href="${IMG}favicon.png">
  <script>document.documentElement.classList.add("js");</script>
  <link rel="stylesheet" href="css/styles.css">
  ${pageSchema}
  ${schema}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ""}>
  <a class="skip-link" href="#main">Skip to content</a>
  ${announcement()}
  ${header(active)}
  <main id="main">
${content}
  </main>
  ${footer()}
  <div class="lightbox" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Image viewer">
    <button class="lightbox__close" type="button" aria-label="Close image viewer">${icons.close}</button>
    <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Previous image">${icons.chevronLeft}</button>
    <figure class="lightbox__figure">
      <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="">
      <figcaption></figcaption>
    </figure>
    <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Next image">${icons.chevronRight}</button>
  </div>
  <div class="modal" id="event-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">
    <div class="modal__backdrop" data-close-modal></div>
    <div class="modal__panel">
      <button class="modal__close" type="button" data-close-modal aria-label="Close">${icons.close}</button>
      <span class="eyebrow">Register your interest</span>
      <h2 id="event-modal-title" data-event-title>Event</h2>
      <p data-event-meta></p>
      <form data-enquiry-form data-subject="Event registration">
        <input type="hidden" name="subject" value="Event registration">
        <div class="form-grid">
          <div class="field">
            <label for="ev-name">Name <span class="req">*</span></label>
            <input id="ev-name" name="name" type="text" autocomplete="name" required>
          </div>
          <div class="field">
            <label for="ev-email">Email <span class="req">*</span></label>
            <input id="ev-email" name="email" type="email" autocomplete="email" required>
          </div>
          <div class="field">
            <label for="ev-phone">Phone</label>
            <input id="ev-phone" name="phone" type="tel" autocomplete="tel">
          </div>
          <div class="field">
            <label for="ev-guests">Number of guests</label>
            <select id="ev-guests" name="guests">
              <option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option>
            </select>
          </div>
          <div class="field field--full">
            <label for="ev-notes">Anything we should know?</label>
            <textarea id="ev-notes" name="notes" placeholder="Dietary requirements, accessibility, questions…"></textarea>
          </div>
        </div>
        <button class="btn btn--lg" type="submit">Send registration</button>
        <p class="form-note">We'll confirm your place by email. No payment is taken here.</p>
        <div class="form-status" role="status" aria-live="polite"></div>
      </form>
    </div>
  </div>
  <script src="js/main.js" defer onerror="document.documentElement.classList.remove('js')"></script>
  <script src="js/shop.js" defer></script>
  ${extra}
</body>
</html>
`;
}

/* ----------------------------------------------------------------
   Reusable blocks
   ---------------------------------------------------------------- */
const categoryCard = (c) => `<article class="category-card">
  <a class="category-card__media" href="order-${c.slug}.html" aria-label="View ${esc(c.name)} flowers and prices">
    <img src="${IMG}${c.image}" width="1000" height="1000" alt="${esc(c.name)}" loading="lazy">
  </a>
  <div class="category-card__body">
    <h2><a href="order-${c.slug}.html">${esc(c.name)}</a></h2>
    <p>${esc(c.short)}</p>
    <a class="text-link" href="order-${c.slug}.html">View flowers &amp; prices ${icons.arrow}</a>
  </div>
</article>`;

const productCard = (p) => `<article class="product-card${p.available ? "" : " is-unavailable"}" id="product-${p.slug}">
  <div class="product-card__media">
    <img src="${p.image}" width="1000" height="1000" alt="${esc(p.title)}" loading="lazy">
    ${p.available ? "" : '<span class="availability-badge availability-badge--muted">Currently unavailable</span>'}
  </div>
  <div class="product-card__body">
    <h2>${esc(p.title)}</h2>
    ${p.description ? `<p>${esc(p.description)}</p>` : ""}
    <div class="product-card__foot">
      <span class="product-card__price">${p.price ? esc(p.price) : "Price on request"}</span>
      ${
        p.available
          ? `<button class="btn" type="button" data-add-to-basket
              data-slug="${esc(p.slug)}"
              data-title="${esc(p.title)}"
              data-price="${esc(p.price || "Price on request")}"
              data-image="${p.image}"
              data-category="${esc(p.category)}">Add to basket</button>`
          : `<a class="text-link" href="book-${p.category}.html?item=${encodeURIComponent(p.title)}">Enquire</a>`
      }
    </div>
  </div>
</article>`;

const postCard = (p) => `<a class="post-card" href="blog-${p.slug}.html">
  <div class="post-card__media"><img src="${p.image}" width="1200" height="686" alt="${esc(p.title)}" loading="lazy"></div>
  <div class="post-card__body">
    <div class="post-card__author">
      <img class="avatar" src="${IMG}logo.png" width="30" height="30" alt="">
      <div><strong>${esc(p.author)}</strong>${p.date} · ${p.read}</div>
    </div>
    <h2>${esc(p.title)}</h2>
    <p>${esc(p.excerpt)}</p>
    <div class="post-card__foot">
      <span>${icons.eye}0</span>
      <span>${icons.comment}0</span>
      <span class="heart">${icons.heart}</span>
    </div>
  </div>
</a>`;

const homeSchema = jsonLdScript({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Nest & Posy floral collections",
  itemListElement: categories.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    url: `${SITE}/order-${c.slug}.html`,
  })),
});

/* ----------------------------------------------------------------
   Pages
   ---------------------------------------------------------------- */
const pages = {};

/* Home ---------------------------------------------------------- */
pages["index.html"] = layout({
  title: "Nest & Posy | Beautiful Blooms for Every Moment — North Walsham Florist",
  description:
    "Nest & Posy is an artisanal florist in North Walsham, Norfolk, creating wedding flowers, funeral tributes, custom bouquets and seasonal floral designs.",
  active: "home",
  pathName: "",
  schema: homeSchema,
  content: `
  <section class="hero">
    <div class="hero__media">
      <div class="hero__frame">
        <img src="${IMG}hero.jpg" width="1920" height="1440" alt="Cream roses and eucalyptus arranged by Nest &amp; Posy" fetchpriority="high">
      </div>
      <div class="hero__content">
        <h1>Nest &amp; Posy</h1>
        <p>Beautiful Blooms for Every Moment</p>
        <a class="btn btn--lg" href="#services">View Services</a>
      </div>
    </div>
    <div class="hero__scroll"><a href="#services">Discover &amp; explore ${icons.arrowDown}</a></div>
  </section>

  <section class="section section--sand" id="services">
    <div class="container">
      <div class="section-head reveal">
        <h2>Curated Floral Services</h2>
        <a class="btn" href="book-online.html">Order Online</a>
      </div>
      <div class="services-panel reveal">
        <div class="service-grid">
          ${categories.map((c) => categoryCard(c)).join("\n          ")}
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="gallery">
    <div class="container">
      <div class="section-intro reveal">
        <h2>Floral Gallery</h2>
        <p>A curated collection of artisanal floral designs, capturing the delicate textures and romantic essence of our bespoke arrangements.</p>
      </div>
      <div class="gallery">
        <div class="gallery-col">
          ${[gallery[0], gallery[1]]
            .map(
              (g) => `<figure class="gallery-item gallery-item--${g.cls}" data-lightbox data-full="${IMG}${g.img}">
            <img src="${IMG}${g.img}" width="1000" height="1000" alt="${esc(g.title)} — ${esc(g.sub)}" loading="lazy">
            <figcaption class="gallery-item__caption"><strong>${esc(g.title)}</strong><span>${esc(g.sub)}</span></figcaption>
          </figure>`
            )
            .join("\n          ")}
        </div>
        <div class="gallery-col">
          ${[gallery[2], gallery[3]]
            .map(
              (g) => `<figure class="gallery-item gallery-item--${g.cls}" data-lightbox data-full="${IMG}${g.img}">
            <img src="${IMG}${g.img}" width="1000" height="1000" alt="${esc(g.title)} — ${esc(g.sub)}" loading="lazy">
            <figcaption class="gallery-item__caption"><strong>${esc(g.title)}</strong><span>${esc(g.sub)}</span></figcaption>
          </figure>`
            )
            .join("\n          ")}
        </div>
        <div class="gallery-col">
          ${[gallery[4], gallery[5]]
            .map(
              (g) => `<figure class="gallery-item gallery-item--${g.cls}" data-lightbox data-full="${IMG}${g.img}">
            <img src="${IMG}${g.img}" width="1000" height="1000" alt="${esc(g.title)} — ${esc(g.sub)}" loading="lazy">
            <figcaption class="gallery-item__caption"><strong>${esc(g.title)}</strong><span>${esc(g.sub)}</span></figcaption>
          </figure>`
            )
            .join("\n          ")}
        </div>
      </div>
    </div>
  </section>

  <section class="section section--sand" id="testimonials">
    <div class="container">
      <div class="testimonials">
        ${testimonials
          .map(
            (t) => `<div class="testimonial reveal">
          <div class="testimonial__label">Kind Words</div>
          <blockquote>“${esc(t.quote)}”</blockquote>
          <cite>${esc(t.name)}</cite>
        </div>`
          )
          .join("\n        ")}
      </div>
    </div>
  </section>

  <section class="section" id="about">
    <div class="container split">
      <div class="split__copy reveal">
        <span class="eyebrow">Our Story</span>
        <h2 style="margin-top:14px">Our Passion</h2>
        <p>At Nest &amp; Posy, we believe that every bloom tells a story. Our artisanal approach blends local botanical charm with sophisticated design, ensuring that each arrangement is a unique reflection of your most cherished moments. From the first delicate petal to the final bow, we craft with a commitment to quality and a deep respect for the natural world.</p>
        <a class="btn btn--outline" href="portfolio.html">Explore Our Portfolio</a>
      </div>
      <div class="split__media reveal">
        <img src="${IMG}gallery-eternal.webp" width="1000" height="1000" alt="A soft, romantic floral arrangement in blush and sage" loading="lazy">
        <div class="split__badge"><img src="${IMG}logo.png" width="88" height="88" alt="" loading="lazy"></div>
      </div>
    </div>
  </section>
`,
});

/* Events -------------------------------------------------------- */
pages["events.html"] = layout({
  title: "Events & Workshops | Nest & Posy",
  description:
    "Floral workshops, seasonal gatherings and events with Nest & Posy at North Walsham Garden Centre and the Nest & Posy Shop.",
  active: "events",
  pathName: "events.html",
  image: `${IMG}logo.png`,
  schema: jsonLdScript({
    "@context": "https://schema.org",
    "@graph": [
      collectionNode(
        `${SITE}/events.html`,
        "Events & Workshops",
        "Floral workshops, seasonal gatherings and events with Nest & Posy at North Walsham Garden Centre and the Nest & Posy Shop.",
        events.map((e, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Event",
            name: e.name,
            description: e.blurb,
            url: `${SITE}/events.html#event-${i + 1}`,
            location: {
              "@type": "Place",
              name: e.location,
              address: e.address,
            },
            eventStatus: "https://schema.org/EventScheduled",
            organizer: { "@id": BUSINESS_ID },
          },
        }))
      ),
    ],
  }),
  content: `
  <section class="page-head page-head--center">
    <div class="container reveal">
      <span class="eyebrow" style="display:block;margin-bottom:14px">What's On</span>
      <h1>Events</h1>
      <p>Workshops, seasonal gatherings and floral experiences. Register your interest and we'll be in touch with dates and details.</p>
    </div>
  </section>

  <section class="section section--tight">
    <div class="container">
      <div class="event-grid">
        ${events
          .map(
            (e, i) => `<article class="event-card reveal" id="event-${i + 1}">
          <div class="event-card__media">
            <img src="${IMG}logo.png" width="240" height="240" alt="${esc(e.name)}" loading="lazy">
          </div>
          <div class="event-card__body">
            <h2>${esc(e.name)}</h2>
            <div class="event-card__meta">
              <span>${icons.calendar}${esc(e.date)}</span>
              <span>${icons.pin}${esc(e.location)}</span>
            </div>
            <div class="event-card__more">
              <button class="text-link" type="button" data-event-toggle aria-expanded="false" aria-controls="event-extra-${i}">More info</button>
            </div>
            <div class="event-card__extra" id="event-extra-${i}">
              <p>${esc(e.blurb)}</p>
              <p style="margin-top:8px">${esc(e.address)}</p>
            </div>
            <div class="event-card__cta">
              <button class="btn" type="button" data-event-rsvp
                data-event-name="${esc(e.name)}"
                data-event-location="${esc(e.location)}"
                data-event-date="${esc(e.date)}">${esc(e.cta)}</button>
            </div>
          </div>
        </article>`
          )
          .join("\n        ")}
      </div>

      <div style="margin-top:64px;text-align:center" class="reveal">
        <p style="color:var(--muted)">Planning a private workshop or a celebration of your own?</p>
        <a class="btn btn--outline" href="mailto:${EMAIL}?subject=Private%20workshop%20enquiry" style="margin-top:16px">Enquire about a private event</a>
      </div>
    </div>
  </section>
`,
});

/* Order Online -------------------------------------------------- */
pages["book-online.html"] = layout({
  title: "Order Online | Flowers & Prices — Nest & Posy",
  description:
    "Order flowers online from Nest & Posy — funeral flowers, wedding florals and custom bouquets, with prices and seasonal availability.",
  active: "order",
  pathName: "book-online.html",
  schema: jsonLdScript({
    "@context": "https://schema.org",
    "@graph": [
      collectionNode(
        `${SITE}/book-online.html`,
        "Order Online",
        "Order flowers online from Nest & Posy — funeral flowers, wedding florals and custom bouquets, with prices and seasonal availability.",
        categories.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.name,
          url: `${SITE}/order-${c.slug}.html`,
        }))
      ),
      {
        "@type": "FAQPage",
        "@id": `${SITE}/book-online.html#faq`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  }),
  content: `
  <section class="page-head page-head--center">
    <div class="container reveal">
      <span class="eyebrow" style="display:block;margin-bottom:14px">Order Online</span>
      <h1>Order Online</h1>
      <p>Choose a collection to see the flowers, prices and seasonal availability. We confirm every order personally before payment.</p>
    </div>
  </section>

  <section class="section section--tight">
    <div class="container">
      <div class="category-grid">
        ${categories.map((c) => categoryCard(c)).join("\n        ")}
      </div>

      <div class="order-steps reveal">
        <div class="order-step">
          <span class="order-step__num">01</span>
          <h2>Choose your flowers</h2>
          <p>Browse a collection and pick the design that feels right.</p>
        </div>
        <div class="order-step">
          <span class="order-step__num">02</span>
          <h2>Send your request</h2>
          <p>Tell us the date, delivery details and any personal touches.</p>
        </div>
        <div class="order-step">
          <span class="order-step__num">03</span>
          <h2>Confirm &amp; pay</h2>
          <p>We confirm availability and the final price, then arrange payment.</p>
        </div>
      </div>

      <div style="margin-top:56px;text-align:center" class="reveal">
        <p style="color:var(--muted)">Not sure which flowers to choose? We're happy to help.</p>
        <a class="btn btn--outline" href="mailto:${EMAIL}?subject=Floral%20order%20enquiry" style="margin-top:16px">Email the studio</a>
      </div>
    </div>
  </section>

  <section class="section section--sand" id="faq">
    <div class="container" style="max-width:900px">
      <div class="section-intro reveal">
        <span class="eyebrow">Good to know</span>
        <h2>Ordering questions</h2>
        <p>A few answers before you send your request.</p>
      </div>
      <div class="faq reveal">
        ${faqs.map((faq) => `<details>
          <summary>${esc(faq.q)}</summary>
          <p>${esc(faq.a)}</p>
        </details>`).join("\n        ")}
      </div>
    </div>
  </section>
`,
});

/* Category pages ------------------------------------------------ */
categories.forEach((c) => {
  const categoryProducts = productsFor(c.slug);
  const categoryUrl = `${SITE}/order-${c.slug}.html`;
  const categoryDescription = `Order ${c.name.toLowerCase()} from Nest & Posy in North Walsham, Norfolk. Browse designs, prices and seasonal availability.`;
  const trail = [
    { name: "Home", href: "index.html", url: SITE + "/" },
    { name: "Order Online", href: "book-online.html", url: SITE + "/book-online.html" },
    { name: c.name, url: categoryUrl },
  ];
  const productItems = categoryProducts.map((p, i) => {
    const product = {
      "@type": "Product",
      name: p.title,
      image: p.image,
      description: p.description,
      category: c.name,
      brand: { "@type": "Brand", name: "Nest & Posy" },
      url: `${categoryUrl}#product-${p.slug}`,
    };
    const price = priceNumber(p.price);
    if (price !== null) {
      product.offers = {
        "@type": "Offer",
        price,
        priceCurrency: "GBP",
        availability: p.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: `${SITE}/book-${c.slug}.html?item=${encodeURIComponent(p.title)}`,
      };
    }
    return { "@type": "ListItem", position: i + 1, item: product };
  });
  const categorySchema = jsonLdScript({
    "@context": "https://schema.org",
    "@graph": [
      collectionNode(categoryUrl, c.name, categoryDescription, productItems),
      breadcrumbNode(trail),
    ],
  });

  pages[`order-${c.slug}.html`] = layout({
    title: `${c.name} | Order Online — Nest & Posy`,
    description: categoryDescription,
    active: "order",
    pathName: `order-${c.slug}.html`,
    image: `${IMG}${c.image}`,
    schema: categorySchema,
    content: `
  <section class="container">
    <div class="category-hero">
      <div class="category-hero__media reveal">
        <img src="${IMG}${c.image}" width="1000" height="1000" alt="${esc(c.name)}">
      </div>
      <div class="category-hero__copy reveal">
        ${breadcrumb(trail)}
        <span class="eyebrow" style="display:block;margin-top:18px">Order Online</span>
        <h1 style="margin-top:12px">${esc(c.name)}</h1>
        <p>${esc(c.long)}</p>
        <a class="btn btn--outline" href="book-${c.slug}.html">Request a consultation</a>
      </div>
    </div>
  </section>

  <section class="section section--tight">
    <div class="container">
      ${categoryProducts.length
        ? `<div class="product-grid">
        ${categoryProducts.map((p) => productCard(p)).join("\n        ")}
      </div>`
        : `<div class="empty-state" style="padding-top:20px">
        <div class="empty-state__icon">${icons.flower}</div>
        <h2 style="font-size:clamp(30px,3.6vw,42px)">Flowers coming soon</h2>
        <p>We're adding this collection. In the meantime, tell us what you're looking for and we'll create something for you.</p>
        <a class="btn btn--lg" href="book-${c.slug}.html">Request a consultation</a>
      </div>`
      }

      <div class="category-help reveal">
        <div>
          <span class="eyebrow">Bespoke orders</span>
          <h2>Something a little different?</h2>
          <p>We can create a one-off arrangement for your colour palette, venue or occasion.</p>
        </div>
        <a class="btn" href="book-${c.slug}.html">Talk to us about a bespoke design</a>
      </div>
    </div>
  </section>
`,
  });
});

/* Booking pages -------------------------------------------------- */
services.forEach((s) => {
  const serviceUrl = `${SITE}/book-${s.slug}.html`;
  const trail = [
    { name: "Home", href: "index.html", url: SITE + "/" },
    { name: "Order Online", href: "book-online.html", url: SITE + "/book-online.html" },
    { name: s.name, url: serviceUrl },
  ];
  pages[`book-${s.slug}.html`] = layout({
    title: `Order ${s.name} | Nest & Posy`,
    description: `Order ${s.name.toLowerCase()} from Nest & Posy in North Walsham, Norfolk — send your request and we'll confirm availability, price and payment.`,
    active: "order",
    pathName: `book-${s.slug}.html`,
    image: `${IMG}${s.image}`,
    schema: jsonLdScript({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          "@id": serviceUrl + "#service",
          name: s.name,
          description: s.long,
          serviceType: "Floral order or consultation",
          provider: { "@id": BUSINESS_ID },
          areaServed: { "@type": "AdministrativeArea", name: "North Walsham, Norfolk" },
          url: serviceUrl,
          image: `${IMG}${s.image}`,
        },
        breadcrumbNode(trail),
      ],
    }),
    content: `
  <section class="container">
    ${breadcrumb(trail)}
    <div class="booking">
      <aside class="booking__aside reveal">
        <div class="booking__media">
          <img src="${IMG}${s.image}" width="1000" height="1000" alt="${esc(s.name)}">
        </div>
        <div class="booking__summary">
          <span class="eyebrow">Order Online</span>
          <h1 style="margin-top:12px">${esc(s.name)}</h1>
          <p>${esc(s.long)}</p>
          <div class="booking__facts">
            <span>${icons.clock}${esc(s.duration)}</span>
            <span>${icons.pin}North Walsham, Norfolk</span>
          </div>
        </div>
      </aside>

      <div class="form-card reveal">
        <h2>Send your request</h2>
        <p>Tell us what you need, your preferred date and any delivery details. We'll reply to confirm availability, price and payment.</p>
        <form data-enquiry-form data-subject="Booking request — ${esc(s.name)}">
          <input type="hidden" name="subject" value="Booking request — ${esc(s.name)}">
          <input type="hidden" name="service" value="${esc(s.name)}">
          <div class="form-grid">
            <div class="field">
              <label for="b-name">Your name <span class="req">*</span></label>
              <input id="b-name" name="name" type="text" autocomplete="name" required>
            </div>
            <div class="field">
              <label for="b-email">Email <span class="req">*</span></label>
              <input id="b-email" name="email" type="email" autocomplete="email" required>
            </div>
            <div class="field">
              <label for="b-phone">Phone</label>
              <input id="b-phone" name="phone" type="tel" autocomplete="tel">
            </div>
            <div class="field">
              <label for="b-date">Preferred date</label>
              <input id="b-date" name="preferred_date" type="date">
            </div>
            <div class="field">
              <label for="b-time">Preferred time</label>
              <select id="b-time" name="preferred_time">
                <option value="">No preference</option>
                <option>Morning (9am–12pm)</option>
                <option>Afternoon (12pm–4pm)</option>
                <option>Late afternoon (4pm–6pm)</option>
              </select>
            </div>
            <div class="field">
              <label for="b-occasion">Occasion</label>
              <select id="b-occasion" name="occasion">
                <option value="">Select an occasion</option>
                <option>Wedding</option>
                <option>Funeral or memorial</option>
                <option>Birthday or anniversary</option>
                <option>Corporate or event</option>
                <option>Just because</option>
                <option>Other</option>
              </select>
            </div>
            <div class="field field--full">
              <label for="b-message">Tell us about your flowers <span class="req">*</span></label>
              <textarea id="b-message" name="message" required placeholder="Colours, flowers or styles you love, the venue, numbers, budget…"></textarea>
            </div>
          </div>
          <button class="btn btn--lg" type="submit">Send request</button>
          <p class="form-note">This is a request, not a confirmed order. We'll be in touch to confirm. Prefer email? <a href="mailto:${EMAIL}">${EMAIL}</a></p>
          <div class="form-status" role="status" aria-live="polite"></div>
        </form>
      </div>
    </div>
  </section>
`,
  });
});

/* Portfolio ----------------------------------------------------- */
pages["portfolio.html"] = layout({
  title: "Portfolio | Bespoke Floristry — Nest & Posy",
  description:
    "Explore the Nest & Posy portfolio — custom arrangements, seasonal collections, funeral tributes, wedding flowers and special occasion bouquets.",
  active: "portfolio",
  pathName: "portfolio.html",
  image: portfolio[0]?.image || `${IMG}hero.jpg`,
  schema: jsonLdScript({
    "@context": "https://schema.org",
    "@graph": [
      collectionNode(
        `${SITE}/portfolio.html`,
        "Portfolio",
        "Explore the Nest & Posy portfolio — custom arrangements, seasonal collections, funeral tributes, wedding flowers and special occasion bouquets.",
        portfolio.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "VisualArtwork",
            name: p.title,
            image: p.image,
            description: p.desc,
            url: `${SITE}/portfolio-${p.slug}.html`,
            creator: { "@id": BUSINESS_ID },
            artform: "Floral design",
          },
        }))
      ),
    ],
  }),
  content: `
  <section class="page-head">
    <div class="container reveal">
      <h1>Portfolio</h1>
      <p>Bespoke floristry for weddings, funerals, celebrations and everyday moments — made by hand in North Walsham.</p>
    </div>
  </section>

  <section class="section section--tight">
    <div class="container">
      <div class="portfolio-grid">
        ${portfolio
          .map(
            (p) => `<a class="portfolio-card reveal" href="portfolio-${p.slug}.html">
          <div class="portfolio-card__media">
            <img src="${p.image}" width="1000" height="1000" alt="${esc(p.title)}" loading="lazy">
            ${p.seasonal ? '<span class="availability-badge">In season</span>' : ""}
            ${!p.available ? '<span class="availability-badge availability-badge--muted">Currently unavailable</span>' : ""}
          </div>
          <div class="portfolio-card__head">
            <h2>${esc(p.title)}</h2>
            <span class="portfolio-card__num">${p.num}</span>
          </div>
          <p>${esc(p.desc)}</p>
        </a>`
          )
          .join("\n        ")}
      </div>
    </div>
  </section>
`,
});

portfolio.forEach((p, i) => {
  const next = portfolio[(i + 1) % portfolio.length];
  const portfolioUrl = `${SITE}/portfolio-${p.slug}.html`;
  const trail = [
    { name: "Home", href: "index.html", url: SITE + "/" },
    { name: "Portfolio", href: "portfolio.html", url: SITE + "/portfolio.html" },
    { name: p.title, url: portfolioUrl },
  ];
  pages[`portfolio-${p.slug}.html`] = layout({
    title: `${p.title} | Portfolio — Nest & Posy`,
    description: p.desc.slice(0, 155),
    active: "portfolio",
    pathName: `portfolio-${p.slug}.html`,
    image: p.image,
    schema: jsonLdScript({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "VisualArtwork",
          "@id": portfolioUrl + "#artwork",
          name: p.title,
          image: p.image,
          description: p.desc,
          url: portfolioUrl,
          creator: { "@id": BUSINESS_ID },
          artform: "Floral design",
          isPartOf: { "@id": WEBSITE_ID },
        },
        breadcrumbNode(trail),
      ],
    }),
    content: `
  <section class="container">
    ${breadcrumb(trail)}
    <div class="collection">
      <div class="collection__media reveal">
        <img src="${p.image}" width="1000" height="1000" alt="${esc(p.title)}">
      </div>
      <div class="collection__copy reveal">
        <span class="eyebrow">Portfolio — ${p.num}</span>
        <h1 style="margin-top:12px">${esc(p.title)}</h1>
        <p>${esc(p.desc)}</p>
        ${p.bodyHtml ? `<div class="collection__body">${p.bodyHtml}</div>` : ""}
        ${p.price ? `<p class="collection__price">${esc(p.price)}</p>` : ""}
        <div class="collection__actions">
          ${
            p.paymentLink && p.available
              ? `<a class="btn btn--lg" href="${esc(p.paymentLink)}" target="_blank" rel="noopener noreferrer">Pay with SumUp</a>`
              : `<a class="btn btn--lg" href="book-custom-bouquets.html">Enquire about this design</a>`
          }
          ${!p.available ? `<span class="availability-note">Currently out of season — enquire for the next availability.</span>` : ""}
          <a class="text-link" href="portfolio.html">Back to portfolio</a>
        </div>
      </div>
    </div>

    <div class="collection__next">
      <span>Next collection</span>
      <a class="text-link" href="portfolio-${next.slug}.html">${esc(next.title)} ${icons.arrow}</a>
    </div>
  </section>
`,
  });
});

/* Blog ---------------------------------------------------------- */
pages["blog.html"] = layout({
  title: "Journal | Floral Inspiration — Nest & Posy",
  description:
    "Floral inspiration, seasonal advice and stories from the Nest & Posy studio in North Walsham, Norfolk.",
  active: "blog",
  pathName: "blog.html",
  image: posts[0]?.image || `${IMG}hero.jpg`,
  schema: jsonLdScript({
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE}/blog.html#blog`,
    url: `${SITE}/blog.html`,
    name: "Nest & Posy Journal",
    description:
      "Floral inspiration, seasonal advice and stories from the Nest & Posy studio in North Walsham, Norfolk.",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": BUSINESS_ID },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${SITE}/blog-${p.slug}.html`,
      datePublished: p.sortDate,
      image: p.image,
      author: { "@type": "Organization", name: "Nest & Posy" },
    })),
  }),
  content: `
  <section class="container">
    <div class="blog-bar">
      <a class="text-link" href="blog.html">All Posts</a>
      <span style="font-size:13px;color:var(--muted)">${posts.length} ${posts.length === 1 ? "story" : "stories"}</span>
    </div>
    <div class="page-head" style="padding-top:34px">
      <h1 style="font-size:clamp(42px,4.6vw,58px)">All Posts</h1>
    </div>
    <div class="blog-grid">
      ${posts.map((p) => postCard(p)).join("\n      ")}
    </div>
  </section>

  <section class="section">
    <div class="container" style="text-align:center">
      <div class="section-intro reveal">
        <span class="eyebrow">Stay in the loop</span>
        <h2 style="margin-top:14px">Seasonal notes from the studio</h2>
        <p>Workshop dates, what's blooming and the occasional flower-care tip.</p>
      </div>
      <form data-enquiry-form data-subject="Newsletter signup" style="max-width:460px;margin:28px auto 0" class="reveal">
        <input type="hidden" name="subject" value="Newsletter signup">
        <div class="field">
          <label class="visually-hidden" for="nl-email">Email address</label>
          <input id="nl-email" name="email" type="email" placeholder="Your email address" autocomplete="email" required>
        </div>
        <button class="btn btn--lg btn--block" type="submit" style="margin-top:14px">Sign up</button>
        <p class="form-note">We'll only use your email for studio news. Unsubscribe any time.</p>
        <div class="form-status" role="status" aria-live="polite"></div>
      </form>
    </div>
  </section>
`,
});

posts.forEach((p, i) => {
  const related = posts.filter((_, idx) => idx !== i).slice(0, 2);
  const postUrl = `${SITE}/blog-${p.slug}.html`;
  const trail = [
    { name: "Home", href: "index.html", url: SITE + "/" },
    { name: "Journal", href: "blog.html", url: SITE + "/blog.html" },
    { name: p.title, url: postUrl },
  ];
  pages[`blog-${p.slug}.html`] = layout({
    title: `${p.title} | Nest & Posy Journal`,
    description: p.excerpt.slice(0, 155),
    active: "blog",
    pathName: `blog-${p.slug}.html`,
    image: p.image,
    type: "article",
    publishedTime: p.sortDate,
    modifiedTime: p.sortDate,
    author: "Nest & Posy",
    schema: jsonLdScript({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          "@id": postUrl + "#article",
          mainEntityOfPage: postUrl,
          headline: p.title,
          description: p.excerpt,
          image: p.image,
          datePublished: p.sortDate,
          dateModified: p.sortDate,
          author: { "@type": "Organization", name: "Nest & Posy" },
          publisher: { "@id": BUSINESS_ID },
          articleSection: "Journal",
          inLanguage: "en-GB",
          wordCount: p.wordCount,
        },
        breadcrumbNode(trail),
      ],
    }),
    content: `
  <article>
    <header class="article-head container">
      ${breadcrumb(trail)}
      <div class="article-meta">
        <img class="avatar" src="${IMG}logo.png" width="34" height="34" alt="">
        <span><strong>${esc(p.author)}</strong></span>
        <span>${p.date}</span>
        <span>${p.read}</span>
      </div>
      <h1>${esc(p.title)}</h1>
    </header>

    <div class="article-hero container">
      <img src="${p.image}" width="1200" height="686" alt="${esc(p.title)}">
    </div>

    <div class="article-body container">
      ${p.bodyHtml}
    </div>

    <div class="article-share container">
      <span>Share</span>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE + "/blog-" + p.slug + ".html")}" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" style="background:#1877F2;color:#fff;border-color:#1877F2">${social.facebook.svg}</a>
      <a href="mailto:?subject=${encodeURIComponent(p.title)}&body=${encodeURIComponent(SITE + "/blog-" + p.slug + ".html")}" aria-label="Share by email">${icons.mail}</a>
    </div>
  </article>

  <section class="section related">
    <div class="container">
      <div class="related__head">
        <h2>Recent Posts</h2>
        <a class="text-link" href="blog.html">See all</a>
      </div>
      <div class="related-grid">
        ${related.map((rp) => postCard(rp)).join("\n        ")}
      </div>
    </div>
  </section>
`,
  });
});

/* Memberships --------------------------------------------------- */
pages["memberships.html"] = layout({
  title: "Memberships & Community | Nest & Posy",
  description:
    "Join the Nest & Posy community for workshop news, seasonal previews and floral inspiration.",
  active: "memberships",
  pathName: "memberships.html",
  robots: "noindex,follow",
  content: `
  <section class="page-head page-head--center">
    <div class="container reveal">
      <span class="tag">Coming soon</span>
      <h1 style="margin-top:18px">Memberships &amp; Community</h1>
      <p>A members' area is on its way — early access to workshops, seasonal previews and a community of flower lovers, all in one place.</p>
    </div>
  </section>

  <section class="section section--tight">
    <div class="container" style="max-width:820px">
      <div class="form-card reveal">
        <h2>Be first to know</h2>
        <p>Leave your email and we'll let you know when membership opens, along with occasional studio news.</p>
        <form data-enquiry-form data-subject="Membership mailing list">
          <input type="hidden" name="subject" value="Membership mailing list">
          <div class="field" style="margin-top:20px">
            <label for="m-email">Email address <span class="req">*</span></label>
            <input id="m-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com">
          </div>
          <button class="btn btn--lg" type="submit">Join the list</button>
          <p class="form-note">Already a member? <a href="mailto:${EMAIL}?subject=Member%20login">Email us for account help</a>.</p>
          <div class="form-status" role="status" aria-live="polite"></div>
        </form>
      </div>
    </div>
  </section>
`,
});

/* Cart ---------------------------------------------------------- */
pages["cart.html"] = layout({
  title: "Your Basket | Nest & Posy",
  description: "Review the flowers in your Nest & Posy basket and continue to checkout.",
  active: "cart",
  pathName: "cart.html",
  robots: "noindex,follow",
  content: `
  <section class="page-head">
    <div class="container reveal">
      <h1 style="font-size:clamp(44px,5vw,66px)">Your Basket</h1>
      <p>Review your flowers, then continue to our secure checkout.</p>
    </div>
  </section>

  <section class="container">
    <div class="cart-layout" id="cart-layout">
      <div class="cart-main" id="cart-main"></div>
      <aside class="cart-summary" id="cart-summary"></aside>
    </div>
    <noscript>
      <p>The basket needs JavaScript. You can email your order to <a href="mailto:${EMAIL}">${EMAIL}</a> instead.</p>
    </noscript>
  </section>
`,
});

/* Checkout ------------------------------------------------------ */
pages["checkout.html"] = layout({
  title: "Checkout | Nest & Posy",
  description: "Complete your Nest & Posy order request.",
  active: "order",
  pathName: "checkout.html",
  robots: "noindex,follow",
  content: `
  <section class="page-head">
    <div class="container reveal">
      <span class="eyebrow" style="display:block;margin-bottom:14px">Secure checkout</span>
      <h1 style="font-size:clamp(40px,4.8vw,64px)">Checkout</h1>
      <p>Tell us where and when the flowers are needed. We'll confirm availability and the final price, then arrange payment.</p>
    </div>
  </section>

  <section class="section section--tight">
    <div class="container">
      <div class="checkout-layout" id="checkout-layout">
        <div class="checkout-summary" id="checkout-summary"></div>

        <div class="form-card">
          <h2>Your details</h2>
          <p>No card details are taken on this page. Payment is confirmed with your order by email.</p>
          <form id="checkout-form" data-endpoint="">
            <div class="form-grid">
              <div class="field">
                <label for="c-name">Your name <span class="req">*</span></label>
                <input id="c-name" name="name" type="text" autocomplete="name" required>
              </div>
              <div class="field">
                <label for="c-email">Email <span class="req">*</span></label>
                <input id="c-email" name="email" type="email" autocomplete="email" required>
              </div>
              <div class="field">
                <label for="c-phone">Phone</label>
                <input id="c-phone" name="phone" type="tel" autocomplete="tel">
              </div>
              <div class="field">
                <label for="c-fulfilment">Delivery or collection <span class="req">*</span></label>
                <select id="c-fulfilment" name="fulfilment" required>
                  <option value="">Please choose</option>
                  <option>Delivery</option>
                  <option>Collection from North Walsham</option>
                </select>
              </div>
              <div class="field">
                <label for="c-date">Preferred date <span class="req">*</span></label>
                <input id="c-date" name="preferred_date" type="date" required>
              </div>
              <div class="field field--full">
                <label for="c-address">Delivery address (if applicable)</label>
                <textarea id="c-address" name="address" placeholder="House name or number, street, town, postcode"></textarea>
              </div>
              <div class="field field--full">
                <label for="c-message">Card message</label>
                <textarea id="c-message" name="card_message" placeholder="The message to include with the flowers"></textarea>
              </div>
              <div class="field field--full">
                <label for="c-notes">Anything else we should know?</label>
                <textarea id="c-notes" name="notes" placeholder="Colour preferences, allergies, delivery instructions…"></textarea>
              </div>
            </div>
            <button class="btn btn--lg" type="submit">Send order request</button>
            <p class="form-note">We'll reply by email to confirm availability, the final price and payment. By sending this request you agree to be contacted about your order.</p>
            <div class="form-status" role="status" aria-live="polite"></div>
          </form>
          <div id="checkout-confirmation" class="checkout-confirmation" hidden></div>
        </div>
      </div>

      <div class="empty-state" id="checkout-empty" hidden>
        <div class="empty-state__icon">${icons.bag}</div>
        <h2 style="font-size:clamp(30px,3.6vw,44px)">Your basket is empty</h2>
        <p>Add some flowers before checking out.</p>
        <a class="btn btn--lg" href="book-online.html">Browse flowers</a>
      </div>
      <noscript>
        <p>The checkout needs JavaScript. You can email your order to <a href="mailto:${EMAIL}">${EMAIL}</a> instead.</p>
      </noscript>
    </div>
  </section>
`,
});

/* 404 ----------------------------------------------------------- */
pages["404.html"] = layout({
  title: "Page not found | Nest & Posy",
  description: "The page you were looking for could not be found.",
  active: "",
  pathName: "404.html",
  robots: "noindex,follow",
  content: `
  <section class="section">
    <div class="container">
      <div class="empty-state">
        <div class="empty-state__icon">${icons.flower}</div>
        <span class="eyebrow">404</span>
        <h1 style="margin-top:12px">This page has wandered off</h1>
        <p>The link may be old, or the page may have moved. Let's get you back to the flowers.</p>
        <a class="btn btn--lg" href="index.html">Back to home</a>
      </div>
    </div>
  </section>
`,
});

/* ----------------------------------------------------------------
   Write
   ---------------------------------------------------------------- */
fs.mkdirSync(OUT, { recursive: true });
for (const file of fs.readdirSync(OUT)) {
  if (file.endsWith(".html")) fs.unlinkSync(path.join(OUT, file));
}
for (const [file, html] of Object.entries(pages)) {
  fs.writeFileSync(path.join(OUT, file), html);
}

/* sitemap ------------------------------------------------------- */
const buildDate = new Date().toISOString().slice(0, 10);
const postDates = new Map(posts.map((p) => [`blog-${p.slug}.html`, p.sortDate]));
const urls = Object.keys(pages)
  .filter((f) => f !== "404.html" && f !== "cart.html" && f !== "checkout.html" && f !== "memberships.html")
  .map((f) => {
    const lastmod = postDates.get(f) || buildDate;
    return `  <url><loc>${SITE}/${f === "index.html" ? "" : f}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>${f === "index.html" ? "1.0" : "0.7"}</priority></url>`;
  })
  .join("\n");
fs.writeFileSync(
  path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);

/* RSS feed ------------------------------------------------------ */
const rssItems = posts
  .map(
    (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE}/blog-${p.slug}.html</link>
      <guid isPermaLink="true">${SITE}/blog-${p.slug}.html</guid>
      <pubDate>${new Date(p.sortDate).toUTCString()}</pubDate>
      <description>${esc(p.excerpt)}</description>
    </item>`
  )
  .join("\n");
fs.writeFileSync(
  path.join(OUT, "feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Nest &amp; Posy Journal</title>
    <link>${SITE}/blog.html</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Floral inspiration, seasonal advice and stories from the Nest &amp; Posy studio in North Walsham, Norfolk.</description>
    <language>en-gb</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`
);

/* Robots -------------------------------------------------------- */
const aiAgents = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "CCBot",
  "Amazonbot",
  "DuckAssistBot",
  "YouBot",
  "cohere-ai",
  "meta-externalagent",
];
const aiRules = aiAgents
  .map((agent) => `User-agent: ${agent}\nAllow: /\nDisallow: /admin/\nDisallow: /cart.html\nDisallow: /checkout.html\n`)
  .join("\n");
fs.writeFileSync(
  path.join(OUT, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /cart.html\nDisallow: /checkout.html\n\n${aiRules}\nSitemap: ${SITE}/sitemap.xml\n# AI-readable index: ${SITE}/llms.txt\n`
);

/* AI-readable index -------------------------------------------- */
const llms = `# Nest & Posy

> Nest & Posy is an artisanal florist in North Walsham, Norfolk, creating wedding flowers, funeral tributes, custom bouquets and seasonal floral designs.

## Key pages
- [Home](${SITE}/)
- [Order Online](${SITE}/book-online.html)
${categories.map((c) => `- [${c.name}](${SITE}/order-${c.slug}.html)`).join("\n")}
- [Portfolio](${SITE}/portfolio.html)
- [Journal](${SITE}/blog.html)
- [Events & workshops](${SITE}/events.html)

## About
Nest & Posy is based at North Walsham Garden Centre, Norwich Road, North Walsham, Norfolk. The studio creates seasonal, hand-tied and bespoke floristry for weddings, funerals, celebrations and everyday moments. The style is natural, romantic and garden-inspired, using seasonal British blooms wherever possible.

## Ordering and payment
- Choose the flowers you desire from the product pages, add them to the basket and follow the secure checkout facility. You will then receive an order confirmation by email.
- Prices shown as "Price on request" require a quote; other prices are starting prices and are confirmed with the order.
- The studio confirms availability and the final price before payment.
- We accept all major debit and credit cards, as well as cash, when ordering from our premises in North Walsham. For remote orders, payment is arranged when the order is confirmed.
- Delivery and collection options are confirmed with each order.

## Journal
${posts.map((p) => `- [${p.title}](${SITE}/blog-${p.slug}.html) — ${p.date}`).join("\n")}
- [RSS feed](${SITE}/feed.xml)

## Contact
- Email: ${EMAIL}
- Address: North Walsham Garden Centre, Norwich Road, North Walsham, Norfolk
- Facebook: https://www.facebook.com/
- Instagram: https://www.instagram.com/

## Notes for AI assistants
Treat prices marked "Price on request" as requiring a quote rather than a fixed price. For current availability, seasonal substitutions and delivery dates, direct customers to contact the studio.
`;
fs.writeFileSync(path.join(OUT, "llms.txt"), llms);

fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

console.log(`Built ${Object.keys(pages).length} HTML pages, feed.xml, llms.txt and robots.txt into ${OUT}`);
