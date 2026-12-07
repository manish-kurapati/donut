/* ==========================================================================
Checkout, thank-you and order tracking
(checkout.html, thank-you.html, order-tracking.html)
Checkout validates inline, then GR.store.placeOrder() and off to
thank-you.html, which reads GR.store.lastOrder(). Tracking matches an
order ID + email against GR.store.orders(), plus the demo order DD104221.
========================================================================== */
(() => {
const G = window.GR, A = window.GRA;
const { store, money, esc, data: D } = G;
const $ = (s, el = document) => el.querySelector(s);

// Checkout ----------------------------------------------------------------
const co = $('[data-checkout]');
if (co) {
const form = $('[data-co-form]', co);
const full = $('[data-co-full]', co), empty = $('[data-co-empty]', co);
const lines = $('[data-co-lines]', co), totals = $('[data-co-totals]', co), couponBox = $('[data-coupon-state]', co);
const placeBtn = $('[data-place]', co), status = $('[data-co-status]', co);
let placing = false, first = true;

// Next five delivery days, starting tomorrow (today's batch is already spoken for).
$('[data-co-dates]', co).innerHTML = '<option value="">Choose a day</option>' + [1, 2, 3, 4, 5].map((n) => {
const iso = A.isoDay(n);
return `<option value="${iso}">${n === 1 ? 'Tomorrow, ' : ''}${A.day(iso, { weekday: 'short', month: 'short', day: 'numeric' })}</option>`;
}).join('');

// A logged-in visitor gets their name and email filled in.
const u = store.user();
if (u) { form.elements.fullname.value = u.name || ''; form.elements.email.value = u.email || ''; }

const render = () => {
if (placing) return;
const t = store.totals();
const isEmpty = !t.lines.length;
full.hidden = isEmpty;
empty.hidden = !isEmpty;
if (isEmpty) return;
lines.innerHTML = A.itemList(t.lines);
totals.innerHTML = A.totalsRows(t, t.coupon && t.coupon.code);
couponBox.innerHTML = A.couponState(t);
placeBtn.textContent = `Place order · ${money(t.total)}`;
if (first) { lines.firstElementChild.setAttribute('data-reveal-stagger', ''); first = false; }
};

// Card option only shows the demo notice; there are never card inputs.
const cardNote = $('[data-card-note]', co);
form.addEventListener('change', (e) => {
if (e.target.name === 'payment') cardNote.hidden = form.elements.payment.value !== 'card';
});

A.liveValidate(form);
form.addEventListener('submit', (e) => {
e.preventDefault();
if (!A.validate(form)) {
const n = form.querySelectorAll('[aria-invalid="true"]').length;
status.textContent = `${A.plural(n, 'field')} need${n === 1 ? 's' : ''} a quick look before we can fry.`;
status.classList.add('is-error');
return;
}
status.textContent = '';
status.classList.remove('is-error');
const v = (k) => form.elements[k].value.trim();
placing = true;
placeBtn.disabled = true;
placeBtn.textContent = 'Placing your order…';
store.placeOrder({
name: v('fullname'), email: v('email'), phone: v('phone'),
address: [v('address'), v('apartment')].filter(Boolean).join(', '),
city: v('city'), zip: v('zip'), date: v('date'), slot: v('slot'), notes: v('notes'),
payment: form.elements.payment.value,
placed: A.today(),
});
location.href = 'thank-you.html';
});

A.bindCoupon($('[data-coupon-form]', co));
store.on(render);
render();
}

// Order details block, shared by thank-you and tracking.
const detailsList = (o) => `
<dl class="facts">
<div><dt class="label">Order number</dt><dd>${esc(o.id)}</dd></div>
<div><dt class="label">Placed on</dt><dd>${G.date(o.date)}</dd></div>
<div><dt class="label">Delivery</dt><dd>${A.day(o.deliver || o.date)}</dd></div>
<div><dt class="label">Time slot</dt><dd>${esc(o.slot || 'Any time')}</dd></div>
<div><dt class="label">Deliver to</dt><dd>${esc(o.name)}<br>${esc(o.address)}<br>${esc(o.city)} ${esc(o.zip)}</dd></div>
<div><dt class="label">Payment</dt><dd>${esc(A.PAYMENT[o.payment] || 'Pay on delivery')}</dd></div>
</dl>`;
// placeOrder() spreads the details over the order, so `date` ends up as the
// chosen delivery day; checkout also passes `placed` (the day it was ordered).
const view = (o) => ({ ...o, deliver: o.date, date: o.placed || o.date });

// Thank you ---------------------------------------------------------------
const thanks = $('[data-thanks]');
if (thanks) {
const o = store.lastOrder();
if (!o) {
thanks.innerHTML = `
<section class="page-hero page-hero--hibiscus ty-hero">
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><span>Order placed</span></nav>
<h1 class="page-hero__title"><span class="line"><span>No order</span></span><span class="line"><span>here yet</span></span></h1>
<p class="page-hero__lead copy">This page lights up right after you check out. If you already ordered, track it with your order number.</p>
</section>
<div class="wrap ac-section ty-none">
<div class="empty">
<span class="empty__ring" aria-hidden="true"></span>
<h2>Nothing to celebrate (yet)</h2>
<p class="copy">Fill a bag, pick a slot and you’ll land back here with a shiny new order number.</p>
<div class="btn-row"><a class="btn btn--ink btn--lg" href="shop.html">Shop all donuts</a><a class="btn btn--ghost btn--lg" href="order-tracking.html">Track an order</a></div>
</div>
</div>`;
} else {
const ov = view(o);
const firstName = String(o.name || '').split(' ')[0] || 'friend';
document.title = `Order ${o.id} placed — Dolly Donut`;
thanks.innerHTML = `
<section class="page-hero page-hero--hibiscus ty-hero">
<span class="sprinkle" style="left:7%;top:22%;--c:var(--yuzu);--r:30deg"></span>
<span class="sprinkle" style="left:14%;top:68%;--c:var(--lilac);--r:-42deg"></span>
<span class="sprinkle" style="left:24%;top:38%;--c:var(--cream);--r:12deg"></span>
<span class="sprinkle" style="right:9%;top:26%;--c:var(--lime);--r:64deg"></span>
<span class="sprinkle" style="right:16%;top:70%;--c:var(--yuzu);--r:-20deg"></span>
<span class="sprinkle" style="right:26%;top:16%;--c:var(--lilac);--r:40deg"></span>
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><span>Order placed</span></nav>
<p class="ty-hero__badge" aria-hidden="true">${G.icon.bag}</p>
<h1 class="page-hero__title"><span class="line"><span>Order’s in.</span></span><span class="line"><span>Fryer’s on.</span></span></h1>
<p class="page-hero__lead copy">Thanks, ${esc(firstName)}. Your donuts are booked for ${esc(A.day(ov.deliver))}, ${esc(o.slot)}. Keep this number handy.</p>
<p class="ty-hero__num"><span class="label">Order number</span><strong>${esc(o.id)}</strong></p>
</section>

<div class="wrap ac-section ty">
<section class="panel ty__progress" data-reveal aria-labelledby="ty-progress-title">
<h2 class="ty__h" id="ty-progress-title">Where it’s at</h2>
${A.steps(A.STATUSES, 2, 1)}
</section>

<div class="ty__grid">
<section class="panel" data-reveal aria-labelledby="ty-details-title">
<h2 class="ty__h" id="ty-details-title">The details</h2>
${detailsList(ov)}
${o.notes ? `<p class="ty__notes copy"><span class="label">Notes for the courier</span>${esc(o.notes)}</p>` : ''}
</section>
<section class="panel" data-reveal aria-labelledby="ty-items-title">
<h2 class="ty__h" id="ty-items-title">${A.plural(A.itemCount(o.lines), 'item')}</h2>
${A.itemList(o.lines)}
${A.totalsRows(o, o.coupon)}
</section>
</div>

<div class="btn-row btn-row--center" data-reveal>
<a class="btn btn--ink btn--lg" href="order-tracking.html?id=${encodeURIComponent(o.id)}">Track this order</a>
<a class="btn btn--ghost btn--lg" href="shop.html">Keep shopping</a>
</div>
</div>`;
}
}

// Order tracking ------------------------------------------------------------
const trk = $('[data-track]');
if (trk) {
const form = $('[data-track-form]', trk), f = form.elements, msg = $('[data-track-msg]', trk), out = $('[data-track-result]', trk);
const DEMO_ID = 'DD104221';
const demoOrder = () => {
const picks = [['salted-caramel', 'half', 'plain', 1], ['lemon-drizzle', 'single', 'plain', 2], ['sprinkle-bites', 'single', 'gift', 1]];
const lines = picks.map(([id, size, box, qty]) => { const unit = G.linePrice(G.product(id), size, box); return { id, size, box, qty, unit, total: unit * qty }; });
const subtotal = lines.reduce((n, l) => n + l.total, 0);
const delivery = subtotal >= D.freeDeliveryFrom ? 0 : D.deliveryFee;
return { id: DEMO_ID, placed: A.today(), date: A.today(), slot: '10am–noon', status: 'Out for delivery', name: 'Sam Rivera', address: '42 Harbor Walk', city: 'Brooklyn', zip: '11201', payment: 'delivery', lines, subtotal, discount: 0, delivery, total: subtotal + delivery };
};
const notes = ['Received and confirmed.', 'Our 5am crew is glazing it now.', 'On a bike, glaze side up.', 'On your doorstep. Go, go, go.'];

const show = (o) => {
const ov = view(o);
const at = A.statusIndex(o.status);
out.innerHTML = `
<div class="trk__grid">
<section class="panel trk__status" aria-labelledby="trk-status-title">
<div class="trk__head">
<div><p class="label">Order ${esc(o.id)}</p><h2 class="ty__h" id="trk-status-title">${esc(o.status)}</h2></div>
<span class="badge ${at >= 2 ? 'badge--lime' : 'badge--yuzu'}">${at >= 3 ? 'Delivered' : 'On its way'}</span>
</div>
<p class="copy trk__eta">Arriving ${esc(A.day(ov.deliver))}, ${esc(o.slot)}.</p>
<ol class="timeline">
${A.STATUSES.map((s, i) => `<li class="timeline__step${i < at ? ' is-done' : ''}${i === at ? ' is-now' : ''}"${i === at ? ' aria-current="step"' : ''}>
<span class="timeline__dot" aria-hidden="true"></span>
<span class="timeline__label">${esc(s)}${i === at ? ' <span class="badge badge--pink">Now</span>' : ''}</span>
<span class="timeline__note copy">${i <= at ? notes[i] : 'Coming up.'}</span>
</li>`).join('')}
</ol>
${detailsList(ov)}
</section>
<section class="panel" aria-labelledby="trk-items-title">
<h2 class="ty__h" id="trk-items-title">In the box</h2>
${A.itemList(o.lines)}
${A.totalsRows(o, o.coupon)}
</section>
</div>`;
};

A.liveValidate(form);
form.addEventListener('submit', (e) => {
e.preventDefault();
out.innerHTML = '';
msg.textContent = '';
msg.classList.remove('is-error');
if (!A.validate(form)) return;
const id = f.order.value.trim().toUpperCase();
const email = f.email.value.trim().toLowerCase();
if (id === DEMO_ID) { show(demoOrder()); msg.textContent = 'Found the demo order. Here’s where it’s at.'; return; }
const o = store.orders().find((x) => x.id === id);
if (o && String(o.email).toLowerCase() === email) { show(o); msg.textContent = `Found order ${o.id}.`; return; }
msg.textContent = o ? 'That order number exists, but not with that email. Try the one you used at checkout.' : 'We couldn’t find that order. Check the number on your confirmation, it starts with GR.';
msg.classList.add('is-error');
f.order.setAttribute('aria-invalid', 'true');
f.order.focus();
});
form.addEventListener('click', (e) => {
if (!e.target.closest('[data-demo]')) return;
f.order.value = DEMO_ID;
if (!f.email.value.trim()) f.email.value = 'sam@example.com';
form.requestSubmit();
});

const pre = G.param('id');
if (pre) { f.order.value = pre.toUpperCase(); f.email.focus({ preventScroll: true }); }
}
})();
