/* ==========================================================================
Product detail (product.html?id=<product id>)
1. Sample reviews 2. Render (hero stage + buy box, tabs, related)
3. Live price + options 4. Image tilt 5. Tabs 6. Review form
No ?id shows the first donut; an unknown id shows a friendly not-found state.
========================================================================== */
(() => {
const GR = window.GR;
const { data: D, store, money, esc, stars, productCard, linePrice, icon } = GR;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = $('[data-pdp]');
if (!root) return;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Sample reviews (written for each donut) --------------------------------
const REVIEWS = {
'strawberry-sprinkle': [
['Priya S.', 5, '2026-10-28', "Bright strawberry flavor and a cheerful crunch. It made the whole box feel festive."],
['Marcus T.', 5, '2026-10-19', "The dough is airy and the sprinkles add a little texture. I would order it again."],
['Hannah W.', 4, '2026-10-02', "Sweet enough for a treat, especially good with a strong coffee."],
],
'vanilla-drizzle': [
['Owen B.', 5, '2026-10-26', "A gentle vanilla glaze with a tart berry finish. This one surprised me."],
['Lucía M.', 5, '2026-10-14', "I picked these for a family brunch and everyone asked where they came from."],
['Dev P.', 4, '2026-09-30', "Soft, neat, and easy to finish. The strawberry drizzle lifts it."],
],
'sweet-hearts': [
['Amara J.', 5, '2026-10-27', "The heart sprinkles made the gift box look beautiful."],
['Sam L.', 4, '2026-10-11', "A fun donut for a celebration, with a delicate floral note."],
['Grace O.', 5, '2026-10-03', "I brought these home for dessert and they vanished by evening."],
],
'lemon-drizzle': [
['Nadia F.', 5, '2026-10-25', "The lemon tastes fresh and sharp, and the glaze has a lovely shine."],
['Ben C.', 5, '2026-10-12', "This is my morning pick. It feels light even with a generous topping."],
['Ivy H.', 4, '2026-09-29', "The zest adds a bright little bite at the end."],
],
'raspberry-crush': [
['Rafael D.', 5, '2026-10-29', "Raspberry comes through clearly and the topping has a satisfying crunch."],
['Chloe A.', 5, '2026-10-17', "A colorful treat with a balance of creamy and tart flavors."],
['Kenji M.', 4, '2026-10-05', "I split one after lunch and immediately wished I had bought two."],
],
'blueberry-pearl': [
['Zoe G.', 5, '2026-10-24', "The blueberry flavor tastes like fruit rather than candy."],
['Arjun V.', 4, '2026-10-09', "A plant based choice that still feels rich and soft."],
['Mila K.', 5, '2026-09-27', "The pearls give each bite a playful crunch."],
],
'choc-strawberry': [
['Felix R.', 5, '2026-10-23', "The chocolate is deep and the strawberry keeps it lively."],
['Noor A.', 4, '2026-10-10', "A lovely pairing of dark cocoa and sweet berry."],
['Ellie P.', 5, '2026-09-26', "I keep coming back for this one on Fridays."],
],
'salted-caramel': [
['Jordan E.', 5, '2026-10-30', "Caramel, salt, and soft dough in a very happy balance."],
['Sofia N.', 5, '2026-10-16', "The flaky salt makes the sweetness shine."],
['Caleb W.', 5, '2026-10-01', "I needed an extra napkin and enjoyed every bite."],
],
'matcha-pink': [
['Hana Y.', 5, '2026-10-22', "The matcha tastes earthy and the raspberry line adds brightness."],
['Leo B.', 4, '2026-10-08', "A thoughtful flavor combination that feels less sweet than the others."],
['Rina S.', 5, '2026-09-25', "I tried the vegan option and loved the soft texture."],
],
'sprinkle-bites': [
['Tom F.', 5, '2026-10-21', "These are perfect to set out for a group."],
['Aisha K.', 5, '2026-10-07', "Tiny, colorful, and gone from the box in minutes."],
['Paul G.', 4, '2026-09-24', "The small size makes it easy to sample a few flavors."],
],
'choc-dip-bites': [
['Maya L.', 5, '2026-10-20', "A chocolate treat that fits right beside an espresso."],
['Ruben O.', 4, '2026-10-06', "The white drizzle makes the box feel special."],
['Iris C.', 5, '2026-09-23', "I shared a bag at work and everyone asked for another."],
],
'sugar-bites': [
['Hugo V.', 5, '2026-10-18', "Warm sugar and fluffy dough are all this one needs."],
['Bea T.', 5, '2026-10-04', "A simple classic that tastes best while still warm."],
['Nico R.', 4, '2026-09-22', "I bought a second box to take home."],
],
};
const REVIEW_KEY = 'dollydonut:reviews:';
const savedReviews = (id) => { try { return JSON.parse(localStorage.getItem(REVIEW_KEY + id)) || []; } catch (e) { return []; } };
const saveReviews = (id, list) => { try { localStorage.setItem(REVIEW_KEY + id, JSON.stringify(list)); } catch (e) { /* storage unavailable */ } };

// 2. Render -------------------------------------------------------------------
const id = GR.param('id');
const p = id ? GR.product(id) : D.products[0];
const tints = ['yuzu', 'hibiscus', 'lilac', 'lime', 'blood'];
const sprinkles = `
<span class="sprinkle" style="left:4%;top:18%;--c:var(--yuzu);--r:30deg"></span>
<span class="sprinkle" style="left:46%;top:88%;--c:var(--hibiscus);--r:-40deg"></span>
<span class="sprinkle" style="right:3%;top:10%;--c:var(--lilac);--r:60deg"></span>
<span class="sprinkle" style="left:40%;top:8%;--c:var(--lime);--r:-15deg"></span>`;

if (!p) {
document.title = 'Donut not found — Dolly Donut';
const picks = [...D.products].sort((a, b) => b.sold - a.sold).slice(0, 4);
root.innerHTML = `
<section class="page-hero page-hero--hibiscus">
${sprinkles}
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="shop.html">Shop</a><span aria-hidden="true">/</span><span aria-current="page">Not found</span></nav>
<h1 class="page-hero__title"><span class="line"><span>Hole-y moly</span></span></h1>
<p class="page-hero__lead copy">We couldn’t find that donut. It may have sold out for good, or the link lost a sprinkle.</p>
</section>
<div class="wrap section">
<div class="empty" data-reveal>
<h2>No donut here</h2>
<p class="copy">Everything we fry this morning is in the shop. Pick a new favourite there.</p>
<a class="btn btn--ink" href="shop.html">Back to the shop</a>
</div>
<div class="section-head pdp-related__head"><h2 class="section-title">Crowd favourites</h2></div>
<div class="pgrid pgrid--4" data-reveal-stagger>${picks.map(productCard).join('')}</div>
</div>`;
return;
}

const cat = GR.category(p.cat);
const tint = tints[D.products.indexOf(p) % tints.length];
const sizes = D.sizes;
const boxes = D.boxes;
const state = { size: 'single', box: boxes[0].id, qty: 1 };
if (p.mini) state.size = 'single';

document.title = `${p.name} — Dolly Donut`;
const metaDesc = $('meta[name="description"]');
if (metaDesc) metaDesc.setAttribute('content', `${p.name}: ${p.short} Fried fresh every morning at Dolly Donut.`);

const sizeOptions = p.mini ? `
<div class="pdp__mini-note notice notice--lilac">
<span class="label">Box of 6</span>
<span>Minis come six to a box, all one flavour. Perfect for popping.</span>
</div>` : `
<fieldset class="opts">
<legend class="label">Size</legend>
<div class="opts__grid opts__grid--3">
${sizes.map((s) => {
const each = p.price * (1 - s.discount);
return `
<label class="opt">
<input type="radio" name="size" value="${s.id}" ${s.id === state.size ? 'checked' : ''}>
<span class="opt__title">${esc(s.label)}</span>
<span class="opt__meta">${s.qty === 1 ? '1 donut' : `${s.qty} donuts`} · ${money(each)} each</span>
<span class="opt__save">${s.discount ? `Save ${money(p.price * s.discount)} a donut` : 'Just the one'}</span>
</label>`;
}).join('')}
</div>
</fieldset>`;

const boxOptions = `
<fieldset class="opts">
<legend class="label">Box</legend>
<div class="opts__grid">
${boxes.map((b) => `
<label class="opt opt--row">
<input type="radio" name="box" value="${b.id}" ${b.id === state.box ? 'checked' : ''}>
<span class="opt__title">${esc(b.label)}</span>
<span class="opt__meta">${b.price ? `+${money(b.price)}` : 'Free'}</span>
</label>`).join('')}
</div>
</fieldset>`;

const allReviews = () => [
...savedReviews(p.id),
...(REVIEWS[p.id] || []).map(([name, rating, date, text]) => ({ name, rating, date, text })),
];
const reviewHTML = (r) => `
<li class="review">
<div class="review__head">
<span class="review__avatar" aria-hidden="true">${esc(r.name.trim().charAt(0).toUpperCase())}</span>
<div>
<p class="review__name">${esc(r.name)}${r.mine ? ' <span class="badge badge--yuzu">You</span>' : ''}</p>
<p class="review__meta"><span class="review__stars" aria-label="${r.rating} out of 5 stars">${stars(r.rating)}</span> · ${GR.date(r.date)}</p>
</div>
</div>
<p class="copy">${esc(r.text)}</p>
</li>`;

const baseDough = p.vegan
? 'Wheat flour, oat milk, cane sugar, sunflower oil, yeast, sea salt'
: 'Wheat flour, free-range eggs, whole milk, butter, cane sugar, yeast, sea salt';
const topping = p.notes.map((n) => n.toLowerCase()).join(', ');
const ALL_ALLERGENS = ['Wheat', 'Egg', 'Milk', 'Soy', 'Nuts'];

const related = [
...D.products.filter((x) => x.cat === p.cat && x.id !== p.id).sort((a, b) => b.sold - a.sold),
...D.products.filter((x) => x.cat !== p.cat).sort((a, b) => b.sold - a.sold),
].slice(0, 4);

root.innerHTML = `
<section class="page-hero pdp-hero">
${sprinkles}
<div class="pdp">
<nav class="crumbs pdp__crumbs" aria-label="Breadcrumb">
<a href="index.html">Home</a><span aria-hidden="true">/</span>
<a href="shop.html">Shop</a><span aria-hidden="true">/</span>
<a href="category.html?c=${cat.slug}">${esc(cat.name)}</a><span aria-hidden="true">/</span>
<span aria-current="page">${esc(p.name)}</span>
</nav>

<div class="pdp__stage">
<div class="pdp__media${p.mini ? ' pdp__media--mini' : ''}" style="--tint:var(--${tint})" data-tilt>
${p.badge ? `<span class="pdp__badge">${esc(p.badge)}</span>` : ''}
<img class="pdp__img" src="images/${p.img}" alt="${esc(p.alt)}" width="900" height="900">
<span class="pdp__sticker" aria-hidden="true">Fried<br>at 5am</span>
</div>
</div>

<div class="pdp__buy">
<a class="pdp__cat kicker" href="category.html?c=${cat.slug}">${esc(cat.name)}</a>
<h1 class="page-hero__title pdp__title"><span class="line"><span>${esc(p.name)}</span></span></h1>
<a class="pdp__rating" href="#tab-reviews" data-open-reviews>
<span class="pdp__stars" aria-hidden="true">${stars(p.rating)}</span>
<span>${p.rating} out of 5</span>
<span class="pdp__rating-count">${p.reviews} reviews</span>
</a>
<p class="copy pdp__short">${esc(p.short)}</p>

<div class="pdp__price-row" aria-live="polite">
<p class="pdp__price" data-price>${money(p.price)}</p>
<div class="pdp__price-notes">
<p class="pdp__price-note" data-price-note></p>
<p class="pdp__saving" data-saving></p>
</div>
</div>

<form class="pdp__form" data-buy novalidate>
${sizeOptions}
${boxOptions}
<div class="pdp__cta">
<div class="qty" data-qty>
<button type="button" data-step="-1" aria-label="One fewer">−</button>
<label class="sr-only" for="pdp-qty">Quantity</label>
<input id="pdp-qty" type="number" inputmode="numeric" min="1" max="99" value="1">
<button type="button" data-step="1" aria-label="One more">+</button>
</div>
<button class="btn btn--ink btn--lg pdp__add" type="submit">${icon.bag}<span data-add-label>Add to bag</span></button>
</div>
</form>

<div class="pdp__toggles">
<button class="pdp__toggle" type="button" data-wish="${p.id}" aria-pressed="false">${icon.heart}<span data-wish-label>Save to wishlist</span></button>
<button class="pdp__toggle" type="button" data-compare="${p.id}" aria-pressed="false">${icon.compare}<span data-compare-label>Add to compare</span></button>
</div>

<aside class="pdp__offer" aria-label="Buy more, save more">
<p class="kicker">Buy more, save more</p>
<ul class="pdp__offer-list" role="list">
<li><strong>8% off</strong><span>a half dozen${p.mini ? ' ring donuts' : ''}</span></li>
<li><strong>15% off</strong><span>a dozen${p.mini ? ' ring donuts' : ''}</span></li>
<li><strong>$5 off</strong><span>any dozen with <button class="pdp__code" type="button" data-copy="DOZENLOVE">DOZENLOVE</button></span></li>
</ul>
</aside>

<p class="pdp__delivery">
<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>
<span><strong>Free delivery over ${money(D.freeDeliveryFrom).replace('.00', '')}.</strong> Order before 10am and it lands the same afternoon.</span>
</p>
</div>
</div>
</section>

<section class="wrap section pdp-details" aria-label="Donut details">
<div class="pdp-tabs" data-reveal>
<div class="tabs__list" role="tablist" aria-label="${esc(p.name)} details">
<button class="tabs__tab" type="button" role="tab" id="tab-desc" aria-controls="panel-desc" aria-selected="true">Description</button>
<button class="tabs__tab" type="button" role="tab" id="tab-ingr" aria-controls="panel-ingr" aria-selected="false" tabindex="-1">Ingredients<span class="tabs__long"> &amp; allergens</span></button>
<button class="tabs__tab" type="button" role="tab" id="tab-reviews" aria-controls="panel-reviews" aria-selected="false" tabindex="-1">Reviews <span class="tabs__count">${p.reviews}</span></button>
</div>

<div class="tabs__panel" role="tabpanel" id="panel-desc" aria-labelledby="tab-desc" tabindex="0">
<div class="pdp-desc">
<div>
<p class="copy pdp-desc__lead">${esc(p.desc)}</p>
<p class="label pdp-desc__label">Flavour notes</p>
<ul class="pdp-chips" role="list">${p.notes.map((n) => `<li class="chip chip--static">${esc(n)}</li>`).join('')}</ul>
</div>
<ol class="pdp-steps" role="list">
<li><span class="kicker">01</span><strong>Proofed 48 hours</strong><span class="copy">Slow dough, deep flavour, big air pockets.</span></li>
<li><span class="kicker">02</span><strong>Fried at sunrise</strong><span class="copy">Small batches, fresh oil, golden all round.</span></li>
<li><span class="kicker">03</span><strong>Dipped by hand</strong><span class="copy">One at a time, then topped while the glaze is wet.</span></li>
</ol>
</div>
</div>

<div class="tabs__panel" role="tabpanel" id="panel-ingr" aria-labelledby="tab-ingr" tabindex="0" hidden>
<div class="pdp-ingr">
<div class="pdp-ingr__main">
<h3 class="pdp-ingr__title">What’s inside</h3>
<p class="copy"><strong>Dough:</strong> ${baseDough}.</p>
<p class="copy"><strong>Glaze &amp; topping:</strong> ${esc(topping)}, coloured with fruit and plants only.</p>
<p class="copy muted">None of our recipes contain nuts, but our kitchen handles them for seasonal specials.</p>
</div>
<dl class="pdp-facts">
<div><dt class="label">Allergens</dt><dd><ul class="pdp-allergens" role="list">${ALL_ALLERGENS.map((a) => {
const has = p.allergens.includes(a);
return `<li class="badge ${has ? 'badge--ink' : ''}">${has ? 'Contains' : 'No'} ${a.toLowerCase()}</li>`;
}).join('')}</ul></dd></div>
<div><dt class="label">Vegan</dt><dd>${p.vegan ? '<span class="badge badge--lime">Yes, fully plant-based</span>' : '<span class="badge">No, made with egg and milk</span>'}</dd></div>
<div><dt class="label">Energy</dt><dd><span class="pdp-kcal">${p.kcal}</span> kcal ${p.mini ? 'per bite' : 'per donut'}</dd></div>
</dl>
</div>
</div>

<div class="tabs__panel" role="tabpanel" id="panel-reviews" aria-labelledby="tab-reviews" tabindex="0" hidden>
<div class="pdp-reviews">
<div class="pdp-reviews__summary">
<p class="pdp-reviews__score">${p.rating}</p>
<p class="pdp__stars" aria-label="Rated ${p.rating} out of 5">${stars(p.rating)}</p>
<p class="copy">Sample reviews from the Dolly Donut demo shop.</p>
<form class="pdp-review-form" data-review-form novalidate>
<h3>Write a review</h3>
<div class="form-row">
<label for="rv-name">Your name</label>
<input class="field" id="rv-name" name="name" type="text" autocomplete="given-name" placeholder="Sam" maxlength="40" required>
</div>
<div class="form-row">
<label for="rv-rating">Rating</label>
<select class="field" id="rv-rating" name="rating">
<option value="5">5 stars: life-changing</option>
<option value="4">4 stars: very good</option>
<option value="3">3 stars: fine, honestly</option>
<option value="2">2 stars: not for me</option>
<option value="1">1 star: never again</option>
</select>
</div>
<div class="form-row">
<label for="rv-text">Your review</label>
<textarea class="field" id="rv-text" name="text" rows="4" maxlength="400" placeholder="Crunchy? Sticky? Gone in two bites?" required></textarea>
</div>
<button class="btn btn--ink btn--block" type="submit">Post review</button>
<p class="form-msg" role="status" aria-live="polite" data-review-msg></p>
<p class="pdp-review-form__note">Demo: reviews are saved in this browser only.</p>
</form>
</div>
<div>
<p class="label pdp-reviews__showing" data-review-count></p>
<ul class="pdp-reviews__list" role="list" data-review-list></ul>
</div>
</div>
</div>
</div>
</section>

<section class="wrap section pdp-related" aria-labelledby="related-title">
<div class="section-head">
<div>
<p class="kicker">Good company</p>
<h2 class="section-title" id="related-title">Pairs well with</h2>
</div>
<a class="btn btn--ghost btn--sm" href="category.html?c=${cat.slug}">More ${esc(cat.name.toLowerCase())}</a>
</div>
<div class="pgrid pgrid--4" data-reveal-stagger>${related.map(productCard).join('')}</div>
</section>`;

// 3. Live price + options --------------------------------------------------------
const form = $('[data-buy]', root);
const qtyInput = $('#pdp-qty', root);
const priceEl = $('[data-price]', root);
const noteEl = $('[data-price-note]', root);
const saveEl = $('[data-saving]', root);
const addLabel = $('[data-add-label]', root);

const clampQty = (n) => Math.min(99, Math.max(1, Math.round(+n) || 1));
const renderPrice = () => {
const unit = linePrice(p, state.size, state.box);
const total = unit * state.qty;
const s = p.mini ? { qty: 6, discount: 0 } : GR.size(state.size);
const b = GR.box(state.box);
const donuts = s.qty * state.qty;
const each = p.price * (1 - s.discount);
priceEl.textContent = money(total);
const what = p.mini
? `${state.qty} box${state.qty > 1 ? 'es' : ''} of 6`
: `${donuts} donut${donuts > 1 ? 's' : ''}${s.qty > 1 ? ` · ${money(each)} each` : ''}`;
noteEl.textContent = `${what}${b.price ? ` · gift box${state.qty > 1 ? 'es' : ''} included` : ''}`;
const saved = p.mini ? 0 : p.price * s.discount * s.qty * state.qty;
saveEl.textContent = saved ? `You save ${money(saved)}` : (p.mini ? '' : 'Go half dozen to save 8%');
saveEl.classList.toggle('is-on', !!saved);
addLabel.textContent = `Add to bag · ${money(total)}`;
};

form.addEventListener('change', (e) => {
if (e.target.name === 'size') state.size = e.target.value;
if (e.target.name === 'box') state.box = e.target.value;
if (e.target === qtyInput) { state.qty = clampQty(qtyInput.value); qtyInput.value = state.qty; }
renderPrice();
});
qtyInput.addEventListener('input', () => { if (qtyInput.value !== '') { state.qty = clampQty(qtyInput.value); renderPrice(); } });
$$('[data-step]', form).forEach((b) => b.addEventListener('click', () => {
state.qty = clampQty(state.qty + +b.dataset.step);
qtyInput.value = state.qty;
renderPrice();
}));
form.addEventListener('submit', (e) => {
e.preventDefault();
state.qty = clampQty(qtyInput.value); qtyInput.value = state.qty;
store.addToCart(p.id, { size: state.size, box: state.box, qty: state.qty });
const btn = $('.pdp__add', form);
btn.classList.remove('is-added'); void btn.offsetWidth; btn.classList.add('is-added');
});
renderPrice();

// Wishlist / compare labels follow the store (site.js handles the clicks + aria-pressed).
const syncToggles = () => {
$('[data-wish-label]', root).textContent = store.wishlist().includes(p.id) ? 'Saved to wishlist' : 'Save to wishlist';
$('[data-compare-label]', root).textContent = store.compare().includes(p.id) ? 'In compare' : 'Add to compare';
};
store.on(syncToggles);
syncToggles();
GR.updateCounts();

// 4. Gentle tilt on the product image ------------------------------------------
const media = $('[data-tilt]', root);
if (media && !reduced && matchMedia('(hover: hover)').matches) {
media.addEventListener('pointermove', (e) => {
const r = media.getBoundingClientRect();
const x = (e.clientX - r.left) / r.width - 0.5;
const y = (e.clientY - r.top) / r.height - 0.5;
media.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
media.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`);
});
media.addEventListener('pointerleave', () => { media.style.removeProperty('--rx'); media.style.removeProperty('--ry'); });
}

// 5. Tabs (roving tabindex, arrow keys, Home/End) --------------------------------
const tabs = $$('[role="tab"]', root);
const select = (tab, focus) => {
tabs.forEach((t) => {
const on = t === tab;
t.setAttribute('aria-selected', on);
t.tabIndex = on ? 0 : -1;
$('#' + t.getAttribute('aria-controls')).hidden = !on;
});
if (focus) tab.focus();
};
tabs.forEach((t, i) => {
t.addEventListener('click', () => select(t));
t.addEventListener('keydown', (e) => {
const n = tabs.length;
const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
if (next === undefined) return;
e.preventDefault();
select(tabs[next], true);
});
});
// The rating link opens the reviews tab and glides to it.
const ratingLink = $('[data-open-reviews]', root);
ratingLink.addEventListener('click', (e) => {
e.preventDefault();
e.stopPropagation();
const tab = $('#tab-reviews', root);
select(tab);
const target = $('.pdp-tabs', root);
GR.lenis ? GR.lenis.scrollTo(target, { offset: -140 }) : target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
tab.focus({ preventScroll: true });
});

// 6. Reviews + write-a-review form -------------------------------------------------
const list = $('[data-review-list]', root);
const countEl = $('[data-review-count]', root);
const renderReviews = () => {
const all = allReviews();
const mine = savedReviews(p.id).length;
list.innerHTML = all.map(reviewHTML).join('');
countEl.textContent = `Showing ${all.length} of ${p.reviews + mine} reviews`;
};
renderReviews();

const rForm = $('[data-review-form]', root);
const rMsg = $('[data-review-msg]', root);
rForm.addEventListener('submit', (e) => {
e.preventDefault();
const nameIn = $('#rv-name', rForm), textIn = $('#rv-text', rForm), ratingIn = $('#rv-rating', rForm);
const name = nameIn.value.trim();
const text = textIn.value.trim();
nameIn.setAttribute('aria-invalid', !name);
textIn.setAttribute('aria-invalid', text.length < 10);
if (!name || text.length < 10) {
rMsg.classList.add('is-error');
rMsg.textContent = !name ? 'Tell us your name (a first name is fine).' : 'Give us a few more words, at least 10 characters.';
(!name ? nameIn : textIn).focus();
return;
}
const review = { name, rating: +ratingIn.value, date: new Date().toISOString().slice(0, 10), text, mine: true };
saveReviews(p.id, [review, ...savedReviews(p.id)]);
renderReviews();
rForm.reset();
rMsg.classList.remove('is-error');
rMsg.textContent = 'Thanks! Your review is at the top of the list.';
GR.toast('Thanks for the review, you’re a gem.');
const first = list.firstElementChild;
if (first) { first.classList.add('is-new'); }
});
})();
