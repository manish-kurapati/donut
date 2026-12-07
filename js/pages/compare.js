/* ==========================================================================
Compare (compare.html)
Side-by-side table for GR.store.compare() (up to 4 donuts). Re-renders on
every store change; the best price, rating and calories get a small flag.
========================================================================== */
(() => {
const GR = window.GR;
const { data: D, store, money, esc, stars, productCard } = GR;
const $ = (s, el = document) => el.querySelector(s);
const root = $('[data-compare-root]');
if (!root) return;
const view = $('[data-compare-view]', root);
const status = $('[data-compare-status]', root);
const MAX = 4;
const tints = ['yuzu', 'hibiscus', 'lilac', 'lime', 'blood'];

const popular = () => [...D.products].sort((a, b) => b.sold - a.sold).slice(0, 4);
const best = (list, key, dir) => {
if (list.length < 2) return null;
const vals = list.map((p) => p[key]);
const top = dir === 'min' ? Math.min(...vals) : Math.max(...vals);
return vals.every((v) => v === top) ? null : top; // no flag when they all tie
};
const flag = (on, text) => (on ? ` <span class="badge badge--yuzu cmp__best">${text}</span>` : '');

const empty = () => `
<div class="empty" data-reveal>
<h2>Nothing to compare</h2>
<p class="copy">Tap the arrows icon on any donut to line it up here. Up to four at a time, no fighting.</p>
<a class="btn btn--ink" href="shop.html">Browse the shop</a>
</div>
<div class="section-head cmp__picks-head">
<div><p class="kicker">Start with these</p><h2 class="section-title">Popular picks</h2></div>
</div>
<div class="pgrid pgrid--4" data-reveal-stagger>${popular().map(productCard).join('')}</div>`;

const table = (list) => {
// Price and calories are per donut for rings but per box / per bite for minis,
// so those two only get a flag when every donut uses the same unit.
const sameUnit = list.every((p) => !!p.mini === !!list[0].mini);
const lowPrice = sameUnit ? best(list, 'price', 'min') : null;
const topRating = best(list, 'rating', 'max');
const lowKcal = sameUnit ? best(list, 'kcal', 'min') : null;
const cols = list.length + (list.length < MAX ? 1 : 0);
const row = (label, cell) => `<tr><th scope="row">${label}</th>${list.map((p) => `<td>${cell(p)}</td>`).join('')}${list.length < MAX ? '<td class="cmp__spacer" aria-hidden="true"></td>' : ''}</tr>`;
return `
<div class="cmp__bar">
<p class="cmp__count"><strong>${list.length}</strong> of ${MAX} donuts lined up</p>
${list.length > 1 ? '<p class="cmp__swipe" aria-hidden="true">Swipe sideways to see them all →</p>' : ''}
<a class="link cmp__more" href="shop.html">Add another from the shop</a>
</div>
<div class="cmp__scroll" tabindex="0" role="region" aria-label="Comparison table, scrolls sideways on small screens">
<table class="table cmp__table" style="--cols:${cols}">
<caption class="sr-only">Comparing ${list.map((p) => esc(p.name)).join(', ')}</caption>
<thead>
<tr>
<td class="cmp__corner"><span class="label">The line-up</span></td>
${list.map((p) => `
<th scope="col" class="cmp__head">
<a class="cmp__media" href="product.html?id=${p.id}" style="--tint:var(--${tints[D.products.indexOf(p) % tints.length]})" tabindex="-1" aria-hidden="true">
<img src="images/${p.img}" alt="" loading="lazy">
</a>
<a class="cmp__name" href="product.html?id=${p.id}">${esc(p.name)}</a>
</th>`).join('')}
${list.length < MAX ? `<td class="cmp__add"><a href="shop.html" class="cmp__add-link"><span aria-hidden="true">+</span>Add a donut</a></td>` : ''}
</tr>
</thead>
<tbody>
${row('Price', (p) => `<span class="cmp__price">${money(p.price)}</span> <small>${p.mini ? '/ box of 6' : 'each'}</small>${flag(p.price === lowPrice, 'Best price')}`)}
${row('Rating', (p) => `<span class="cmp__stars" aria-hidden="true">${stars(p.rating)}</span> <span>${p.rating}</span> <small>(${p.reviews})</small>${flag(p.rating === topRating, 'Top rated')}`)}
${row('Category', (p) => `<a class="link" href="category.html?c=${p.cat}">${esc(GR.category(p.cat).name)}</a>`)}
${row('Vegan', (p) => (p.vegan ? '<span class="badge badge--lime">Yes</span>' : '<span class="badge">No</span>'))}
${row('Calories', (p) => `${p.kcal} kcal <small>${p.mini ? 'per bite' : 'per donut'}</small>${flag(p.kcal === lowKcal, 'Lightest')}`)}
${row('Allergens', (p) => p.allergens.map(esc).join(', '))}
${row('Flavour notes', (p) => `<ul class="cmp__notes" role="list">${p.notes.map((n) => `<li class="chip chip--static">${esc(n)}</li>`).join('')}</ul>`)}
${row('<span class="sr-only">Actions</span>', (p) => `
<div class="cmp__actions">
<button class="btn btn--ink btn--sm btn--block" type="button" data-add-cart="${p.id}">Add to bag</button>
<button class="cmp__remove" type="button" data-compare="${p.id}" aria-label="Remove ${esc(p.name)} from compare">Remove</button>
</div>`)}
</tbody>
</table>
</div>`;
};

let lastCount = null;
const render = () => {
const list = store.compare().map(GR.product).filter(Boolean).slice(0, MAX);
view.innerHTML = list.length ? table(list) : empty();
if (lastCount !== null && lastCount !== list.length) {
status.textContent = list.length ? `Comparing ${list.length} donut${list.length > 1 ? 's' : ''}.` : 'Compare list is empty.';
}
lastCount = list.length;
GR.updateCounts();
// First paint is animated by site.js on DOMContentLoaded; later re-renders
// (after a click) appear instantly, which reads better for an action.
};

store.on(render);
render();
})();
