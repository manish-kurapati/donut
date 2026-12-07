/* ==========================================================================
The Dolly Diary — single story (blog-post.html?slug=…)
Renders the hero, cover, article body (window.GR_POSTS), share links,
author card, sample comments + a local-only comment form, the sidebar
(popular stories, a product promo, newsletter) and older/newer navigation.
Uses the shared helpers from blog.js (window.GRBlog).
========================================================================== */
(() => {
const { data: D, esc, date, param, toast, productCard, reveal } = window.GR;
const B = window.GRBlog;
const $ = (s, el = document) => el.querySelector(s);
const root = $('[data-blog="post"]');
if (!root || !B) return;

const slug = param('slug') || B.posts[0].slug;
const post = B.posts.find((p) => p.slug === slug);
const body = (window.GR_POSTS || {})[slug];

// Unknown slug: a friendly dead end with ways out.
if (!post || !body) {
document.title = 'Story not found — The Dolly Diary — Dolly Donut';
root.innerHTML = `
<section class="page-hero page-hero--hibiscus bhero">
${B.sprinkles}
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="blog.html">Journal</a><span aria-hidden="true">/</span><span>Not found</span></nav>
<h1 class="page-hero__title"><span class="line"><span>Story not</span></span><span class="line"><span>found</span></span></h1>
<p class="page-hero__lead copy">Either this story was never written, or someone ate it. Our money is on Theo.</p>
</section>
<div class="wrap blog">
<div class="empty bmissing">
<h2>Try one of these instead</h2>
<p class="copy">The latest stories from the journal, still warm.</p>
<div class="bempty__links"><a class="btn btn--ink" href="blog.html">All stories</a><a class="btn btn--ghost" href="shop.html">Shop donuts</a></div>
</div>
<div class="bgrid" data-reveal-stagger>${B.posts.slice(0, 3).map(B.postCard).join('')}</div>
</div>`;
return;
}

const a = B.author(post.author);
const c = B.cat(post.cat);
const i = B.posts.indexOf(post);
const newer = B.posts[i - 1];
const older = B.posts[i + 1];
const url = location.href.split('#')[0];
const enc = encodeURIComponent;
document.title = `${post.title} — The Dolly Diary — Dolly Donut`;

// Sample comments: written for each story, appended to locally (no storage).
const pool = {
'how-we-proof-for-48-hours': [
['Maya K.', '2026-10-22', 'I tried a cold overnight proof at home after reading this and my family asked if I had secretly bought them. Never going back.'],
['Jonah', '2026-10-23', 'The poke test is so satisfying. Is it weird that I now poke all bread dough I meet?'],
['Priya S.', '2026-10-25', 'This explains why the Strawberry Sprinkle feels like eating a cloud. Thank you, fridge.'],
],
'our-first-vegan-dozen': [
['Sam O.', '2026-10-09', 'Vegan for eight years and this is the first donut that made me a little emotional. The Blueberry Pearl, specifically.'],
['Leah', '2026-10-10', 'I was in the blind tasting and I picked the vegan one. Still a bit annoyed about it, honestly.'],
],
'the-5am-fryer-shift': [
['Diego R.', '2026-09-25', 'I am the jogger. I can confirm the smell at 6:45 is a form of cruelty.'],
['Hannah', '2026-09-26', 'A donut shaped like a small country is the most charming thing I have read all week.'],
['Ade', '2026-09-28', 'Please do a playlist of the fryer radio station. I need to know what the team pretends to hate.'],
],
'donut-and-coffee-pairings': [
['Tomás', '2026-09-11', 'Lemon with espresso tonic sounded wrong and was extremely right. My afternoon is ruined in the best way.'],
['Grace L.', '2026-09-12', 'Raspberry Crush with cold brew is bold and refreshing and I will die on this hill with the other half of your team.'],
],
'the-science-of-sprinkles': [
['Ollie', '2026-08-28', 'Forty seconds. Timed. This is the level of seriousness I want from the people who feed me.'],
['Nadia P.', '2026-08-29', 'Finally an explanation for the rainbow puddle on my birthday cake. It was the strands all along.'],
],
'colour-without-the-chemicals': [
['Beth', '2026-08-13', 'Did the butterfly pea trick at my niece’s party. She now believes I am a wizard. Thank you.'],
['Kwame A.', '2026-08-14', 'Love that you wrote about the trade-offs instead of just saying “natural is better.” Swapping window trays hourly is dedication.'],
['Ines', '2026-08-16', 'The lilac glaze is the prettiest thing in the shop and now I know it is a flower. Even better.'],
],
};
const tints = ['yuzu', 'lime', 'hibiscus', 'plum', 'blood'];
const comment = ([name, iso, text], n) => `
<li class="bcomment">
<span class="bcomment__avatar" style="--tint:var(--${tints[n % tints.length]})" aria-hidden="true">${esc(name.trim()[0].toUpperCase())}</span>
<div class="bcomment__body">
<p class="bcomment__head"><strong>${esc(name)}</strong><time${iso ? ` datetime="${iso}"` : ''}>${iso ? date(iso) : 'Just now'}</time></p>
<p class="copy">${esc(text)}</p>
</div>
</li>`;
const comments = pool[slug] || [];

// Popular stories: the other posts, most recent first.
const popular = B.posts.filter((p) => p !== post).slice(0, 4);
const best = [...D.products].filter((p) => !p.mini).sort((x, y) => y.sold - x.sold)[0];

const navCard = (p, label, dir) => p ? `
<a class="bnav__item bnav__item--${dir}" href="blog-post.html?slug=${p.slug}" rel="${dir === 'prev' ? 'prev' : 'next'}">
<span class="bnav__thumb" style="--tint:${B.tint(p)}" data-fallback><img src="images/${p.img}" alt="" loading="lazy"></span>
<span class="bnav__text"><span class="label">${label}</span><strong>${esc(p.title)}</strong></span>
</a>` : `<span class="bnav__item bnav__item--${dir} bnav__item--end"><span class="bnav__text"><span class="label">${label}</span><strong>${dir === 'prev' ? 'That’s the very first one' : 'You’re all caught up'}</strong></span></span>`;

root.innerHTML = `
<section class="page-hero bhero bhero--post">
${B.sprinkles}
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="blog.html">Journal</a>${c ? `<span aria-hidden="true">/</span><a href="blog-category.html?c=${c.slug}">${esc(c.name)}</a>` : ''}</nav>
${c ? `<a class="badge badge--yuzu bhero__badge" href="blog-category.html?c=${c.slug}">${esc(c.name)}</a>` : ''}
<h1 class="page-hero__title">${B.titleLines(post.title)}</h1>
<div class="bhero__meta">
${a ? `<a class="bbyline bbyline--hero" href="blog-author.html?a=${a.id}">${B.avatar(a, 'md')}<span><strong>${esc(a.name)}</strong><small>${esc(a.role)}</small></span></a>` : ''}
${B.meta(post)}
</div>
</section>

<figure class="bcover" style="--tint:${B.tint(post)}" data-fallback>
<img src="images/${post.img}" alt="${esc(post.alt)}">
</figure>

<div class="wrap barticle">
<div class="barticle__main">
<article class="prose copy" data-reveal>${body}</article>

<div class="bshare" aria-label="Share this story">
<p class="label">Share this story</p>
<div class="bshare__links">
<button class="btn btn--ink btn--sm" type="button" data-copy-link>Copy link</button>
<a class="bshare__link" href="https://twitter.com/intent/tweet?text=${enc(post.title)}&url=${enc(url)}" target="_blank" rel="noopener">X / Twitter</a>
<a class="bshare__link" href="https://www.facebook.com/sharer/sharer.php?u=${enc(url)}" target="_blank" rel="noopener">Facebook</a>
<a class="bshare__link" href="https://pinterest.com/pin/create/button/?url=${enc(url)}&description=${enc(post.title)}" target="_blank" rel="noopener">Pinterest</a>
<a class="bshare__link" href="mailto:?subject=${enc(post.title)}&body=${enc(url)}">Email</a>
</div>
</div>

${a ? `
<section class="bauthorcard" aria-label="About the author" data-reveal>
${B.avatar(a, 'lg')}
<div>
<p class="label">Written by</p>
<h2 class="bauthorcard__name"><a href="blog-author.html?a=${a.id}">${esc(a.name)}</a></h2>
<p class="bauthorcard__role">${esc(a.role)}</p>
<p class="copy">${esc(a.bio)}</p>
<a class="link bauthorcard__more" href="blog-author.html?a=${a.id}">More from ${esc(a.name.split(' ')[0])} →</a>
</div>
</section>` : ''}

<nav class="bnav" aria-label="More stories">
${navCard(older, '← Older story', 'prev')}
${navCard(newer, 'Newer story →', 'next')}
</nav>

<section class="bcomments" aria-labelledby="comments-title">
<h2 class="bcomments__title" id="comments-title"><span data-comment-count>${comments.length}</span> comments</h2>
<ol class="bcomments__list" data-comments>${comments.map(comment).join('')}</ol>
<form class="bcomments__form" data-comment-form novalidate>
<h3>Leave a comment</h3>
<p class="copy bcomments__note">Be kind, be crumby. Comments show up here straight away and stay on this device until you reload.</p>
<div class="form-row">
<label for="c-name">Your name</label>
<input class="field" id="c-name" name="name" type="text" autocomplete="name" maxlength="60" required>
</div>
<div class="form-row">
<label for="c-text">Comment</label>
<textarea class="field" id="c-text" name="comment" rows="5" maxlength="1000" required></textarea>
</div>
<div class="bcomments__actions">
<button class="btn btn--ink" type="submit">Post comment</button>
<p class="form-msg" role="status" aria-live="polite"></p>
</div>
</form>
</section>
</div>

<aside class="barticle__side" aria-label="More from Dolly Donut">
<section class="bside bside--popular">
<h2 class="bside__title">Popular stories</h2>
<ol class="bpopular">
${popular.map((p, n) => `
<li>
<a href="blog-post.html?slug=${p.slug}">
<span class="bpopular__num" aria-hidden="true">0${n + 1}</span>
<span class="bpopular__text"><strong>${esc(p.title)}</strong><small>${date(p.date)} · ${p.read} min</small></span>
</a>
</li>`).join('')}
</ol>
</section>
${best ? `
<section class="bside bside--promo">
<p class="kicker">Reading makes you hungry</p>
<h2 class="bside__title">Our bestseller</h2>
${productCard(best)}
</section>` : ''}
<section class="bside bside--news">
<p class="kicker">Get the Gazette</p>
<h2 class="bside__title">Stories in your inbox</h2>
<form class="bside__form" data-newsletter novalidate>
<label class="sr-only" for="side-nl-email">Email address</label>
<input class="field" id="side-nl-email" type="email" name="email" placeholder="you@example.com" autocomplete="email" required>
<button class="btn btn--ink btn--block" type="submit">Subscribe</button>
<p class="form-msg" role="status" aria-live="polite"></p>
</form>
</section>
</aside>
</div>`;

// Copy link -----------------------------------------------------------------
const copyLink = () => {
const fallback = () => {
const t = document.createElement('textarea');
t.value = url; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
document.body.appendChild(t); t.select();
let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
t.remove();
return ok ? Promise.resolve() : Promise.reject();
};
(navigator.clipboard ? navigator.clipboard.writeText(url).catch(fallback) : fallback()).then(
() => toast('Link copied. Go spread the glaze.'),
() => toast('Couldn’t reach the clipboard. Copy the link from the address bar instead.'));
};
$('[data-copy-link]', root).addEventListener('click', copyLink);

// Comments (local only) ----------------------------------------------------
const form = $('[data-comment-form]', root);
const list = $('[data-comments]', root);
const count = $('[data-comment-count]', root);
form.addEventListener('submit', (e) => {
e.preventDefault();
const name = form.elements.name; const text = form.elements.comment; const msg = $('.form-msg', form);
const okName = name.value.trim().length > 0; const okText = text.value.trim().length > 1;
name.setAttribute('aria-invalid', !okName); text.setAttribute('aria-invalid', !okText);
if (!okName || !okText) {
msg.classList.add('is-error');
msg.textContent = !okName ? 'Add your name so we know who to thank.' : 'Your comment is looking a little empty.';
(!okName ? name : text).focus();
return;
}
msg.classList.remove('is-error'); msg.textContent = '';
list.insertAdjacentHTML('beforeend', comment([name.value.trim(), '', text.value.trim()], list.children.length));
const li = list.lastElementChild;
li.classList.add('is-new');
count.textContent = list.children.length;
form.reset();
toast('Comment posted. Thanks for the crumbs!');
});
})();
