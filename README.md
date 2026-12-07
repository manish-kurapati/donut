# Dolly Donut — donut shop website

A complete static website for a fictional small-batch donut shop. It has 28 pages, plain HTML/CSS/JS and no build step.

The home page's layout, section order and scroll motion follow https://henrietta.wearetattoodigital.com/. The inner pages follow the page list of a WooCommerce fashion store (LuxeWear), adapted for donuts. All markup, CSS, copy and artwork are original; nothing (images, code or text) was copied from either reference.

## Running it

Pages open directly from disk (`index.html`), but a local server behaves more like a real host:

```bash
cd dolly-donut && python3 -m http.server 8441 --bind 127.0.0.1
```

Then open http://127.0.0.1:8441/.

## Pages

| Group | Pages |
|---|---|
| Home | `index.html` |
| Shop | `shop.html`, `category.html?c=<slug>`, `product.html?id=<id>`, `compare.html`, `wishlist.html`, `search.html?q=` |
| Bag & checkout | `cart.html`, `checkout.html`, `thank-you.html`, `order-tracking.html`, `coupons.html` |
| Account | `account.html`, `orders.html`, `login.html`, `register.html`, `forgot-password.html` |
| Company | `about.html`, `faqs.html`, `contact.html`, `stores.html`, `privacy.html` |
| Journal | `blog.html`, `blog-post.html?slug=<slug>`, `blog-category.html?c=<slug>`, `blog-author.html?a=<id>` |
| Utility | `coming-soon.html`, `404.html` |

The header (a floating capsule: plum logo badge, a sliding pill under the nav, round icons and an "Order now" pill; the offers ticker folds away and the capsule slims once you scroll), footer, search panel, "Before you leave" popup and toasts are shared and injected into every page. Each page includes `<div data-layout="header"></div>` and `<div data-layout="footer"></div>` where they belong.

## Files

```
dolly-donut/
├── *.html 28 pages
├── css/style.css tokens, base, and the home page sections
├── css/site.css shared components (header, footer, cards, forms, tables, tabs, accordion…)
├── css/pages/*.css page-group styles: shop, shop-extra, account, company, blog
├── js/data.js ALL content data: products, categories, posts, authors, stores, coupons, FAQs
├── js/site.js shared engine: layout injection, bag/wishlist/compare/account store, cards, popup, smooth scroll
├── js/main.js home page motion (GSAP timelines)
├── js/pages/*.js page scripts; js/pages/posts-content.js holds the 6 journal articles
├── js/vendor/ GSAP 3.13 + ScrollTrigger, Lenis 1.1 (local copies)
├── images/ 30 WebP photos
├── fonts/ Bricolage Grotesque, Fraunces, DM Mono (self-hosted)
└── BUILD-NOTES.md the conventions every page follows; read before adding a page
```

## Editing content

- **Products, prices, sizes, coupons, stores, FAQs, posts, authors:** edit `js/data.js`. Every page reads from it.
- **Journal article text:** edit `js/pages/posts-content.js`.
- **Colours and fonts:** edit the tokens at the top of `css/style.css`. `--lilac` is the page base; `--plum`, `--yuzu`, `--hibiscus`, `--blood` and `--lime` are the accents. The fonts are `--display` (Bricolage Grotesque, headings), `--body` (Fraunces, running text) and `--mono` (DM Mono, small labels only).

## Shop behaviour (demo)

The bag, wishlist, compare list, coupons, demo login and placed orders all live in the visitor's browser (`localStorage`, key prefix `dollydonut:`). There is **no real payment or authentication**: no password or card number is ever stored or sent, and checkout's card option only shows a demo notice. Connect a real backend (e.g. WooCommerce) before selling anything.

Coupons: `DOLLY30`, `FIRSTBOX20`, `DOZENLOVE`, `FREEDELIVERY`. Demo tracking order: `DD104221` with any email.

## Home page motion

- **Smooth scroll and scrubbing:** Lenis smooth scroll plus GSAP ScrollTrigger timelines, scrubbed 1.4 s behind the scroll. Pinned sections use CSS `position: sticky`.
- **Hero:** the big donut rolls in diagonally from the top-left, then rolls out down-right as you scroll. The donut holes and sprinkles pop on hover, and the big donut leans toward the cursor.
- **Flavors:** each swap drops the old word's letters out letter by letter and brings the new word in. The old donut spins away to one corner as the new one spins in from the opposite corner, and the colours blend.
- **Story:** colour panels wipe in from the stripes at the edge. Only one feature is ever visible, and the centre donut changes flavour with each feature.
- **Reviews:** a plum panel with two crossing ribbons. The ticket cards fly onto a stack, then deal out into a row (desktop) or a 2×2 grid (tablet).
- **Closer:** a "Bleep!" bar over the donut, with a CTA block of "Find a shop" and "Order delivery" plus quick facts.

Tuning: `SCRUB`, `SWAP`, `FLAVORS` and `EXIT` near the top of their sections in `js/main.js`. With `prefers-reduced-motion`, smooth scroll is off and the intros are skipped.

## Images

All 30 photos were generated with Codex (the image tool in the ChatGPT app), in one style: soft diffused light, matte finishes, palette-coloured backdrops. Donuts and donut holes were shot on a green screen and cut out to transparent WebP. To replace an image, overwrite the file with a similar-shaped image of the same name and update its `alt` text.

Product photos appear on several shop pages (card, product page, bag), as any store needs. Otherwise each photo is used once per page.

## Placeholders to replace before launch

- Reviews, testimonials, comments, author names and team: invented sample content.
- Addresses, phone numbers, `@example.com` emails, social links, opening hours, "400+ shops / 3 stores" claims, nutrition and ingredient facts.
- `privacy.html`: placeholder text, flagged as such on the page.
- The coming-soon launch date (2026-12-12) in `js/pages/company.js`.

## Licences

GSAP and ScrollTrigger: GSAP Standard License (free, https://gsap.com/standard-license). Lenis: MIT. Fonts: SIL Open Font License.

## Verified

Checked with Playwright (Chrome):

- **Every page (28), at 1440×900 and 390×844:**
- no page or console errors, and no failed requests;
- no horizontal overflow;
- no broken images, and every image has `alt`;
- nothing left hidden after scrolling;
- header and footer present;
- every internal link resolves to an existing page.
- **Home page, at 1440, 991, 767 and 390:**
- every scroll scene settles in the right state;
- only one story feature is ever visible;
- the reviews heading clears the ribbons and the cards fit the screen, including at 1440×780;
- smooth scroll averages about 60 fps.
- **Page groups:** each was click-tested end to end by its builder, covering:
- filters and sort;
- product options and price;
- bag → coupon → checkout validation → thank-you → order tracking → orders;
- login and logout;
- wishlist and compare;
- search;
- FAQ search and accordion;
- contact validation;
- the countdown;
- comments and copy-link.
