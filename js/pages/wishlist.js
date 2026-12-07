/* ==========================================================================
Wishlist (wishlist.html)
Grid of GR.store.wishlist() using the shared product card, each with an
explicit Remove button. "Add all to bag" adds one of each. Re-renders on
every store change; empty state suggests popular donuts.
========================================================================== */
(() => {
const GR = window.GR;
const { data: D, store, esc, productCard } = GR;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = $('[data-wish-root]');
if (!root) return;
const view = $('[data-wish-view]', root);
const bar = $('[data-wish-bar]', root);
const count = $('[data-wish-count]', root);
const addAll = $('[data-add-all]', root);

const items = () => store.wishlist().map(GR.product).filter(Boolean);

const render = () => {
const list = items();
bar.hidden = !list.length;
count.textContent = list.length ? `${list.length} donut${list.length > 1 ? 's' : ''} saved` : 'Your wishlist is empty';
if (!list.length) {
const saved = new Set(store.wishlist());
const picks = [...D.products].filter((p) => !saved.has(p.id)).sort((a, b) => b.rating - a.rating || b.sold - a.sold).slice(0, 4);
view.innerHTML = `
<div class="empty" data-reveal>
<h2>No crushes yet</h2>
<p class="copy">Tap the heart on any donut and it waits for you here. No commitment, just glaze.</p>
<a class="btn btn--ink" href="shop.html">Find a favourite</a>
</div>
<div class="section-head wish__picks-head">
<div><p class="kicker">Love at first bite</p><h2 class="section-title">You might fancy</h2></div>
</div>
<div class="pgrid pgrid--4" data-reveal-stagger>${picks.map(productCard).join('')}</div>`;
} else {
view.innerHTML = `<div class="pgrid pgrid--4 wish__grid" data-reveal-stagger>${list.map(productCard).join('')}</div>`;
// Each saved card gets a clear Remove action under its price row.
$$('.pcard', view).forEach((card) => {
const p = GR.product(card.dataset.id);
card.querySelector('.pcard__body').insertAdjacentHTML('beforeend',
`<button class="wish__remove" type="button" data-wish="${p.id}" aria-label="Remove ${esc(p.name)} from wishlist">Remove</button>`);
});
}
GR.updateCounts();
};

// One summary toast instead of one per donut.
addAll.addEventListener('click', () => {
const list = items();
if (!list.length) return;
const toasts = $('.toasts');
const before = toasts ? toasts.children.length : 0;
list.forEach((p) => store.addToCart(p.id, { size: 'single', box: 'plain', qty: 1 }));
if (toasts) [...toasts.children].slice(before).forEach((t) => t.remove());
GR.toast(`${list.length} donut${list.length > 1 ? 's' : ''} added to your bag`, { href: 'cart.html', label: 'View bag' });
});

store.on(render);
render();
})();
