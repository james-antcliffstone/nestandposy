# Nest & Posy — static website

A hand-built, static recreation of the **Nest & Posy** Wix site (florist, North Walsham, Norfolk). The pages, copy, images, typography and navigation are reproduced without Wix, using plain HTML, CSS and JavaScript.

- Live domain target: **https://nestandposy.co.uk**
- Images are referenced as **https://nestandposy.co.uk/images/…** as requested, and the files live in `public_html/images/`.
- No build step or server-side software is required to host the site.

---

## What's included

| Page | File |
| --- | --- |
| Home | `public_html/index.html` |
| Events & workshops | `public_html/events.html` |
| Book Online | `public_html/book-online.html` |
| Booking request — Funeral Flowers | `public_html/book-funeral-flowers.html` |
| Booking request — Wedding Florals | `public_html/book-wedding-florals.html` |
| Booking request — Custom Bouquets | `public_html/book-custom-bouquets.html` |
| Portfolio | `public_html/portfolio.html` |
| Portfolio collections (6) | `public_html/portfolio-*.html` |
| Journal / blog | `public_html/blog.html` |
| Journal posts (3) | `public_html/blog-*.html` |
| Notifications | `public_html/notifications.html` |
| Memberships & Community | `public_html/memberships.html` |
| Cart | `public_html/cart.html` |
| 404 | `public_html/404.html` |

Also included:

- `public_html/css/styles.css` — the complete design system
- `public_html/js/main.js` — navigation, lightbox, event registration, form handling
- `public_html/fonts/` — self-hosted Fraunces and Instrument Sans (the fonts used by the original site)
- `public_html/images/` — all imagery, optimised for the web
- `public_html/sitemap.xml`, `public_html/robots.txt`

All 21 pages share the same header, footer, typography and colour palette (cream `#FFFBF7`, sand `#F4F1ED`, sage `#4A5D4E`, ink `#2C302E`).

---

## Uploading

Copy the **contents** of `public_html/` to the web root of your host (the folder usually called `public_html`, `www`, or `httpdocs`). Keep the `images/`, `css/`, `js/` and `fonts/` folders at the same level as the HTML files.

The HTML uses absolute image URLs (`https://nestandposy.co.uk/images/…`), so the site should be served from `nestandposy.co.uk` for the images to appear. Once the files are uploaded, the site works immediately — no database, no Wix, no server configuration.

If the site will be served from a different domain, do a find-and-replace in the HTML files:

```
https://nestandposy.co.uk/images/   →   https://your-domain.com/images/
```

Also update the canonical/Open Graph URLs in the `<head>` of each page and the URLs in `sitemap.xml` and `robots.txt`.

### Previewing locally

Because the image URLs point at the live domain, opening `index.html` from your desktop will show the layout but not the photographs. To preview locally before uploading, either:

1. Add `127.0.0.1 nestandposy.co.uk` to `/etc/hosts`, run a local server in `public_html` on port 80, and open `http://nestandposy.co.uk/`; or
2. Temporarily replace `https://nestandposy.co.uk/images/` with `images/` in the HTML.

---

## Forms and enquiries

The booking, event registration, newsletter and membership forms are fully validated in the browser. By default they compose an email to **nestandposy@gmail.com** and open the visitor's email app (a `mailto:` link) — this works on any static host with no backend.

To send submissions directly from the site instead, add a form endpoint to the relevant `<form>` element:

```html
<form data-enquiry-form
      data-endpoint="https://formspree.io/f/YOUR_FORM_ID"
      data-subject="Booking request">
```

The JavaScript already supports this: when `data-endpoint` is present it POSTs the form data there and shows an inline success message. Formspree, FormSubmit, Web3Forms, Basin and Netlify Forms all work this way. If the endpoint is removed, the form falls back to email.

- Booking page: `book-*.html`
- Event registration: the modal on `events.html`
- Newsletter: `blog.html` and `memberships.html`

The studio email address appears in the footer of every page and in the form fallbacks. Update it in `_work/build.mjs` / the HTML if it changes.

---

## Design notes / differences from the Wix original

The Wix site was a template with several unfinished areas. Where the original was broken or empty, the static site provides a working, finished equivalent rather than reproducing the fault:

- **Booking** — the Wix "Book Now" button displayed *"Sorry, this service is not yet available for online bookings."* It now opens a complete booking request page with date, time, occasion and message fields.
- **Events** — "More info" expands the card and "RSVP"/"Buy Tickets" open a registration form. The Wix events had no dates set ("Date and time is TBD"), so the copy is preserved.
- **Memberships & Community** — the Wix page was blank. It now has a "coming soon" panel with a mailing-list signup.
- **Cart / Notifications** — the Wix pages were empty states; clean empty states are included.
- **Service detail page** — the Wix "View Services" button led to an unfinished system page with placeholder text and stock yoga images. "View Services" and "Book Consultation" now lead to the real service listing (`book-online.html`).
- **Our Passion** — the original left a large blank column beside the text; a floral image and the studio mark now fill it.
- **Typography** — Fraunces (headings) and Instrument Sans (body), self-hosted as WOFF2.
- **Images** — original Wix media files were downloaded at full resolution and optimised (JPEG/WebP) for the web. There are no hotlinks to Wix.

Everything else — page copy, service names and durations, gallery captions, portfolio descriptions, testimonials, blog articles, address and footer — is taken from the Wix site.

---

## Editing

The site is plain HTML. Each page contains its own header and footer (no server includes), so you can edit any page directly in a text editor. The main places to change content:

- `index.html` — hero, services, gallery, testimonials, Our Passion
- `events.html` — event cards and modal
- `book-online.html` / `book-*.html` — services and booking forms
- `portfolio.html` / `portfolio-*.html` — portfolio
- `blog.html` / `blog-*.html` — journal
- `css/styles.css` — colours, type, spacing and responsive rules
- `js/main.js` — interactions

The build tooling used to generate the pages lives outside this repository in the working folder (`_work/build.mjs`). It is **not** needed to host or edit the site.

---

## Deploying via GitHub

```bash
git init
git add .
git commit -m "Nest & Posy static site"
git branch -M main
git remote add origin git@github.com:steveantcliff/nest-and-posy.git
git push -u origin main
```

Then connect the repository to your web host (or enable GitHub Pages and point `nestandposy.co.uk` at it). If you use GitHub Pages with the custom domain, add a `CNAME` file containing `nestandposy.co.uk` to `public_html/`.

---

## Credits

- Photography and copy: Nest & Posy (from the original Wix site)
- Fonts: Fraunces and Instrument Sans (Google Fonts, SIL Open Font License)
- Build: static HTML/CSS/JS, no frameworks

---

## Repository branches

The GitHub repository is **https://github.com/steveantcliff/nestandposy**.

- **`main`** — project folder: the site lives inside `public_html/`, alongside this README.
- **`deploy`** — the same site with `index.html`, `images/`, `css/`, `js/`, `fonts/` and `.htaccess` at the repository root. Use this branch if your host's Git deployment expects `index.html` at the root of the branch, or if you enable GitHub Pages from a branch.

### Connecting the web host

In your host's Git deployment screen:

1. Choose the repository `steveantcliff/nestandposy`.
2. Choose branch **`deploy`** if the deploy path is your web root. (Choose `main` only if you can set the deploy subdirectory to `public_html`.)
3. Deploy, then visit `https://nestandposy.co.uk/`.

If you prefer GitHub Pages: **Settings → Pages → Deploy from a branch → `deploy` / (root)**, then add the custom domain `nestandposy.co.uk` and point the domain's DNS at GitHub Pages. Add a `CNAME` file containing `nestandposy.co.uk` if GitHub doesn't create one automatically.

After deployment, check that `https://nestandposy.co.uk/images/hero.jpg` loads, and that the forms open the visitor's email app with the enquiry filled in.
