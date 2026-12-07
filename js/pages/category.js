/* ==========================================================================
Category page (category.html)
Runs before shop.js: makes sure ?c= names a real category, tints the hero
for that category and renders the category pills. shop.js then fills the
hero text and the filtered grid (it reads data-fixed-category on [data-shop]).
========================================================================== */
(() => {
const { data: D, param, esc } = window.GR;
const $ = (s, el = document) => el.querySelector(s);

// An unknown or missing slug falls back to the first category, in the URL too,
// so shop.js filters to something real.
let slug = param('c');
if (!D.categories.some((c) => c.slug === slug)) {
slug = D.categories[0].slug;
const q = new URLSearchParams(location.search);
q.set('c', slug);
history.replaceState(null, '', location.pathname + '?' + q);
}

// Each category gets its own hero colour.
const tone = { classics: 'page-hero--yuzu', fruity: 'page-hero--hibiscus', rich: '', vegan: 'page-hero--lime', minis: 'page-hero--cream' }[slug];
const hero = $('[data-cat-hero]');
if (hero && tone) hero.classList.add(tone);

const pills = $('[data-cat-pills]');
if (pills) {
const count = (s) => D.products.filter((p) => p.cat === s).length;
pills.innerHTML = `
<p class="label cat-pills__label">Browse by</p>
<ul class="cat-pills__list" role="list">
${D.categories.map((c) => `<li>${c.slug === slug
? `<span class="cat-pill is-current" aria-current="page">${esc(c.name)} <small>${count(c.slug)}</small></span>`
: `<a class="cat-pill" href="category.html?c=${c.slug}">${esc(c.name)} <small>${count(c.slug)}</small></a>`}</li>`).join('')}
<li><a class="cat-pill cat-pill--all" href="shop.html">All donuts <small>${D.products.length}</small></a></li>
</ul>`;
}
})();
