/* ==========================================================================
Shop + category listing (shop.html, category.html)
Reads filters from the URL (?c=, ?sort=, ?page=) and the sidebar, renders
product cards with GR.productCard. category.html fixes the category by
putting data-fixed-category="1" on the [data-shop] element.
========================================================================== */
(() => {
const { data: D, productCard, param, esc, reveal } = window.GR;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = $('[data-shop]');
if (!root) return;

const PER_PAGE = 9;
const fixedCat = root.dataset.fixedCategory ? param('c') || D.categories[0].slug : null;
const maxPrice = Math.ceil(Math.max(...D.products.map((p) => p.price)));

// Category page: fill the hero from the category.
if (fixedCat) {
const c = D.categories.find((x) => x.slug === fixedCat) || D.categories[0];
document.title = `${c.name} — Dolly Donut`;
$$('[data-cat-name]').forEach((el) => { el.textContent = c.name; });
$$('[data-cat-blurb]').forEach((el) => { el.textContent = c.blurb; });
}

const state = {
cats: fixedCat ? [fixedCat] : (param('c') ? [param('c')] : []),
vegan: param('vegan') === '1',
max: maxPrice,
rating: 0,
sort: param('sort') || 'popular',
page: Math.max(1, +param('page') || 1),
};

// Sidebar ------------------------------------------------------------------
const catList = $('[data-filter-cats]', root);
if (catList) {
catList.innerHTML = D.categories.map((c) => {
const n = D.products.filter((p) => p.cat === c.slug).length;
return `<label class="check"><input type="checkbox" value="${c.slug}" ${state.cats.includes(c.slug) ? 'checked' : ''}> ${esc(c.name)} <span class="filter__count">${n}</span></label>`;
}).join('');
}
const price = $('[data-filter-price]', root);
const priceOut = $('[data-price-out]', root);
if (price) { price.max = maxPrice; price.value = maxPrice; }

const sorters = {
popular: (a, b) => b.sold - a.sold,
new: (a, b) => (b.badge === 'New') - (a.badge === 'New') || b.sold - a.sold,
'price-asc': (a, b) => a.price - b.price,
'price-desc': (a, b) => b.price - a.price,
rating: (a, b) => b.rating - a.rating,
};
const sortSel = $('[data-sort]', root);
if (sortSel) sortSel.value = sorters[state.sort] ? state.sort : 'popular';

const grid = $('[data-grid]', root);
const count = $('[data-result-count]', root);
const pager = $('[data-pager]', root);
const chips = $('[data-active-filters]', root);

const filtered = () => D.products
.filter((p) => !state.cats.length || state.cats.includes(p.cat))
.filter((p) => !state.vegan || p.vegan)
.filter((p) => p.price <= state.max)
.filter((p) => p.rating >= state.rating)
.sort(sorters[state.sort] || sorters.popular);

const syncUrl = () => {
const q = new URLSearchParams();
if (fixedCat) q.set('c', fixedCat);
else if (state.cats.length === 1) q.set('c', state.cats[0]);
if (state.vegan) q.set('vegan', '1');
if (state.sort !== 'popular') q.set('sort', state.sort);
if (state.page > 1) q.set('page', state.page);
history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
};

const render = () => {
const list = filtered();
const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
state.page = Math.min(state.page, pages);
const slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);
grid.innerHTML = slice.length ? slice.map(productCard).join('') : `
<div class="empty" style="grid-column:1/-1">
<h2>No donuts match</h2>
<p class="copy">Try a higher price or fewer filters. Or just get the strawberry one, it’s always a good idea.</p>
<button class="btn btn--ink" type="button" data-clear-filters>Clear filters</button>
</div>`;
if (count) count.textContent = `${list.length} donut${list.length === 1 ? '' : 's'}`;
if (pager) {
pager.innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) =>
i + 1 === state.page ? `<span aria-current="page">${i + 1}</span>` : `<a href="#" data-goto="${i + 1}">${i + 1}</a>`).join('');
}
if (chips) {
const items = [
...(!fixedCat ? state.cats.map((c) => [`cat:${c}`, D.categories.find((x) => x.slug === c).name]) : []),
...(state.vegan ? [['vegan', 'Vegan only']] : []),
...(state.max < maxPrice ? [['max', `Under $${state.max}`]] : []),
...(state.rating ? [['rating', `${state.rating}★ & up`]] : []),
];
chips.innerHTML = items.map(([k, label]) => `<button class="chip" type="button" data-remove="${k}">${esc(label)} <span aria-hidden="true">×</span><span class="sr-only">Remove filter</span></button>`).join('');
}
syncUrl();
reveal(grid);
};

// Events -------------------------------------------------------------------
root.addEventListener('change', (e) => {
const t = e.target;
if (t.closest('[data-filter-cats]')) state.cats = $$('[data-filter-cats] input:checked', root).map((i) => i.value);
if (t.matches('[data-filter-vegan]')) state.vegan = t.checked;
if (t.matches('[data-filter-rating]')) state.rating = +t.value;
if (t.matches('[data-sort]')) state.sort = t.value;
state.page = 1;
render();
});
if (price) price.addEventListener('input', () => {
state.max = +price.value;
if (priceOut) priceOut.textContent = `$${state.max}`;
state.page = 1;
render();
});
root.addEventListener('click', (e) => {
const pg = e.target.closest('[data-goto]', root);
if (pg) {
e.preventDefault(); state.page = +pg.dataset.goto; render();
const top = $('.shop', document).getBoundingClientRect().top + scrollY - 140;
window.GR.lenis ? window.GR.lenis.scrollTo(top) : scrollTo({ top, behavior: 'smooth' });
}
const rm = e.target.closest('[data-remove]');
if (rm) {
const k = rm.dataset.remove;
if (k.startsWith('cat:')) { state.cats = state.cats.filter((c) => c !== k.slice(4)); const box = $(`[data-filter-cats] input[value="${k.slice(4)}"]`, root); if (box) box.checked = false; }
if (k === 'vegan') { state.vegan = false; $('[data-filter-vegan]', root).checked = false; }
if (k === 'max') { state.max = maxPrice; price.value = maxPrice; priceOut.textContent = `$${maxPrice}`; }
if (k === 'rating') { state.rating = 0; $('[data-filter-rating][value="0"]', root).checked = true; }
state.page = 1; render();
}
if (e.target.closest('[data-clear-filters]')) {
state.cats = fixedCat ? [fixedCat] : []; state.vegan = false; state.max = maxPrice; state.rating = 0; state.page = 1;
$$('[data-filter-cats] input', root).forEach((i) => { i.checked = false; });
const v = $('[data-filter-vegan]', root); if (v) v.checked = false;
if (price) { price.value = maxPrice; priceOut.textContent = `$${maxPrice}`; }
const r0 = $('[data-filter-rating][value="0"]', root); if (r0) r0.checked = true;
render();
}
// Mobile filter drawer.
if (e.target.closest('[data-open-filters]')) root.classList.add('filters-open');
if (e.target.closest('[data-close-filters]')) root.classList.remove('filters-open');
});
const veganBox = $('[data-filter-vegan]', root);
if (veganBox) veganBox.checked = state.vegan;

render();
})();
