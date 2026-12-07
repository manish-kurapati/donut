/* ==========================================================================
Company + utility pages: about, faqs, contact, stores, privacy,
coming-soon, 404. Each block runs only when its markup is on the page.
1. Shared helpers (accordion, FAQ markup) 2. About 3. FAQs
4. Contact 5. Stores 6. Privacy table of contents
7. Coming-soon countdown 8. 404
Content is rendered synchronously, before DOMContentLoaded, so the shared
GR.reveal() pass in site.js picks up every [data-reveal] block; no extra
GR.reveal() call is needed here.
========================================================================== */
(() => {
const { data: D, productCard, esc, date, param } = window.GR;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollToEl = (el, offset = -130) => {
const lenis = window.GR.lenis;
// If layout shifted mid-glide (late fonts), snap to the corrected spot at the end.
if (lenis) lenis.scrollTo(el, { offset, duration: 1.2, onComplete: () => { if (Math.abs(el.getBoundingClientRect().top + offset) > 4) lenis.scrollTo(el, { offset, immediate: true }); } });
else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset, behavior: reduced ? 'auto' : 'smooth' });
};

// 1. Shared helpers ------------------------------------------------------
// One FAQ item in the shared .accordion/.acc markup.
const faqItem = (f, id, qHtml) => `
<div class="acc" data-faq-item>
<h3 class="acc__h"><button class="acc__q" type="button" id="${id}-q" aria-expanded="false" aria-controls="${id}-a">
<span>${qHtml || esc(f.q)}</span><span class="acc__icon" aria-hidden="true">+</span>
</button></h3>
<div class="acc__a" id="${id}-a" role="region" aria-labelledby="${id}-q"><div><p class="copy">${esc(f.a)}</p></div></div>
</div>`;

// Delegated so re-rendered items keep working. data-accordion="single" keeps one open.
document.addEventListener('click', (e) => {
const q = e.target.closest('.acc__q');
if (!q) return;
const root = q.closest('[data-accordion]');
if (!root) return;
const open = q.getAttribute('aria-expanded') !== 'true';
if (open && root.dataset.accordion === 'single') $$('.acc__q[aria-expanded="true"]', root).forEach((b) => b.setAttribute('aria-expanded', 'false'));
q.setAttribute('aria-expanded', String(open));
});

// 2. About ---------------------------------------------------------------
const aboutProducts = $('[data-about-products]');
if (aboutProducts) {
aboutProducts.innerHTML = [...D.products].sort((a, b) => b.sold - a.sold).slice(0, 4).map(productCard).join('');
}
const aboutFaqs = $('[data-about-faqs]');
if (aboutFaqs) {
const picks = ['Which donuts are vegan?', 'Do you use artificial colours?', 'How long do the donuts stay fresh?'];
const list = picks.map((q) => D.faqs.find((f) => f.q === q)).filter(Boolean);
while (list.length < 3 && D.faqs[list.length]) list.push(D.faqs[list.length]);
aboutFaqs.innerHTML = list.map((f, i) => faqItem(f, `ab-faq-${i}`)).join('');
}
const aboutPosts = $('[data-about-posts]');
if (aboutPosts) {
const catName = (slug) => (D.postCategories.find((c) => c.slug === slug) || {}).name || '';
aboutPosts.innerHTML = [...D.posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((p) => `
<article class="ab-post">
<a class="ab-post__media" href="blog-post.html?slug=${encodeURIComponent(p.slug)}" tabindex="-1" aria-hidden="true">
<img src="images/${esc(p.img)}" alt="${esc(p.alt)}" loading="lazy" width="800" height="600">
</a>
<p class="ab-post__meta"><span class="badge badge--yuzu">${esc(catName(p.cat))}</span><time datetime="${p.date}">${date(p.date)}</time><span>${p.read} min read</span></p>
<h3 class="ab-post__title"><a href="blog-post.html?slug=${encodeURIComponent(p.slug)}">${esc(p.title)}</a></h3>
<p class="copy">${esc(p.excerpt)}</p>
</article>`).join('');
}

// Count-up numbers: start at zero, run once when scrolled into view.
const counters = $$('[data-count-to]');
if (counters.length && !reduced && 'IntersectionObserver' in window) {
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const run = (el) => {
const to = +el.dataset.countTo; const dur = 1600; const t0 = performance.now();
const tick = (t) => {
const k = Math.min(1, (t - t0) / dur); const eased = 1 - Math.pow(1 - k, 3);
el.textContent = fmt(to * eased);
if (k < 1) requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
};
counters.forEach((el) => { el.textContent = '0'; });
const io = new IntersectionObserver((entries) => entries.forEach((en) => {
if (!en.isIntersecting) return;
io.unobserve(en.target); run(en.target);
}), { threshold: 0.6 });
counters.forEach((el) => io.observe(el));
}

// 3. FAQs ----------------------------------------------------------------
const faqRoot = $('[data-faqs]');
if (faqRoot) {
const groups = [...new Set(D.faqs.map((f) => f.group))];
const input = $('[data-faq-search]', faqRoot);
const chipsEl = $('[data-faq-chips]', faqRoot);
const listEl = $('[data-faq-list]', faqRoot);
const countEl = $('[data-faq-count]', faqRoot);
const emptyEl = $('[data-faq-empty]', faqRoot);
const state = { q: param('q') || '', group: groups.includes(param('topic')) ? param('topic') : 'All' };
input.value = state.q;

chipsEl.innerHTML = ['All', ...groups].map((g) => {
const n = g === 'All' ? D.faqs.length : D.faqs.filter((f) => f.group === g).length;
return `<button class="fq-chip" type="button" data-group="${esc(g)}" aria-pressed="${g === state.group}">${esc(g)} <span>${n}</span></button>`;
}).join('');

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const mark = (text, q) => {
if (!q) return esc(text);
const i = text.toLowerCase().indexOf(q.toLowerCase());
return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
};

const render = () => {
const q = state.q.trim().toLowerCase();
const hits = D.faqs.filter((f) => (state.group === 'All' || f.group === state.group)
&& (!q || (f.q + ' ' + f.a + ' ' + f.group).toLowerCase().includes(q)));
listEl.innerHTML = groups.map((g) => {
const items = hits.filter((f) => f.group === g);
if (!items.length) return '';
return `<section class="fq-group" aria-labelledby="fq-g-${slug(g)}">
<h2 class="fq-group__title" id="fq-g-${slug(g)}">${esc(g)}</h2>
<div class="accordion" data-accordion>${items.map((f) => faqItem(f, `fq-${D.faqs.indexOf(f)}`, mark(f.q, state.q.trim()))).join('')}</div>
</section>`;
}).join('');
emptyEl.hidden = hits.length > 0;
const scope = state.group === 'All' ? '' : ` in ${state.group}`;
countEl.textContent = hits.length
? `${hits.length} question${hits.length === 1 ? '' : 's'}${scope}${q ? ` matching “${state.q.trim()}”` : ''}`
: `No questions${scope} match “${state.q.trim()}”`;
$$('.fq-chip', chipsEl).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.group === state.group)));
};

input.addEventListener('input', () => { state.q = input.value; render(); });
chipsEl.addEventListener('click', (e) => {
const c = e.target.closest('.fq-chip'); if (!c) return;
state.group = c.dataset.group; render();
});
$('[data-faq-reset]', faqRoot).addEventListener('click', () => {
state.q = ''; state.group = 'All'; input.value = ''; render(); input.focus();
});
render();
}

// 4. Contact -------------------------------------------------------------
const form = $('[data-contact-form]');
if (form) {
const topic = $('#ct-topic', form);
const preset = param('topic');
if (preset) {
const opt = [...topic.options].find((o) => o.value.toLowerCase() === preset.toLowerCase());
if (opt) topic.value = opt.value;
}
$$('[data-pick-topic]').forEach((a) => a.addEventListener('click', () => {
topic.value = a.dataset.pickTopic;
setTimeout(() => $('#ct-name', form).focus({ preventScroll: true }), 600);
}));

const legend = $('[data-contact-legend]');
if (legend) {
const tint = { downtown: 'hibiscus', eastside: 'yuzu', riverside: 'blood' };
legend.innerHTML = D.stores.map((s) => `
<li><span class="ct-legend__dot" style="--c:var(--${tint[s.id] || 'plum'})" aria-hidden="true"></span>
<span><strong>${esc(s.name)}</strong>${esc(s.address)}</span></li>`).join('');
}

const rules = {
name: (v) => (v.trim().length >= 2 ? '' : 'Tell us your name, so we know who to thank.'),
email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'That email does not look right. Try name@example.com.'),
topic: (v) => (v ? '' : 'Pick a topic so the right person reads it.'),
order: (v) => (!v.trim() || /^GR\d{6}$/i.test(v.trim()) ? '' : 'Order numbers look like GR123456.'),
message: (v) => (v.trim().length >= 10 ? '' : 'A few more words, please (10 characters or more).'),
};
const check = (field) => {
const msg = rules[field.name](field.value);
field.setAttribute('aria-invalid', String(!!msg));
$(`#${field.id}-err`).textContent = msg;
return !msg;
};
// Re-check a field as it is fixed, once it has been flagged.
form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
form.addEventListener('change', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });

const status = $('[data-contact-status]');
const success = $('[data-contact-success]');
const wrap = $('[data-contact-wrap]');
form.addEventListener('submit', (e) => {
e.preventDefault();
const fields = Object.keys(rules).map((n) => form.elements[n]);
const bad = fields.filter((f) => !check(f));
if (bad.length) {
status.textContent = `Please fix ${bad.length} field${bad.length === 1 ? '' : 's'} above.`;
bad[0].focus();
return;
}
status.textContent = '';
const name = form.elements.name.value.trim().split(/\s+/)[0];
const email = form.elements.email.value.trim();
const t = form.elements.topic.value;
wrap.hidden = true;
success.innerHTML = `
<span class="tag tag--hibiscus co-tilt">Message received</span>
<h2 class="ct-success__title" tabindex="-1">Thanks, ${esc(name)}!</h2>
<p class="copy">Your note about <strong>${esc(t.toLowerCase())}</strong> is on the pass. We will reply to <strong>${esc(email)}</strong> within one working day, probably sooner.</p>
<p class="copy ct-success__demo">Demo form: nothing was actually sent.</p>
<button class="btn btn--ghost" type="button" data-contact-again>Send another message</button>`;
$('.ct-success__title', success).focus();
form.reset();
fields.forEach((f) => f.removeAttribute('aria-invalid'));
});
success.addEventListener('click', (e) => {
if (!e.target.closest('[data-contact-again]')) return;
success.innerHTML = ''; wrap.hidden = false; $('#ct-name', form).focus();
});
}

// 5. Stores --------------------------------------------------------------
const storeList = $('[data-store-list]');
if (storeList) {
const extra = {
downtown: { tag: 'The original', tone: 'yuzu', tint: 'plum', blurb: 'Where the first fryer still lives. Grab a stool by the window and watch the dipping.' },
riverside: { tag: 'By the water', tone: 'hibiscus', tint: 'yuzu', blurb: 'A tiny kiosk on the Harbor Walk. Coffee, donuts and a bench with a view. That is the whole menu.' },
eastside: { tag: 'Newest door', tone: 'plum', tint: 'hibiscus', blurb: 'Pink door, big window, the full lineup, plus Eastside-only specials on weekends.' },
};

// "Open now" from the hours string, in New York time. Returns null if the format is unknown.
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const to24 = (h, ap) => (+h % 12) + (ap === 'pm' ? 12 : 0);
const openState = (hours) => {
let now;
try {
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
.formatToParts(new Date()).map((p) => [p.type, p.value]));
now = { day: DAYS.indexOf(parts.weekday), mins: (+parts.hour % 24) * 60 + +parts.minute };
} catch (err) { return null; }
const segs = hours.split('·').map((s) => s.trim());
for (const seg of segs) {
const m = seg.match(/^(Daily|(\w{3})(?:–(\w{3}))?)\s+(\d{1,2})(am|pm)–(\d{1,2})(am|pm)$/);
if (!m) return null;
let days;
if (m[1] === 'Daily') days = [0, 1, 2, 3, 4, 5, 6];
else {
const a = DAYS.indexOf(m[2]); const b = m[3] ? DAYS.indexOf(m[3]) : a;
if (a < 0 || b < 0) return null;
days = []; for (let d = a; ; d = (d + 1) % 7) { days.push(d); if (d === b) break; }
}
const open = to24(m[4], m[5]) * 60; const close = to24(m[6], m[7]) * 60;
if (days.includes(now.day) && now.mins >= open && now.mins < close) return { open: true, until: `${m[6]}${m[7]}` };
}
return { open: false };
};

storeList.innerHTML = D.stores.map((s, i) => {
const x = extra[s.id] || { tag: 'Dolly Donut', tone: 'yuzu', tint: 'plum', blurb: '' };
const st = openState(s.hours);
const badge = !st ? '' : st.open
? `<span class="badge badge--lime st-open">Open now · until ${st.until}</span>`
: '<span class="badge badge--ink st-open">Closed right now</span>';
const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`;
const tel = 'tel:+1' + s.phone.replace(/\D/g, '');
return `
<article class="st-card${i % 2 ? ' st-card--flip' : ''}" id="store-${s.id}" aria-labelledby="st-${s.id}-name" data-reveal>
<div class="st-card__media" style="--tint:var(--${x.tint})">
<img src="images/${esc(s.img)}" alt="${esc(s.alt)}" loading="lazy" width="1000" height="760">
<span class="tag tag--${x.tone} st-card__tag">${esc(x.tag)}</span>
</div>
<div class="st-card__body">
<div class="st-card__head">
<p class="kicker">Shop No. 0${i + 1}</p>
${badge}
</div>
<h2 class="st-card__name" id="st-${s.id}-name">${esc(s.name)}</h2>
${x.blurb ? `<p class="copy st-card__blurb">${esc(x.blurb)}</p>` : ''}
<dl class="st-card__info">
<div><dt class="label">Address</dt><dd class="copy">${esc(s.address)}</dd></div>
<div><dt class="label">Hours</dt><dd class="copy">${s.hours.split('·').map((h) => esc(h.trim())).join('<br>')}</dd></div>
<div><dt class="label">Phone</dt><dd class="copy"><a class="link" href="${tel}">${esc(s.phone)}</a></dd></div>
<div><dt class="label">Email</dt><dd class="copy"><a class="link" href="mailto:${esc(s.email)}">${esc(s.email)}</a></dd></div>
</dl>
<div class="st-card__actions">
<a class="btn btn--ink" href="${maps}" target="_blank" rel="noopener">Get directions <span aria-hidden="true">↗</span><span class="sr-only"> to ${esc(s.name)} (opens in a new tab)</span></a>
<a class="btn btn--ghost" href="${tel}">Call the shop</a>
</div>
</div>
</article>`;
}).join('');

const note = $('[data-store-note]');
if (note) note.textContent = 'Opening times shown in New York time';
const deliverCopy = $('[data-deliver-copy]');
if (deliverCopy) deliverCopy.textContent = `Seven days a week across Manhattan and Brooklyn. Fried this morning, at your door this afternoon, and free on orders over ${window.GR.money(D.freeDeliveryFrom).replace('.00', '')}.`;
if (reduced) { const svg = $('.st-route__svg'); if (svg && svg.pauseAnimations) { svg.pauseAnimations(); svg.setCurrentTime(2.5); } }
}

// 6. Privacy: highlight the section being read --------------------------
const toc = $('[data-toc]');
if (toc) {
const links = $$('a', toc);
const secs = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
let current = null;
const setActive = (id) => {
if (id === current) return;
current = id;
links.forEach((a) => {
const on = a.getAttribute('href') === '#' + id;
if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
// On mobile the list scrolls sideways: keep the active link in view.
if (on && toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: a.offsetLeft - 16, behavior: reduced ? 'auto' : 'smooth' });
});
};
// Own click handling so the heading clears the header (and the sticky chip bar on mobile).
toc.addEventListener('click', (e) => {
const a = e.target.closest('a[href^="#"]'); if (!a) return;
const target = $(a.getAttribute('href')); if (!target) return;
e.preventDefault(); e.stopPropagation();
const tocBox = toc.closest('.pv-toc');
const stuck = getComputedStyle(tocBox).position === 'sticky' && innerWidth < 992;
const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 112;
scrollToEl(target, -(headerH + (stuck ? tocBox.offsetHeight + 8 : 0) + 4));
history.replaceState(null, '', a.getAttribute('href'));
});
let ticking = false;
const update = () => {
ticking = false;
const line = innerHeight * 0.35;
let id = secs[0].id;
secs.forEach((s) => { if (s.getBoundingClientRect().top <= line) id = s.id; });
if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && secs[secs.length - 1].getBoundingClientRect().top < innerHeight) id = secs[secs.length - 1].id;
setActive(id);
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
addEventListener('resize', update);
update();
}

// 7. Coming soon countdown -----------------------------------------------
const cd = $('[data-countdown]');
if (cd) {
const [d, t] = cd.dataset.countdown.split('T'); const [Y, M, Day] = d.split('-').map(Number); const [h, m] = t.split(':').map(Number);
const target = new Date(Y, M - 1, Day, h, m, 0); // local time
const out = { d: $('[data-cd="d"]', cd), h: $('[data-cd="h"]', cd), m: $('[data-cd="m"]', cd), s: $('[data-cd="s"]', cd) };
const summary = $('[data-cd-summary]', cd);
const pad = (n) => String(n).padStart(2, '0');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
let timer = null; let lastSummary = '';
const tick = () => {
let diff = Math.max(0, target - Date.now());
const days = Math.floor(diff / 864e5); diff -= days * 864e5;
const hrs = Math.floor(diff / 36e5); diff -= hrs * 36e5;
const mins = Math.floor(diff / 6e4); diff -= mins * 6e4;
const secs = Math.floor(diff / 1e3);
out.d.textContent = pad(days); out.h.textContent = pad(hrs); out.m.textContent = pad(mins); out.s.textContent = pad(secs);
const text = target - Date.now() > 0
? `Launch in ${plural(days, 'day')}, ${plural(hrs, 'hour')} and ${plural(mins, 'minute')}: December 12 at 9am.`
: 'The Holiday Riot Box is out now.';
if (text !== lastSummary) { summary.textContent = text; lastSummary = text; }
if (target - Date.now() <= 0) {
clearInterval(timer);
cd.classList.add('is-done');
if (!$('.cs__live', cd)) cd.insertAdjacentHTML('beforeend', '<p class="cs__live"><a class="btn btn--yuzu" href="shop.html">It’s here. Shop the box</a></p>');
}
};
tick();
timer = setInterval(tick, 1000);
}

// 8. 404: if the bitten donut has not loaded, keep the drawn ring --------
const nfImg = $('[data-nf-img]');
if (nfImg) {
const zero = nfImg.closest('.nf__zero');
const ok = () => zero.classList.add('has-img');
const fail = () => { zero.classList.remove('has-img'); nfImg.hidden = true; };
if (nfImg.complete) (nfImg.naturalWidth ? ok() : fail());
else { nfImg.addEventListener('load', ok); nfImg.addEventListener('error', fail); }
}
})();
