/* ==========================================================================
The Dolly Diary — journal listing pages
(blog.html, blog-category.html, blog-author.html; also loaded by blog-post.html)
1. Shared helpers, exposed as window.GRBlog (post card, author avatar,
category chips, image fallbacks) 2. Listing 3. Category 4. Author
Each page marks its root with <main data-blog="list|category|author|post">.
Content renders synchronously, so site.js picks it up for the reveal pass.
========================================================================== */
(() => {
const { data: D, esc, date, param, reveal } = window.GR;
const $ = (s, el = document) => el.querySelector(s);

// 1. Shared helpers --------------------------------------------------------
const posts = [...D.posts].sort((a, b) => b.date.localeCompare(a.date));
const author = (id) => D.authors.find((a) => a.id === id);
const cat = (slug) => D.postCategories.find((c) => c.slug === slug);
const tints = ['hibiscus', 'lime', 'plum', 'blood'];
const tint = (p) => `var(--${tints[D.posts.indexOf(p) % tints.length]})`;
const catBlurbs = {
'behind-the-fryer': 'Early alarms, hot oil and the people who make it all happen before sunrise.',
recipes: 'Pairings, techniques and small obsessions you can borrow for your own kitchen.',
news: 'New boxes, new flavours and the occasional announcement we are far too excited about.',
};
const initials = (name) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

// Planned photos may not exist yet: tinted boxes and initials stand in.
document.addEventListener('error', (e) => {
const box = e.target.tagName === 'IMG' && e.target.closest('[data-fallback]');
if (box) box.classList.add('is-missing');
}, true);

const avatar = (a, size = 'sm') => a ? `
<span class="bavatar bavatar--${size}" data-fallback aria-hidden="true">
<span class="bavatar__ini">${esc(initials(a.name))}</span>
<img src="images/${a.img}" alt="" loading="lazy">
</span>` : '';

const meta = (p) => `
<p class="bmeta"><time datetime="${p.date}">${date(p.date)}</time><span aria-hidden="true">·</span><span>${p.read} min read</span></p>`;

const byline = (p) => {
const a = author(p.author);
return a ? `<a class="bbyline" href="blog-author.html?a=${a.id}">${avatar(a)}<span><strong>${esc(a.name)}</strong><small>${esc(a.role)}</small></span></a>` : '';
};

const postCard = (p) => {
const c = cat(p.cat);
return `
<article class="bcard">
<a class="bcard__media" href="blog-post.html?slug=${p.slug}" style="--tint:${tint(p)}" data-fallback tabindex="-1" aria-hidden="true">
<img src="images/${p.img}" alt="${esc(p.alt)}" loading="lazy">
</a>
${c ? `<a class="badge badge--yuzu bcard__cat" href="blog-category.html?c=${c.slug}">${esc(c.name)}</a>` : ''}
<div class="bcard__body">
${meta(p)}
<h3 class="bcard__title"><a href="blog-post.html?slug=${p.slug}">${esc(p.title)}</a></h3>
<p class="bcard__excerpt copy">${esc(p.excerpt)}</p>
<div class="bcard__foot">${byline(p)}<a class="bcard__more" href="blog-post.html?slug=${p.slug}" aria-label="Read ${esc(p.title)}">Read →</a></div>
</div>
</article>`;
};

// Category chips: All + each category, with the active one marked.
const chips = (active) => `
<a class="bchip" href="blog.html"${!active ? ' aria-current="page"' : ''}>All stories <span>${posts.length}</span></a>
${D.postCategories.map((c) => `<a class="bchip" href="blog-category.html?c=${c.slug}"${active === c.slug ? ' aria-current="page"' : ''}>${esc(c.name)} <span>${posts.filter((p) => p.cat === c.slug).length}</span></a>`).join('')}`;

const sprinkles = `
<span class="sprinkle" style="left:7%;top:24%;--c:var(--yuzu);--r:30deg"></span>
<span class="sprinkle" style="left:15%;top:72%;--c:var(--blood);--r:-40deg"></span>
<span class="sprinkle" style="right:11%;top:28%;--c:var(--lilac);--r:60deg"></span>
<span class="sprinkle" style="right:19%;top:78%;--c:var(--cream);--r:-15deg"></span>`;

// Breaks a title into 2–3 roughly even lines for the rising-line hero.
const titleLines = (text, max = 3) => {
const words = text.split(' ');
const n = Math.min(max, Math.max(1, Math.round(text.length / 18)));
const target = text.length / n; const lines = [''];
words.forEach((w) => {
const cur = lines[lines.length - 1];
if (cur && (cur + ' ' + w).length > target * 1.15 && lines.length < n) lines.push(w);
else lines[lines.length - 1] = cur ? cur + ' ' + w : w;
});
return lines.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join('');
};

window.GRBlog = { posts, author, cat, catBlurbs, avatar, meta, byline, postCard, chips, sprinkles, titleLines, tint };

const root = $('[data-blog]');
if (!root) return;
const kind = root.dataset.blog;

// 2. Listing ---------------------------------------------------------------
if (kind === 'list') {
const PER_PAGE = 9;
const [lead, ...rest] = posts;
const a = author(lead.author); const c = cat(lead.cat);
$('[data-chips]', root).innerHTML = chips(null);
$('[data-featured]', root).innerHTML = `
<article class="bfeat">
<a class="bfeat__media" href="blog-post.html?slug=${lead.slug}" style="--tint:${tint(lead)}" data-fallback tabindex="-1" aria-hidden="true">
<img src="images/${lead.img}" alt="${esc(lead.alt)}">
<span class="bfeat__sticker">Fresh<br>out the<br>fryer</span>
</a>
<div class="bfeat__body">
<div class="bfeat__tags">
<span class="badge badge--ink">Latest story</span>
${c ? `<a class="badge badge--yuzu" href="blog-category.html?c=${c.slug}">${esc(c.name)}</a>` : ''}
</div>
<h2 class="bfeat__title"><a href="blog-post.html?slug=${lead.slug}">${esc(lead.title)}</a></h2>
<p class="bfeat__excerpt copy">${esc(lead.excerpt)}</p>
<div class="bfeat__foot">
${a ? `<a class="bbyline bbyline--lg" href="blog-author.html?a=${a.id}">${avatar(a, 'md')}<span><strong>${esc(a.name)}</strong><small>${esc(a.role)}</small></span></a>` : ''}
${meta(lead)}
</div>
<a class="btn btn--ink" href="blog-post.html?slug=${lead.slug}">Read the story</a>
</div>
</article>`;

const grid = $('[data-grid]', root);
const pager = $('[data-pager]', root);
const nl = $('[data-inline-newsletter]', root);
const pages = Math.max(1, Math.ceil(rest.length / PER_PAGE));
const page = Math.min(pages, Math.max(1, +param('page') || 1));
grid.innerHTML = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(postCard).join('');
if (nl) grid.appendChild(nl); // the newsletter tile finishes the last row
pager.innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) => i + 1 === page
? `<span aria-current="page">${i + 1}</span>` : `<a href="blog.html?page=${i + 1}">${i + 1}</a>`).join('');

$('[data-writers]', root).innerHTML = D.authors.map((w) => `
<a class="bwriter" href="blog-author.html?a=${w.id}">
${avatar(w, 'lg')}
<span class="bwriter__text">
<span class="label">${esc(w.role)}</span>
<strong>${esc(w.name)}</strong>
<span class="copy">${posts.filter((p) => p.author === w.id).length} stories</span>
</span>
<span class="bwriter__arrow" aria-hidden="true">→</span>
</a>`).join('');
}

// 3. Category --------------------------------------------------------------
if (kind === 'category') {
const slug = param('c') || D.postCategories[0].slug;
const c = cat(slug);
const list = posts.filter((p) => p.cat === slug);
document.title = `${c ? c.name : 'Category not found'} — The Dolly Diary — Dolly Donut`;
$('[data-hero]', root).innerHTML = `
${sprinkles}
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="blog.html">Journal</a><span aria-hidden="true">/</span><span>${esc(c ? c.name : 'Not found')}</span></nav>
<p class="kicker bhero__kicker">The Dolly Diary</p>
<h1 class="page-hero__title">${titleLines(c ? c.name : 'Nothing here', 2)}</h1>
<p class="page-hero__lead copy">${esc(c ? catBlurbs[c.slug] || '' : 'We looked under every tray. That shelf of the journal doesn’t exist.')}</p>`;
$('[data-chips]', root).innerHTML = chips(c ? slug : 'none');
$('[data-result-count]', root).textContent = c ? `${list.length} stor${list.length === 1 ? 'y' : 'ies'}` : '';
$('[data-grid]', root).innerHTML = list.length ? list.map(postCard).join('') : `
<div class="empty" style="grid-column:1/-1">
<h2>${c ? 'No stories yet' : 'Shelf not found'}</h2>
<p class="copy">${c ? 'The kettle is on and someone is writing. Check back soon, or read something fresh from another shelf.' : 'That category doesn’t exist, or it ran off with the last Salted Caramel. Pick a shelf above or head back to the journal.'}</p>
<a class="btn btn--ink" href="blog.html">All stories</a>
</div>`;
}

// 4. Author ----------------------------------------------------------------
if (kind === 'author') {
const id = param('a') || D.authors[0].id;
const a = author(id);
const hero = $('[data-hero]', root);
const body = $('[data-author]', root);
if (!a) {
document.title = 'Writer not found — The Dolly Diary — Dolly Donut';
hero.innerHTML = `
${sprinkles}
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="blog.html">Journal</a><span aria-hidden="true">/</span><span>Not found</span></nav>
<h1 class="page-hero__title"><span class="line"><span>Writer not found</span></span></h1>`;
body.innerHTML = `
<div class="empty">
<h2>No one by that name</h2>
<p class="copy">We checked the rota, the fridge and the back of the van. Our writers are below, and both of them are very real.</p>
<div class="bempty__links">${D.authors.map((w) => `<a class="btn btn--ghost" href="blog-author.html?a=${w.id}">${esc(w.name)}</a>`).join('')}<a class="btn btn--ink" href="blog.html">All stories</a></div>
</div>`;
return;
}
const list = posts.filter((p) => p.author === a.id);
const first = a.name.split(' ')[0];
document.title = `${a.name} — The Dolly Diary — Dolly Donut`;
hero.innerHTML = `
${sprinkles}
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="blog.html">Journal</a><span aria-hidden="true">/</span><span>${esc(a.name)}</span></nav>
<p class="kicker bhero__kicker">Written by</p>
<h1 class="page-hero__title">${a.name.split(' ').map((w) => `<span class="line"><span>${esc(w)}</span></span>`).join('')}</h1>`;
body.innerHTML = `
<section class="bauthor" aria-label="About ${esc(a.name)}" data-reveal>
<div class="bauthor__photo" data-fallback style="--tint:var(--${a.id === D.authors[0].id ? 'hibiscus' : 'yuzu'})">
<span class="bauthor__ini" aria-hidden="true">${esc(initials(a.name))}</span>
<img src="images/${a.img}" alt="Portrait of ${esc(a.name)}, ${esc(a.role.toLowerCase())} at Dolly Donut">
</div>
<div class="bauthor__text">
<span class="badge badge--ink">${esc(a.role)}</span>
<h2 class="bauthor__name">${esc(a.name)}</h2>
<p class="copy bauthor__bio">${esc(a.bio)}</p>
<dl class="bauthor__facts">
<div><dt class="label">Stories</dt><dd>${list.length}</dd></div>
<div><dt class="label">Latest</dt><dd>${list[0] ? date(list[0].date) : '—'}</dd></div>
</dl>
<div class="bsocial" aria-label="${esc(first)} elsewhere">
<a href="#" aria-label="${esc(first)} on Instagram"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg></a>
<a href="#" aria-label="${esc(first)} on TikTok"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.5 2.6 2.4 4.3 5 4.5"/></svg></a>
<a href="mailto:${a.id}@example.com" aria-label="Email ${esc(first)}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/></svg></a>
</div>
</div>
</section>
<div class="bsection-head">
<h2 class="section-title">Stories by ${esc(first)}</h2>
<a class="btn btn--ghost btn--sm" href="blog.html">All stories</a>
</div>
<div class="bgrid" data-reveal-stagger>${list.length ? list.map(postCard).join('') : `
<div class="empty" style="grid-column:1/-1"><h2>Nothing yet</h2><p class="copy">${esc(first)} is busy frying. The first story is on its way.</p></div>`}</div>`;
}

// On narrow screens the chip row scrolls sideways: bring the active chip into view.
const row = $('.bchips', root);
const cur = row && $('.bchip[aria-current]', row);
if (cur && row.scrollWidth > row.clientWidth) row.scrollLeft = cur.getBoundingClientRect().left - row.getBoundingClientRect().left - 16;

// Keep the reveal pass for anything a later script adds (blog-post.js calls this itself).
if (document.readyState !== 'loading') reveal(root);
})();
