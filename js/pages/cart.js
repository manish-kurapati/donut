/* ==========================================================================
Bag + coupons (cart.html, coupons.html)
Bag: renders GR.store.totals() lines with quantity steppers, the free
delivery meter, the coupon form and totals; re-renders on every store change.
Coupons: ticket cards from GR.data.coupons with copy + "Apply to bag".
========================================================================== */
(() => {
const G = window.GR, A = window.GRA;
const { store, money, esc, data: D } = G;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Coupon status under a coupon form: the saved code with a remove button,
// plus a nudge when the bag has dropped below the code's minimum.
const couponState = (t) => {
const saved = store.coupon();
if (!saved) return '';
const c = D.coupons.find((x) => x.code === saved);
const short = !t.coupon && c;
return `<div class="coupon__chip${short ? ' is-paused' : ''}">
<span><strong>${esc(saved)}</strong> ${short ? `is on hold: add ${money(c.min - t.subtotal)} more to use it.` : esc(c ? c.title : '')}</span>
<button class="coupon__remove" type="button" data-remove-coupon>Remove<span class="sr-only"> coupon ${esc(saved)}</span></button>
</div>`;
};
window.GRA.couponState = couponState;

// Shared coupon form wiring (bag + checkout summary).
window.GRA.bindCoupon = (form) => {
const msg = $('[data-coupon-msg]', form);
const input = $('input', form);
form.addEventListener('submit', (e) => {
e.preventDefault();
if (!input.value.trim()) { msg.textContent = 'Type a code first.'; msg.className = 'coupon__msg is-error'; input.focus(); return; }
const res = store.applyCoupon(input.value);
msg.textContent = res.msg;
msg.className = `coupon__msg ${res.ok ? 'is-ok' : 'is-error'}`;
input.setAttribute('aria-invalid', !res.ok);
if (res.ok) input.value = '';
});
form.addEventListener('click', (e) => {
if (!e.target.closest('[data-remove-coupon]')) return;
store.removeCoupon();
msg.textContent = 'Coupon removed.';
msg.className = 'coupon__msg';
input.focus();
});
};

// Bag -----------------------------------------------------------------------
const bag = $('[data-bag]');
if (bag) {
const full = $('[data-bag-full]', bag), empty = $('[data-bag-empty]', bag);
const list = $('[data-lines]', bag), meter = $('[data-meter]', bag), totals = $('[data-totals]', bag);
const state = $('[data-coupon-state]', bag), popular = $('[data-popular]', bag), lead = $('[data-bag-lead]');
let wasEmpty = null;

const lineHTML = (l) => {
const p = l.p;
return `<li class="bline" data-key="${esc(l.key)}">
<a class="bline__pic" href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true">${A.thumb(p)}</a>
<div class="bline__info">
<p class="bline__cat">${esc(G.category(p.cat).name)}</p>
<h3 class="bline__name"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
<p class="bline__desc">${A.lineDesc(l, p)}</p>
<p class="bline__each">${money(l.unit)} each</p>
</div>
<p class="bline__unit"><span class="sr-only">Price </span>${money(l.unit)}</p>
<div class="qty bline__qty">
<button type="button" data-step="-1" data-key="${esc(l.key)}" aria-label="One fewer ${esc(p.name)}">−</button>
<input type="number" min="1" max="99" value="${l.qty}" inputmode="numeric" data-qty="${esc(l.key)}" aria-label="Quantity of ${esc(p.name)}">
<button type="button" data-step="1" data-key="${esc(l.key)}" aria-label="One more ${esc(p.name)}">+</button>
</div>
<p class="bline__total"><span class="sr-only">Line total </span>${money(l.total)}</p>
<button class="bline__remove" type="button" data-remove-line="${esc(l.key)}" aria-label="Remove ${esc(p.name)} from your bag">${G.icon.close}</button>
</li>`;
};

const meterHTML = (t) => {
const goal = D.freeDeliveryFrom;
const spend = t.subtotal - t.discount;
const unlocked = t.delivery === 0;
const pct = unlocked ? 100 : Math.min(100, Math.max(4, (spend / goal) * 100));
return `<div class="meter__text">
<p class="meter__msg">${unlocked ? '<strong>Free delivery unlocked.</strong> The courier’s on us.' : `<strong>${money(goal - spend)} away</strong> from free delivery.`}</p>
<span class="label">${money(goal).replace('.00', '')} goal</span>
</div>
<div class="meter__track" role="progressbar" aria-label="Progress to free delivery" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><span style="width:${pct}%"></span></div>`;
};

const render = () => {
// Keep keyboard focus on the same stepper button after a re-render.
const f = document.activeElement;
const keep = f && bag.contains(f) && f.dataset.key ? `[data-step="${f.dataset.step}"][data-key="${CSS.escape(f.dataset.key)}"]` : null;

const t = store.totals();
const isEmpty = !t.lines.length;
full.hidden = isEmpty;
empty.hidden = !isEmpty;
const n = A.itemCount(t.lines);
lead.textContent = isEmpty ? 'Empty for now. Let’s change that.' : `${A.plural(n, 'item')} waiting. Check out before someone else claims them.`;

if (isEmpty) {
if (wasEmpty !== true) popular.innerHTML = [...D.products].sort((a, b) => b.sold - a.sold).slice(0, 4).map(G.productCard).join('');
} else {
list.innerHTML = t.lines.map(lineHTML).join('');
meter.innerHTML = meterHTML(t);
meter.classList.toggle('is-done', t.delivery === 0);
totals.innerHTML = A.totalsRows(t, t.coupon && t.coupon.code);
state.innerHTML = couponState(t);
}
// First paint only: let the shared DOMContentLoaded reveal animate the visible branch.
if (wasEmpty === null) (isEmpty ? popular : list).setAttribute('data-reveal-stagger', '');
wasEmpty = isEmpty;
if (keep) { const el = $(keep, bag); if (el) el.focus(); }
};

bag.addEventListener('click', (e) => {
const step = e.target.closest('[data-step]');
if (step) {
const line = store.cart().find((l) => l.key === step.dataset.key);
if (line) store.setQty(line.key, Math.min(99, line.qty + +step.dataset.step));
if (line && line.qty + +step.dataset.step < 1) G.toast(`${G.product(line.id).name} removed from your bag`);
return;
}
const rm = e.target.closest('[data-remove-line]');
if (rm) {
const line = store.cart().find((l) => l.key === rm.dataset.removeLine);
store.setQty(rm.dataset.removeLine, 0);
if (line) G.toast(`${G.product(line.id).name} removed from your bag`);
}
});
bag.addEventListener('change', (e) => {
const input = e.target.closest('[data-qty]');
if (!input) return;
const q = Math.max(0, Math.min(99, Math.round(+input.value) || 0));
store.setQty(input.dataset.qty, q);
});

window.GRA.bindCoupon($('[data-coupon-form]', bag));
store.on(render);
render();
}

// Coupons page -----------------------------------------------------------
const wallet = $('[data-coupons]');
if (wallet) {
const stub = (c) => {
if (c.type === 'percent') return `<span class="ticket__big">${c.value}%</span><span class="label">off</span>`;
if (c.type === 'fixed') return `<span class="ticket__big">$${c.value}</span><span class="label">off</span>`;
return '<span class="ticket__big ticket__big--word">Free</span><span class="label">delivery</span>';
};
const colours = ['hibiscus', 'yuzu', 'plum', 'lime'];
const colour = (c) => colours[D.coupons.indexOf(c) % colours.length];
const render = () => {
const saved = store.coupon();
const sorted = [...D.coupons].sort((a, b) => A.isExpired(a) - A.isExpired(b));
wallet.innerHTML = sorted.map((c) => {
const expired = A.isExpired(c);
const inBag = saved === c.code && !expired;
return `<li class="ticket${expired ? ' is-expired' : ''}" style="--stub:var(--${colour(c)})${colour(c) === 'yuzu' ? ';--stub-ink:var(--ink)' : ''}">
<div class="ticket__stub">${stub(c)}</div>
<div class="ticket__body">
<div class="ticket__top">
<h2 class="ticket__title">${esc(c.title)}</h2>
${expired ? '<span class="badge badge--ink">Expired</span>' : inBag ? '<span class="badge badge--lime">In your bag</span>' : ''}
</div>
<p class="copy ticket__detail">${esc(c.detail)}</p>
<dl class="ticket__meta">
<div><dt class="label">Min spend</dt><dd>${c.min ? money(c.min) : 'None'}</dd></div>
<div><dt class="label">${expired ? 'Expired' : 'Use by'}</dt><dd>${G.date(c.expires)}</dd></div>
</dl>
<div class="ticket__actions">
<button class="ticket__code" type="button" data-copy="${esc(c.code)}" ${expired ? 'disabled' : ''} aria-label="Copy code ${esc(c.code)}"><span>${esc(c.code)}</span><small aria-hidden="true">Copy</small></button>
<button class="btn btn--ink btn--sm" type="button" data-apply="${esc(c.code)}" ${expired || inBag ? 'disabled' : ''}>${inBag ? 'Applied' : 'Apply to bag'}</button>
</div>
</div>
</li>`;
}).join('');
};
wallet.addEventListener('click', (e) => {
const b = e.target.closest('[data-apply]');
if (!b) return;
const res = store.applyCoupon(b.dataset.apply);
G.toast(res.msg, res.ok ? { href: 'cart.html', label: 'View bag' } : (store.cartCount() ? null : { href: 'shop.html', label: 'Shop' }));
});
store.on(render);
render();
}
})();
