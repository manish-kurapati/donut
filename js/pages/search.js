/* ==========================================================================
Search (search.html?q=)
Matches every word of the query (case-insensitive) against donuts (name,
short line, flavour notes, category name) and journal posts (title,
excerpt). Matches are wrapped in <mark>. Also handles the empty query and
no-results states.
========================================================================== */
(() => {
const GR = window.GR;
const { data: D, esc, productCard } = GR;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = $('[data-search-root]');
if (!root) return;
const view = $('[data-search-view]', root);
const summary = $('[data-search-summary]', root);
const input = $('#search-page-q');

const SUGGESTIONS = ['Strawberry', 'Vegan', 'Caramel', 'Chocolate', 'Lemon', 'Minis', 'Sprinkles', 'Coffee'];
const popular = () => [...D.products].sort((a, b) => b.sold - a.sold).slice(0, 4);
const chips = (words) => `<ul class="search__chips" role="list">${words.map((w) => `<li><a class="chip" href="search.html?q=${encodeURIComponent(w)}">${esc(w)}</a></li>`).join('')}</ul>`;

const q = (GR.param('q') || '').trim().slice(0, 80);
if (input) input.value = q;
const terms = [...new Set(q.toLowerCase().split(/\s+/).filter(Boolean))];

// Highlight: split the raw text on the terms, escape every piece, wrap the
// matched pieces. Longest terms first so the bigger match wins.
const reTerms = terms.length ? new RegExp(`(${[...terms].sort((a, b) => b.length - a.length).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi') : null;
const hl = (text) => (reTerms
? String(text).split(reTerms).map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join('')
: esc(text));
// Same thing for text already in the DOM (names inside shared product cards).
const hlNode = (el) => { if (el && reTerms) el.innerHTML = hl(el.textContent); };

const matches = (hay) => terms.every((t) => hay.includes(t));
const catName = (slug) => (GR.category(slug) || {}).name || '';
const postCat = (slug) => (D.postCategories.find((c) => c.slug === slug) || {}).name || '';

const productHay = (p) => [p.name, p.short, p.notes.join(' '), catName(p.cat)].join(' ').toLowerCase();
const postHay = (p) => [p.title, p.excerpt].join(' ').toLowerCase();

const postCard = (p) => `
<article class="post-card">
<a class="post-card__media" href="blog-post.html?slug=${p.slug}" tabindex="-1" aria-hidden="true">
<img src="images/${p.img}" alt="" loading="lazy">
</a>
<div class="post-card__body">
<p class="kicker post-card__cat">${esc(postCat(p.cat))} · ${p.read} min read</p>
<h3 class="post-card__title"><a href="blog-post.html?slug=${p.slug}">${hl(p.title)}</a></h3>
<p class="copy post-card__excerpt">${hl(p.excerpt)}</p>
</div>
</article>`;

const productGrid = (list, withHits) => {
const html = `<div class="pgrid pgrid--4" data-reveal-stagger>${list.map(productCard).join('')}</div>`;
if (!withHits) return html;
const tmp = document.createElement('div');
tmp.innerHTML = html;
$$('.pcard', tmp).forEach((card) => {
const p = GR.product(card.dataset.id);
hlNode($('.pcard__name a', card));
hlNode($('.pcard__cat', card));
// Show the line that probably matched, so a hit on a flavour note makes sense.
$('.pcard__rating', card).insertAdjacentHTML('afterend',
`<p class="pcard__short">${hl(p.short)}${terms.some((t) => p.notes.join(' ').toLowerCase().includes(t)) ? ` <span class="pcard__notes">Notes: ${hl(p.notes.join(', '))}</span>` : ''}</p>`);
});
return tmp.innerHTML;
};

// Empty query ----------------------------------------------------------------
if (!terms.length) {
document.title = 'Search — Dolly Donut';
summary.textContent = 'What are you craving?';
view.innerHTML = `
<div class="search__block" data-reveal>
<p class="label">Popular searches</p>
${chips(SUGGESTIONS)}
</div>
<div class="section-head"><div><p class="kicker">Can’t go wrong</p><h2 class="section-title">Popular donuts</h2></div></div>
${productGrid(popular(), false)}`;
return;
}

document.title = `Search: ${q} — Dolly Donut`;
const rank = (p) => (terms.some((t) => p.name.toLowerCase().includes(t)) ? 1 : 0);
const products = D.products.filter((p) => matches(productHay(p))).sort((a, b) => rank(b) - rank(a) || b.sold - a.sold);
const posts = D.posts.filter((p) => matches(postHay(p)));
const total = products.length + posts.length;

summary.innerHTML = total
? `<strong>${total}</strong> result${total > 1 ? 's' : ''} for <span class="search__q">“${esc(q)}”</span>`
: `No results for <span class="search__q">“${esc(q)}”</span>`;

if (!total) {
view.innerHTML = `
<div class="empty search__none" data-reveal>
<h2>Not a crumb</h2>
<p class="copy">We searched every donut and story and came up empty. Check the spelling, try one word, or take one of these for a spin.</p>
${chips(SUGGESTIONS.slice(0, 6))}
</div>
<div class="section-head"><div><p class="kicker">While you’re here</p><h2 class="section-title">Popular donuts</h2></div></div>
${productGrid(popular(), false)}`;
return;
}

const section = (title, n, body, emptyMsg) => `
<section class="search__group" aria-label="${title}">
<div class="search__group-head">
<h2 class="search__group-title">${title}</h2>
<span class="badge badge--ink">${n}</span>
</div>
${n ? body : `<p class="copy search__group-empty">${emptyMsg}</p>`}
</section>`;

view.innerHTML =
section('Donuts', products.length, productGrid(products, true), 'No donuts match that one. Try a flavour like “lemon” or “chocolate”.') +
section('From the journal', posts.length, `<div class="post-grid" data-reveal-stagger>${posts.map(postCard).join('')}</div>`, 'No stories mention that yet. The journal is over <a class="link" href="blog.html">here</a>.');
})();
