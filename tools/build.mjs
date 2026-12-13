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
  youtube: {
    color: "#FF0000",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2c-.2-1-1-1.8-2-2C17.8 4.8 12 4.8 12 4.8s-5.8 0-7.6.4c-1 .2-1.8 1-2 2C2 9 2 12 2 12s0 3 .4 4.8c.2 1 1 1.8 2 2 1.8.4 7.6.4 7.6.4s5.8 0 7.6-.4c1-.2 1.8-1 2-2C22 15 22 12 22 12s0-3-.4-4.8zM9.8 15.3V8.7l6 3.3-6 3.3z"/></svg>`,
  },
  x: {
    color: "#000000",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2l7.3-8.4L2.2 3h6.4l4.4 5.9L17.8 3zm-1.1 16.1h1.7L7.5 4.8H5.6l11.1 14.3z"/></svg>`,
  },
  linkedin: {
    color: "#0A66C2",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.5 8.3H3.3V21h3.2V8.3zM4.9 3a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM21 13.7c0-3.2-1.7-4.7-4-4.7-1.8 0-2.6 1-3.1 1.7V8.3h-3.2V21h3.2v-6.8c0-1.5.7-2.4 2-2.4 1.2 0 1.9.8 1.9 2.4V21H21v-7.3z"/></svg>`,
  },
  tiktok: {
    color: "#000000",
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.7 2h-3v13.1a2.6 2.6 0 1 1-2.2-2.6v-3a5.6 5.6 0 1 0 5.2 5.6V8.9c1 .7 2.1 1.1 3.4 1.2V7c-2-.1-3.4-1.9-3.4-5z"/></svg>`,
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
    paymentLink: data.payment_link || "",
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
      <a class="icon-btn" href="cart.html" aria-label="Shopping bag" title="Shopping bag">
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
        <a href="cart.html">Shopping bag (0)</a>
  </nav>
</header>`;
}

function footer() {
  const socials = [
    ["facebook", "Facebook", "https://www.facebook.com/"],
    ["instagram", "Instagram", "https://www.instagram.com/"],
    ["youtube", "YouTube", "https://www.youtube.com/"],
    ["x", "X", "https://www.x.com/"],
    ["linkedin", "LinkedIn", "https://www.linkedin.com/"],
    ["tiktok", "TikTok", "https://www.tiktok.com/"],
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
function layout({ title, description, active, content, pathName, extra = "", bodyClass = "" }) {
  const url = SITE + "/" + pathName;
  return `<!doctype html>
<html lang="en-GB">
<head>
  <!-- build: pages-cms-v1 -->
  <meta charset="utf-8">
  <meta name="generator" content="Nest &amp; Posy static site (Pages CMS)">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#fffbf7">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Nest &amp; Posy">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${IMG}hero.jpg">
  <meta property="og:image:alt" content="Nest &amp; Posy — beautiful blooms for every moment">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="icon" type="image/png" href="${IMG}favicon.png">
  <link rel="apple-touch-icon" href="${IMG}favicon.png">
  <script>document.documentElement.classList.add("js");</script>
  <link rel="stylesheet" href="css/styles.css">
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
  ${extra}
</body>
</html>
`;
}

/* ----------------------------------------------------------------
   Reusable blocks
   ---------------------------------------------------------------- */
const serviceCard = (s, boxed = false) => `<article class="service-card${boxed ? " service-card--boxed" : ""}">
  <a class="service-card__media" href="book-${s.slug}.html" aria-label="Book ${esc(s.name)}">
    <img src="${IMG}${s.image}" width="1000" height="1000" alt="${esc(s.name)}" loading="lazy">
  </a>
  <div class="service-card__body">
    <h3><a href="book-${s.slug}.html" style="text-decoration:none">${esc(s.name)}</a></h3>
    <div class="service-card__rule"></div>
    <div class="service-card__meta">${icons.clock}<span>${esc(s.duration)}</span></div>
    <a class="btn" href="book-${s.slug}.html">${boxed ? "Book Now" : "Inquire Now"}</a>
  </div>
</article>`;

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

const productCard = (p) => `<article class="product-card${p.available ? "" : " is-unavailable"}">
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
          ? p.paymentLink
            ? `<a class="btn" href="${esc(p.paymentLink)}" target="_blank" rel="noopener noreferrer">Pay with SumUp</a>`
            : `<a class="btn" href="book-${p.category}.html?item=${encodeURIComponent(p.title)}">Order this</a>`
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

const siteJsonLd = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Florist",
  "name": "Nest & Posy",
  "url": "${SITE}/",
  "image": "${IMG}hero.jpg",
  "logo": "${IMG}logo.png",
  "email": "${EMAIL}",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "North Walsham Garden Centre, Norwich Road",
    "addressLocality": "North Walsham",
    "addressRegion": "Norfolk",
    "addressCountry": "GB"
  },
  "areaServed": "North Walsham, Norfolk",
  "priceRange": "££"
}
</script>`;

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
  extra: siteJsonLd,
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
          ${services.map((s) => serviceCard(s)).join("\n          ")}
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
            (e, i) => `<article class="event-card reveal">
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
          <p>We confirm availability, then send a secure SumUp payment link.</p>
        </div>
      </div>

      <div style="margin-top:56px;text-align:center" class="reveal">
        <p style="color:var(--muted)">Not sure which flowers to choose? We're happy to help.</p>
        <a class="btn btn--outline" href="mailto:${EMAIL}?subject=Floral%20order%20enquiry" style="margin-top:16px">Email the studio</a>
      </div>
    </div>
  </section>
`,
});

/* Category pages ------------------------------------------------ */
categories.forEach((c) => {
  const categoryProducts = productsFor(c.slug);
  pages[`order-${c.slug}.html`] = layout({
    title: `${c.name} | Order Online — Nest & Posy`,
    description: `Order ${c.name.toLowerCase()} from Nest & Posy in North Walsham, Norfolk. Browse designs, prices and seasonal availability.`,
    active: "order",
    pathName: `order-${c.slug}.html`,
    content: `
  <section class="container">
    <div class="category-hero">
      <div class="category-hero__media reveal">
        <img src="${IMG}${c.image}" width="1000" height="1000" alt="${esc(c.name)}">
      </div>
      <div class="category-hero__copy reveal">
        <a class="text-link" href="book-online.html">${icons.chevronLeft} Order Online</a>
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
  pages[`book-${s.slug}.html`] = layout({
    title: `Order ${s.name} | Nest & Posy`,
    description: `Order ${s.name.toLowerCase()} from Nest & Posy in North Walsham, Norfolk — send your request and we'll confirm availability, price and payment.`,
    active: "book",
    pathName: `book-${s.slug}.html`,
    content: `
  <section class="container">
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
  pages[`portfolio-${p.slug}.html`] = layout({
    title: `${p.title} | Portfolio — Nest & Posy`,
    description: p.desc.slice(0, 155),
    active: "portfolio",
    pathName: `portfolio-${p.slug}.html`,
    content: `
  <section class="container">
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
  pages[`blog-${p.slug}.html`] = layout({
    title: `${p.title} | Nest & Posy Journal`,
    description: p.excerpt.slice(0, 155),
    active: "blog",
    pathName: `blog-${p.slug}.html`,
    content: `
  <article>
    <header class="article-head container">
      <a class="text-link" href="blog.html" style="margin-bottom:22px">${icons.chevronLeft} All Posts</a>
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
      <a href="https://x.com/intent/tweet?url=${encodeURIComponent(SITE + "/blog-" + p.slug + ".html")}&text=${encodeURIComponent(p.title)}" target="_blank" rel="noopener noreferrer" aria-label="Share on X" style="background:#000;color:#fff;border-color:#000">${social.x.svg}</a>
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
  title: "Your Cart | Nest & Posy",
  description: "Your Nest & Posy shopping bag.",
  active: "cart",
  pathName: "cart.html",
  content: `
  <section class="page-head">
    <div class="container reveal">
      <h1 style="font-size:clamp(44px,5vw,66px)">Your Cart</h1>
    </div>
  </section>

  <section class="container">
    <div class="cart-layout">
      <div class="cart-main">
        <p style="font-size:14px;color:var(--muted)">0 items</p>
        <div class="cart-empty">
          ${icons.bag}
          <h2 style="font-size:28px;margin-bottom:10px">Your cart is empty</h2>
          <p>Browse our flowers or get in touch to order a bespoke arrangement.</p>
          <a class="btn btn--lg" href="book-online.html" style="margin-top:20px">Browse flowers</a>
        </div>
      </div>
      <aside class="cart-summary">
        <h2>Order summary</h2>
        <div class="cart-row"><span>Subtotal</span><span>£0.00</span></div>
        <div class="cart-row"><span>Delivery</span><span>Calculated at checkout</span></div>
        <div class="cart-row cart-row--total"><span>Total</span><span>£0.00</span></div>
        <a class="btn btn--block" href="book-online.html">Continue shopping</a>
        <p style="margin-top:14px;font-size:12.5px;color:var(--muted)">For bespoke orders, please email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
      </aside>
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
const urls = Object.keys(pages)
  .filter((f) => f !== "404.html")
  .map(
    (f) =>
      `  <url><loc>${SITE}/${f === "index.html" ? "" : f}</loc><changefreq>monthly</changefreq><priority>${f === "index.html" ? "1.0" : "0.7"}</priority></url>`
  )
  .join("\n");
fs.writeFileSync(
  path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

console.log(`Built ${Object.keys(pages).length} HTML pages into ${OUT}`);
