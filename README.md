# Nest & Posy — website & content studio

The **Nest & Posy** website: a fast static site rebuilt from Wix, with a browser-based content editor for James.

- Repository: **https://github.com/james-antcliffstone/nestandposy**
- Live domain: **https://nestandposy.co.uk**
- Content editor: **https://app.pagescms.org** (and `nestandposy.co.uk/admin` redirects there)
- Payments: cards/cash at the North Walsham premises, or arranged by email; SumUp links remain available for portfolio designs and future online card payments

---

## How publishing works

```
James edits in Pages CMS
        ↓  (saves a commit)
GitHub: main branch
        ↓  (GitHub Action: Build and publish site)
GitHub: deploy branch  ← the branch the web host should deploy
        ↓
https://nestandposy.co.uk
```

- `main` holds the source: content, build script, styles, images.
- Every save in Pages CMS commits to `main`.
- The GitHub Action runs `npm run build` and publishes the generated site to the `deploy` branch.
- The web host pulls `deploy`.

There is also a **Publish website** button in Pages CMS that re-runs the build manually.

### Important: the host must deploy the `deploy` branch

In your host's Git deployment settings, choose:

- Repository: `james-antcliffstone/nestandposy`
- Branch: **`deploy`**
- Deploy directory: your web root (`public_html`)

If the host only follows `main`, either change it to `deploy` or use the optional direct-upload workflow described in `.github/workflows/deploy-host.yml.example`.

The host also needs to pull automatically after each commit for James's saves to go live without a manual step. If it doesn't, click **Deploy now** in Purely, or add the FTP/SFTP workflow (GitHub Secrets) described below.

> **Known issue (Purely):** Purely has not always picked up the Action's push to `deploy` automatically. If a content change or design update does not appear live within a few minutes, open Purely → GitHub → **Deploy now**. The optional FTP/SFTP workflow removes this dependency.

---

## Setting up Pages CMS (one-time)

Pages CMS is the editing interface. It is free for this use.

1. Go to **https://app.pagescms.org** and sign in with the GitHub account that owns the repository (`james-antcliffstone`).
2. Install the **Pages CMS GitHub App** for the `nestandposy` repository (only that repository needs access).
3. Open the project. It reads `.pages.yml` automatically and shows these sections:
   - **Blog posts**
   - **Portfolio & seasonal designs**
   - **Order Online products**
   - **Events & workshops**
   - **Site settings**
4. James is the only editor — no collaborator invite is needed; he signs in with the account that owns the repository.

`nestandposy.co.uk/admin` simply redirects to Pages CMS. Anyone can open the redirect, but Pages CMS requires a login.

### What James can edit

| Section | What it controls |
| --- | --- |
| **Blog posts** | New/edit articles, cover image, date, summary, draft/publish |
| **Portfolio & seasonal designs** | Add a new design or seasonal collection, image, description, display order, "in season" and "available" flags, optional price and SumUp payment link |
| **Order Online products** | Add a product to Funeral Flowers, Wedding Florals or Custom Bouquets; set image, price, description, order and availability. Products appear in the basket checkout |
| **Events & workshops** | Add/remove workshops, date text, venue, address, RSVP/Buy Tickets label, details |
| **Site settings** | Studio email, seasonal announcement bar text/link |

Saving any of these commits to GitHub and triggers the build.

---

## SumUp payments

### Payment links after confirmation

This suits a florist's seasonal and bespoke orders, and needs no backend or API keys.

1. In the **SumUp Business App**, create a **Payment Link** for the agreed amount and description.
2. In Pages CMS, open the relevant **Portfolio & seasonal design**.
3. Paste the link into **SumUp payment link** and set the **Price** (e.g. `From £45`).
4. Save. The design shows a **Pay with SumUp** button; if the link is blank, it shows **Enquire about this design** instead.

For **Order Online products**, the new basket checkout sends the order to the studio. Payment is then confirmed by email — card or cash at the North Walsham premises, or a payment link for remote orders.

Prices are deliberately seeded as **Price on request** until real prices are entered in Pages CMS. The **Available to order** and **In season** toggles mark products/designs as seasonal or unavailable.

This avoids taking payment before you've confirmed availability, delivery date, substitutions and price.

### Basket and checkout (live now)

- Product cards have **Add to basket**; the basket is stored in the browser (`localStorage`).
- `/cart.html` shows quantities, removes items and calculates a subtotal. Products with no fixed price show **Price on request** and the total becomes **To be confirmed**.
- `/checkout.html` collects name, contact, delivery/collection, date, address and card message. It does not take card details.
- By default the order is composed as an email to `nestandposy@gmail.com`; the customer sends it and the studio replies with confirmation and payment details.
- To submit orders directly without the customer's email app, set `data-endpoint` on `#checkout-form` to a Formspree/FormSubmit/Web3Forms endpoint. The form already supports this.
- The checkout page and cart are `noindex` and excluded from the sitemap.

### Later: card payment at checkout

The basket and order checkout are in place; taking card payment inside that checkout is the remaining step. The realistic routes are:

- **WordPress + WooCommerce + the official SumUp WooCommerce plugin** — the simplest no-code full checkout, but it means moving the site to WordPress and maintaining it.
- **SumUp Online Payments API** — hosted checkout created by a server-side endpoint (PHP 8.2+ with the SumUp PHP SDK, or a serverless function), plus webhooks to confirm payment. More control, more code.

For either, SumUp will need:

- **Online Payments** enabled on the SumUp account (a card reader alone may not include it)
- Merchant code (`MC…`) and merchant country/currency (GBP)
- For the API: an API key (`sup_sk_…`) or OAuth client credentials — **store these server-side only; never put them in the site's HTML/JS, and don't email them**
- Product list and prices, delivery areas/charges, VAT status, returns/cancellation policy
- The email address that should receive order confirmation emails
- A backend/serverless host and an HTTPS webhook URL

Until then, payment links are the safe, working option.

---

## SEO and AI search

The site is built to be discoverable by search engines and AI assistants:

- Unique page titles, meta descriptions, canonical URLs, Open Graph and Twitter cards
- `en-GB` language, North Walsham/Norfolk local signals and a descriptive `Florist` entity
- JSON-LD for the business (`Florist`/`LocalBusiness`), `WebSite`, `WebPage`, `BreadcrumbList`, `CollectionPage`, `Product`/`Offer`, `BlogPosting`, `VisualArtwork`, `Service`, `FAQPage` and `Event`
- Visible breadcrumbs, product/price content and an ordering FAQ in plain HTML
- `sitemap.xml` with `lastmod`, `feed.xml` RSS, `llms.txt` and a `robots.txt` that explicitly allows major AI search crawlers
- `noindex` on the cart, checkout, memberships, 404 and admin; those areas are also disallowed in `robots.txt`
- Descriptive image alt text, lazy loading and no JavaScript-only content

**This does not guarantee Google rankings or that an AI will recommend the shop.** It makes the site eligible and easy to understand. Local visibility still depends on:

- A verified **Google Business Profile** with the right categories, opening hours, photos, services, posts and reviews
- **Reviews** from real customers
- Consistent **name, address and phone** everywhere — the site currently has the address and email but no public phone number
- Local citations and links (North Walsham Garden Centre, Norfolk directories, wedding and funeral directories, local press)
- Content that answers local searches, not only generic flower-care posts
- Google Search Console / Bing Webmaster Tools verification and sitemap submission
- Time, authority and citations — AI answers choose sources unpredictably and often favour established, well-cited businesses

Once real product prices are added, the product pages emit `Offer` data with GBP prices and availability; while a product says **Price on request**, no offer price is emitted because there is no fixed price to declare.

## Local development

```bash
npm install
npm run build
```

`npm run build` reads `content/` and writes the site into `public_html/`.

- **Do not hand-edit the HTML in `public_html/`** — it is generated and will be overwritten. Edit content in `content/`, page templates/layout in `tools/build.mjs`, or design in `public_html/css/styles.css`.
- To preview locally, images are referenced with the live domain (`https://nestandposy.co.uk/images/…`), so a plain local server will show the layout without photos. Use a local copy with relative image paths, or map `nestandposy.co.uk` to `127.0.0.1` in `/etc/hosts`.

### Project layout

```
content/
  posts/              blog articles (Markdown + front matter)
  portfolio/          portfolio & seasonal designs
  products/           Order Online products, categories and prices
  events/             workshops and events
  settings.yml        announcement bar and studio email
tools/build.mjs       static site generator
public_html/          generated site (also holds css/js/fonts/images)
  images/             site images + Pages CMS uploads
  js/shop.js          basket, cart and checkout
  checkout.html       basket checkout (generated, noindex)
  admin/index.html    redirect to the content editor
.pages.yml            Pages CMS editor configuration
.github/workflows/    build & publish automation
```

The build removes and regenerates the root `.html` files in `public_html/`, so deleting a post in Pages CMS removes its page on the next build.

---

## Repository access

The repository is owned by **james-antcliffstone**. For maintenance by Steve, add `steveantcliff` as a collaborator with **Write** access:

> James's repo → Settings → Collaborators → Add people → `steveantcliff` → Write.

That is what allows this machine to push the code and future changes.

---

## Notes on the Wix original

- The three original blog posts were converted to Markdown and are editable in Pages CMS.
- **Order Online** replaces the old Book Online menu item. The three collection pages (Funeral Flowers, Wedding Florals, Custom Bouquets) show products, images and prices.
- Products are seeded with **Price on request**; add real prices and SumUp links in Pages CMS.
- The **Add to basket → basket → checkout** flow is live. Checkout sends the order request to the studio by email (or a configured form endpoint), then the studio confirms availability, price and payment. Card payment at checkout is the next phase.
- Notifications have been removed from the site, header and CMS.
- The Memberships page is a "coming soon" mailing-list page, as the Wix version was blank.
- The original Wix booking was disabled; booking pages now submit a request and James confirms by email.
- All visitor-facing pages, links, images and blog content from the Wix site are included.

---

## Credits

- Photography and copy: Nest & Posy (from the Wix site)
- Fonts: Fraunces and Instrument Sans (Google Fonts, SIL Open Font License)
- CMS: [Pages CMS](https://pagescms.org) (MIT)
- Build: Node.js, static HTML/CSS/JS, no front-end framework
