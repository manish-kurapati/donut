/* ==========================================================================
Dolly Donut — shared site engine (every page)
1. Helpers 2. Store (cart, wishlist, compare, account, orders)
3. Layout (header, footer, search, popup, toast) 4. Product cards
5. Behaviour (menu, search, counts, actions, newsletter, popup)
6. Smooth scroll + reveals
Pages put <div data-layout="header"></div> and <div data-layout="footer"></div>
where those should go and set <body data-page="..."> for the active nav item.
Everything is exposed on window.GR for page scripts.
========================================================================== */
(() => {
const D = window.GR_DATA;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Helpers -------------------------------------------------------------
const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const product = (id) => D.products.find((p) => p.id === id);
const category = (slug) => D.categories.find((c) => c.slug === slug);
const size = (id) => D.sizes.find((s) => s.id === id) || D.sizes[0];
const box = (id) => D.boxes.find((b) => b.id === id) || D.boxes[0];
const param = (k) => new URLSearchParams(location.search).get(k);
const stars = (r) => '★★★★★'.slice(0, Math.round(r)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(r));
const date = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

// Unit price for a line: minis ignore size; bigger boxes get their discount.
const linePrice = (p, sizeId, boxId) => {
const s = p.mini ? { qty: 1, discount: 0 } : size(sizeId);
return p.price * s.qty * (1 - s.discount) + box(boxId).price;
};

// 2. Store ---------------------------------------------------------------
// Browser storage only: a convenience for this demo, wrapped so a blocked
// storage (private mode) never breaks the page.
const KEY = 'dollydonut:';
const read = (k, fallback) => { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } };
const listeners = [];
const emit = () => listeners.forEach((fn) => fn());

const store = {
on: (fn) => listeners.push(fn),
// Cart lines: { key, id, size, box, qty }
cart: () => read('cart', []),
addToCart(id, opts = {}) {
const p = product(id); if (!p) return;
const s = p.mini ? 'single' : (opts.size || 'single'); const b = opts.box || 'plain';
const key = [id, s, b].join('|');
const cart = store.cart(); const line = cart.find((l) => l.key === key);
if (line) line.qty += opts.qty || 1; else cart.push({ key, id, size: s, box: b, qty: opts.qty || 1 });
write('cart', cart); emit();
if (!opts.silent) toast(`${p.name} added to your bag`, { href: 'cart.html', label: 'View bag' });
},
setQty(key, qty) {
let cart = store.cart();
cart = qty > 0 ? cart.map((l) => (l.key === key ? { ...l, qty } : l)) : cart.filter((l) => l.key !== key);
write('cart', cart); emit();
},
clearCart() { write('cart', []); write('coupon', null); emit(); },
cartCount: () => store.cart().reduce((n, l) => n + l.qty, 0),

coupon: () => read('coupon', null),
applyCoupon(code) {
const c = D.coupons.find((x) => x.code === String(code).trim().toUpperCase());
if (!c) return { ok: false, msg: 'That code doesn’t exist. Check the spelling?' };
if (new Date(c.expires + 'T23:59:59') < new Date()) return { ok: false, msg: 'That code has expired.' };
const sub = store.totals(null).subtotal;
if (sub < c.min) return { ok: false, msg: `This code needs an order of ${money(c.min)} or more.` };
write('coupon', c.code); emit();
return { ok: true, msg: `${c.code} applied: ${c.title}.` };
},
removeCoupon() { write('coupon', null); emit(); },

// Totals for the current bag; pass a coupon code to override the saved one.
totals(codeOverride) {
const lines = store.cart().map((l) => {
const p = product(l.id); const unit = linePrice(p, l.size, l.box);
return { ...l, p, unit, total: unit * l.qty };
}).filter((l) => l.p);
const subtotal = lines.reduce((n, l) => n + l.total, 0);
const code = codeOverride === undefined ? store.coupon() : codeOverride;
const c = code && D.coupons.find((x) => x.code === code);
let discount = 0, freeShip = false;
if (c && subtotal >= c.min) {
if (c.type === 'percent') discount = subtotal * c.value / 100;
if (c.type === 'fixed') discount = Math.min(c.value, subtotal);
if (c.type === 'shipping') freeShip = true;
}
const delivery = !lines.length || freeShip || subtotal - discount >= D.freeDeliveryFrom ? 0 : D.deliveryFee;
return { lines, subtotal, discount, delivery, total: Math.max(0, subtotal - discount + delivery), coupon: c && subtotal >= c.min ? c : null };
},

wishlist: () => read('wishlist', []),
toggleWish(id) {
const w = store.wishlist(); const on = !w.includes(id);
write('wishlist', on ? [...w, id] : w.filter((x) => x !== id)); emit();
toast(on ? `${product(id).name} saved to your wishlist` : 'Removed from your wishlist', on ? { href: 'wishlist.html', label: 'View' } : null);
return on;
},
compare: () => read('compare', []),
toggleCompare(id) {
const c = store.compare(); const on = !c.includes(id);
if (on && c.length >= 4) { toast('You can compare up to 4 donuts. Remove one first.', { href: 'compare.html', label: 'Compare' }); return false; }
write('compare', on ? [...c, id] : c.filter((x) => x !== id)); emit();
toast(on ? `${product(id).name} added to compare` : 'Removed from compare', on ? { href: 'compare.html', label: 'Compare' } : null);
return on;
},

// Demo account: no real authentication, the name just lives in this browser.
user: () => read('user', null),
login(name, email) { write('user', { name, email, since: new Date().toISOString().slice(0, 10) }); emit(); },
logout() { write('user', null); emit(); },

orders: () => read('orders', []),
placeOrder(details) {
const t = store.totals();
// `placed` is when the order was made; `date` is the delivery day the customer picked.
const today = new Date().toISOString().slice(0, 10);
const order = {
...details,
id: 'DD' + String(Date.now()).slice(-6), placed: today, date: details.date || today, status: 'Being fried',
lines: t.lines.map(({ id, size, box, qty, unit, total }) => ({ id, size, box, qty, unit, total })),
subtotal: t.subtotal, discount: t.discount, delivery: t.delivery, total: t.total, coupon: t.coupon && t.coupon.code,
};
write('orders', [order, ...store.orders()]); write('lastOrder', order.id);
store.clearCart();
return order;
},
lastOrder: () => store.orders().find((o) => o.id === read('lastOrder', '')),
};

// 3. Layout --------------------------------------------------------------
const icon = {
search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
heart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
user: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></svg>',
bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
compare: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v13M7 17l-3-3M7 17l3-3M17 20V7M17 7l-3 3M17 7l3 3"/></svg>',
close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
chevron: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
};
const social = `
<a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg></a>
<a href="#" aria-label="TikTok"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.5 2.6 2.4 4.3 5 4.5"/></svg></a>
<a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5v5l4-2.5z" fill="currentColor"/></svg></a>`;

const page = document.body.dataset.page || '';
const isHome = page === 'home';
const nav = [
['home', isHome ? '#top' : 'index.html', 'Home'],
['shop', 'shop.html', 'Shop'],
['about', 'about.html', 'Our story'],
['blog', 'blog.html', 'Journal'],
['contact', 'contact.html', 'Contact'],
];

const arrow = '<svg class="btn__arrow" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const offers = [
['shop.html', `Free delivery over ${money(D.freeDeliveryFrom).replace('.00', '')}`],
['product.html?id=sweet-hearts', 'New: Sweet Hearts'],
['coupons.html', '$5 off any dozen with DOZENLOVE'],
['about.html', 'Fried fresh at 5am, every day'],
['category.html?c=vegan', 'Vegan donuts, daily'],
];
const tickerSet = (hidden) => offers.map(([href, t]) => `<a href="${href}"${hidden ? ' tabindex="-1"' : ''}>${t}</a><i aria-hidden="true">✶</i>`).join('');

const headerHTML = () => `
<header class="header" id="site-header">
<div class="header__ticker">
<div class="ticker__track">
<nav class="ticker__set" aria-label="Offers">${tickerSet(false)}</nav>
<div class="ticker__set" aria-hidden="true">${tickerSet(true)}</div>
</div>
</div>
<div class="header__bar">
<a class="logo logo--badge" href="${isHome ? '#top' : 'index.html'}" aria-label="Dolly Donut home">
<img class="logo__image" src="images/dolly-donut-wordmark.svg" alt="" width="54" height="54">
</a>
<nav class="header__nav" aria-label="Main">
${nav.map(([id, href, label]) => id === 'shop'
? `<div class="nav-drop"><a href="${href}"${page === id ? ' aria-current="page"' : ''}>${label}</a><button class="nav-drop__toggle" aria-label="Shop categories" aria-expanded="false">${icon.chevron}</button>
<div class="nav-drop__menu">${D.categories.map((c) => `<a href="category.html?c=${c.slug}">${c.name}</a>`).join('')}<a href="shop.html" class="nav-drop__all">All donuts</a></div></div>`
: `<a href="${href}"${page === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
</nav>
<div class="header__actions">
<button class="header__icon" data-open-search aria-label="Search">${icon.search}</button>
<a class="header__icon hide-sm" href="wishlist.html" aria-label="Wishlist">${icon.heart}<span class="count" data-count="wishlist" hidden></span></a>
<a class="header__icon hide-sm" href="account.html" aria-label="My account">${icon.user}</a>
<a class="header__icon" href="cart.html" aria-label="Bag">${icon.bag}<span class="count" data-count="cart" hidden></span></a>
<a class="btn btn--pink btn--arrow header__cta" href="shop.html">Order now ${arrow}</a>
</div>
<button class="header__burger" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav"><span></span><span></span></button>
</div>
<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile" data-lenis-prevent>
${nav.map(([id, href, label]) => `<a href="${href}">${label}</a>`).join('')}
${D.categories.map((c) => `<a class="mobile-nav__sub" href="category.html?c=${c.slug}">${c.name}</a>`).join('')}
<a href="wishlist.html">Wishlist</a><a href="account.html">My account</a><a href="order-tracking.html">Track an order</a>
<a class="btn btn--pink btn--block" href="shop.html">Order now</a>
</nav>
</header>`;

const footerHTML = () => `
<footer class="footer" id="footer">
<section class="newsletter" aria-labelledby="nl-title">
<div class="newsletter__badge" aria-hidden="true">
<svg viewBox="0 0 200 200"><defs><path id="nl-ring" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0"/></defs>
<circle cx="100" cy="100" r="96" fill="var(--plum)"/>
<text class="newsletter__ring"><textPath href="#nl-ring">The sprinkle list ✶ The sprinkle list ✶ The sprinkle list ✶</textPath></text>
</svg>
<span class="newsletter__deal"><strong>20%</strong><small>off</small></span>
</div>
<div class="newsletter__copy">
<p class="newsletter__kicker">The sprinkle list</p>
<h2 class="newsletter__title" id="nl-title">20% off your first box</h2>
<ul class="newsletter__perks">
<li>New flavours before anyone else</li>
<li>One email a week, never more</li>
<li>The odd terrible pun</li>
</ul>
</div>
<form class="newsletter__form" data-newsletter novalidate>
<label class="newsletter__label" for="nl-email">Your email</label>
<div class="newsletter__pill">
<input id="nl-email" type="email" name="email" placeholder="you@example.com" autocomplete="email" required>
<button class="btn btn--ink btn--arrow" type="submit">Get my code ${arrow}</button>
</div>
<p class="newsletter__fine">We’ll email your code straight away. Unsubscribe whenever.</p>
<p class="form-msg" role="status" aria-live="polite"></p>
</form>
</section>
<div class="footer__card">
<a class="logo logo--lg" href="${isHome ? '#top' : 'index.html'}" aria-label="Dolly Donut home">
<img class="logo__image" src="images/dolly-donut-wordmark.svg" alt="" width="104" height="104">
</a>
<p class="footer__tagline"><span class="line"><span>Outrageously</span></span><span class="line"><span>glazed</span></span></p>
<div class="footer__cols">
<div><h3>Shop</h3>${D.categories.map((c) => `<a href="category.html?c=${c.slug}">${c.name}</a>`).join('')}<a href="shop.html">All donuts</a></div>
<div><h3>Help</h3><a href="order-tracking.html">Track an order</a><a href="faqs.html">FAQs</a><a href="coupons.html">Coupons</a><a href="stores.html">Store list</a><a href="contact.html">Contact us</a></div>
<div><h3>Company</h3><a href="about.html">Our story</a><a href="blog.html">Journal</a><a href="coming-soon.html">Coming soon</a><a href="privacy.html">Privacy policy</a></div>
<div><h3>Say hello</h3><a href="mailto:hello@example.com">hello@example.com</a><p class="footer__hours">Kitchen open daily from 5am</p><div class="footer__social">${social}</div></div>
</div>
<p class="footer__copy">A frontend demo for testing.</p>
</div>
</footer>`;

const overlaysHTML = () => `
<div class="search-panel" id="search-panel" role="dialog" aria-modal="true" aria-label="Search" hidden>
<form class="search-panel__form" action="search.html" method="get" role="search">
<label class="sr-only" for="search-q">Search donuts and journal</label>
<input class="search-panel__input" id="search-q" name="q" type="search" placeholder="Search donuts, flavours, stories…" autocomplete="off">
<button class="btn btn--ink" type="submit">Search</button>
<button class="search-panel__close" type="button" data-close-search aria-label="Close search">${icon.close}</button>
</form>
<div class="search-panel__hints"><span>Popular:</span>${['Strawberry', 'Vegan', 'Caramel', 'Minis', 'Dozen'].map((w) => `<a href="search.html?q=${w}">${w}</a>`).join('')}</div>
</div>
<div class="popup" id="popup" role="dialog" aria-modal="true" aria-labelledby="popup-title" hidden>
<div class="popup__card">
<button class="popup__close" type="button" data-close-popup aria-label="Close">${icon.close}</button>
<p class="popup__kicker">Wait! Before you leave…</p>
<h2 class="popup__title" id="popup-title">Take 30% off your first order</h2>
<p class="copy">Use this code at checkout. It’s yours, no strings, no sprinkles attached.</p>
<button class="popup__code" type="button" data-copy="DOLLY30"><span>DOLLY30</span><small>Tap to copy</small></button>
<a class="btn btn--ink btn--block" href="shop.html" data-close-popup>Start shopping</a>
<button class="popup__skip" type="button" data-close-popup>No thanks, I hate discounts</button>
</div>
</div>
<div class="toasts" aria-live="polite" aria-atomic="false"></div>`;

const mount = (name, html) => { const slot = $(`[data-layout="${name}"]`); if (slot) slot.outerHTML = html; };
mount('header', headerHTML());
mount('footer', footerHTML());
document.body.insertAdjacentHTML('beforeend', overlaysHTML());

function toast(msg, action) {
const box = $('.toasts');
const el = document.createElement('div');
el.className = 'toast';
el.innerHTML = `<span>${esc(msg)}</span>${action ? `<a href="${action.href}">${action.label}</a>` : ''}`;
box.appendChild(el);
requestAnimationFrame(() => el.classList.add('is-in'));
setTimeout(() => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 400); }, 3600);
}

// 4. Product cards -------------------------------------------------------
const productCard = (p) => {
const wished = store.wishlist().includes(p.id), compared = store.compare().includes(p.id);
const cat = category(p.cat);
return `
<article class="pcard" data-id="${p.id}">
<a class="pcard__media" href="product.html?id=${p.id}" style="--tint:var(--${['yuzu', 'hibiscus', 'lilac', 'lime', 'blood'][D.products.indexOf(p) % 5]})">
${p.badge ? `<span class="pcard__badge">${esc(p.badge)}</span>` : ''}
<img src="images/${p.img}" alt="${esc(p.alt)}" loading="lazy">
</a>
<div class="pcard__tools">
<button class="pcard__tool" data-wish="${p.id}" aria-pressed="${wished}" aria-label="${wished ? 'Remove from' : 'Add to'} wishlist">${icon.heart}</button>
<button class="pcard__tool" data-compare="${p.id}" aria-pressed="${compared}" aria-label="${compared ? 'Remove from' : 'Add to'} compare">${icon.compare}</button>
</div>
<div class="pcard__body">
<p class="pcard__cat">${esc(cat ? cat.name : '')}</p>
<h3 class="pcard__name"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
<p class="pcard__rating" aria-label="Rated ${p.rating} out of 5 from ${p.reviews} reviews"><span aria-hidden="true">${stars(p.rating)}</span> ${p.rating} <small>(${p.reviews})</small></p>
<div class="pcard__foot">
<span class="pcard__price">${money(p.price)}${p.mini ? '<small> / box of 6</small>' : '<small> each</small>'}</span>
<button class="btn btn--sm btn--ink" data-add-cart="${p.id}">Add to bag</button>
</div>
</div>
</article>`;
};

// 5. Behaviour -----------------------------------------------------------
// Pages without a header slot (e.g. a bare landing page) still get everything else.
const header = $('#site-header');
const burger = header && $('.header__burger', header);
const setMenu = (open) => {
if (!header) return;
header.classList.toggle('is-open', open);
burger.setAttribute('aria-expanded', open);
burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
if (burger) {
burger.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
$$('.mobile-nav a', header).forEach((a) => a.addEventListener('click', () => setMenu(false)));
}

// Floating capsule: a pill slides under the hovered nav item and rests on the current page.
const navEl = header && $('.header__nav', header);
if (navEl) {
const pill = document.createElement('span');
pill.className = 'nav-pill';
pill.setAttribute('aria-hidden', 'true');
navEl.prepend(pill);
const items = [...navEl.children].filter((el) => el !== pill);
const current = items.find((el) => el.matches('[aria-current]') || el.querySelector(':scope > [aria-current]'));
const moveTo = (el) => {
if (!el || !el.offsetWidth) { pill.style.opacity = 0; return; }
pill.style.width = el.offsetWidth + 'px';
pill.style.translate = el.offsetLeft + 'px 0';
pill.style.opacity = 1;
};
items.forEach((el) => { el.addEventListener('mouseenter', () => moveTo(el)); el.addEventListener('focusin', () => moveTo(el)); });
navEl.addEventListener('mouseleave', () => moveTo(current));
navEl.addEventListener('focusout', (e) => { if (!navEl.contains(e.relatedTarget)) moveTo(current); });
const place = () => { pill.style.transition = 'none'; moveTo(current); void pill.offsetWidth; pill.style.transition = ''; };
addEventListener('resize', place);
if (document.fonts) document.fonts.ready.then(place);
place();
}
// Past the top, the ticker folds away and the capsule tightens.
const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const drop = header && $('.nav-drop', header);
if (drop) {
const t = $('.nav-drop__toggle', drop);
t.addEventListener('click', () => { const open = !drop.classList.contains('is-open'); drop.classList.toggle('is-open', open); t.setAttribute('aria-expanded', open); });
document.addEventListener('click', (e) => { if (!drop.contains(e.target)) { drop.classList.remove('is-open'); t.setAttribute('aria-expanded', 'false'); } });
}

const updateCounts = () => {
const n = { cart: store.cartCount(), wishlist: store.wishlist().length };
$$('[data-count]').forEach((el) => { const v = n[el.dataset.count]; el.textContent = v; el.hidden = !v; });
$$('[data-wish]').forEach((b) => b.setAttribute('aria-pressed', store.wishlist().includes(b.dataset.wish)));
$$('[data-compare]').forEach((b) => b.setAttribute('aria-pressed', store.compare().includes(b.dataset.compare)));
};
store.on(updateCounts);
updateCounts();

// Delegated product actions, for cards rendered at any time.
document.addEventListener('click', (e) => {
const add = e.target.closest('[data-add-cart]');
if (add) { e.preventDefault(); store.addToCart(add.dataset.addCart, { size: add.dataset.size, box: add.dataset.box, qty: +add.dataset.qty || 1 }); return; }
const wish = e.target.closest('[data-wish]');
if (wish) { e.preventDefault(); store.toggleWish(wish.dataset.wish); return; }
const cmp = e.target.closest('[data-compare]');
if (cmp) { e.preventDefault(); store.toggleCompare(cmp.dataset.compare); return; }
const copy = e.target.closest('[data-copy]');
if (copy) {
const code = copy.dataset.copy;
(navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(
() => toast(`${code} copied. Paste it in your bag.`),
() => toast(`Your code is ${code}`));
}
});

// Search panel.
const search = $('#search-panel');
const openSearch = () => { search.hidden = false; requestAnimationFrame(() => search.classList.add('is-open')); $('#search-q').focus(); };
const closeSearch = () => { search.classList.remove('is-open'); setTimeout(() => { search.hidden = true; }, 300); };
$$('[data-open-search]').forEach((b) => b.addEventListener('click', openSearch));
$$('[data-close-search]').forEach((b) => b.addEventListener('click', closeSearch));

// Newsletter forms anywhere on the page.
$$('[data-newsletter]').forEach((form) => form.addEventListener('submit', (e) => {
e.preventDefault();
const input = form.querySelector('input[type="email"]'); const msg = form.querySelector('.form-msg');
const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
input.setAttribute('aria-invalid', !ok);
if (msg) msg.textContent = ok ? 'You’re on the list. Your code FIRSTBOX20 is in My Coupons.' : 'That email doesn’t look right.';
if (ok) { form.reset(); toast('Welcome to the sprinkle list!'); }
}));

// "Before you leave" popup: on exit intent (desktop) or after 25s, at most once every 3 days.
const popup = $('#popup');
const POP_KEY = 'popupSeen';
const canPop = () => !['cart', 'checkout', 'thank-you', 'coming-soon'].includes(page) && Date.now() - read(POP_KEY, 0) > 3 * 864e5;
let lastFocus = null;
const openPopup = () => {
if (!canPop() || !popup.hidden) return;
write(POP_KEY, Date.now());
lastFocus = document.activeElement;
popup.hidden = false; requestAnimationFrame(() => popup.classList.add('is-open'));
$('.popup__close', popup).focus();
};
const closePopup = () => { popup.classList.remove('is-open'); setTimeout(() => { popup.hidden = true; }, 300); lastFocus && lastFocus.focus && lastFocus.focus(); };
$$('[data-close-popup]', popup).forEach((b) => b.addEventListener('click', closePopup));
popup.addEventListener('click', (e) => { if (e.target === popup) closePopup(); });
document.addEventListener('mouseout', (e) => { if (!e.relatedTarget && e.clientY <= 0) openPopup(); });
setTimeout(openPopup, 25000);

document.addEventListener('keydown', (e) => {
if (e.key !== 'Escape') return;
if (!popup.hidden) closePopup();
if (!search.hidden) closeSearch();
setMenu(false);
});

// 6. Smooth scroll + reveals ---------------------------------------------
let lenis = null;
const hasGsap = window.gsap && window.ScrollTrigger;
if (hasGsap) gsap.registerPlugin(ScrollTrigger);
if (!reduced && window.Lenis) {
lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
if (hasGsap) {
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
} else {
const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
requestAnimationFrame(raf);
}
}
// Same-page anchors glide; menus close on the way.
document.addEventListener('click', (e) => {
const a = e.target.closest('a[href^="#"]');
if (!a) return;
const id = a.getAttribute('href'); const target = id.length > 1 && $(id);
if (!target) return;
e.preventDefault();
lenis ? lenis.scrollTo(target, { duration: 1.4, offset: isHome ? 0 : -120 }) : target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});

// Inner pages: titles rise line by line, [data-reveal] blocks lift in as they enter.
const reveal = (root = document) => {
if (!hasGsap || reduced) return;
if (root === document) $$('.page-hero__title .line > span', root).forEach((s, i) => gsap.from(s, { yPercent: 105, duration: 0.9, ease: 'back.out(1.6)', delay: 0.1 + i * 0.1 }));
$$('[data-reveal]:not(.is-revealed)', root).forEach((el) => {
el.classList.add('is-revealed');
gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
});
$$('[data-reveal-stagger]:not(.is-revealed)', root).forEach((el) => {
el.classList.add('is-revealed');
gsap.from(el.children, { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
});
if (!isHome && root === document) gsap.from($$('.footer__tagline .line > span'), { yPercent: 105, duration: 0.8, ease: 'back.out(1.7)', stagger: 0.12, scrollTrigger: { trigger: '.footer__card', start: 'top 85%', once: true } });
};
if (!isHome) document.addEventListener('DOMContentLoaded', () => reveal());
addEventListener('load', () => hasGsap && ScrollTrigger.refresh());

window.GR = { data: D, store, money, esc, product, category, size, box, param, stars, date, linePrice, productCard, toast, icon, arrow, reveal, lenis, updateCounts };
})();
