/* ==========================================================================
Account (account.html, orders.html, login.html, register.html,
forgot-password.html)
Demo account only: GR.store.login(name, email) keeps a name and email in
this browser. Passwords are checked for presence/length and then cleared;
they are never stored or sent anywhere.
========================================================================== */
(() => {
const G = window.GR, A = window.GRA;
const { store, money, esc, data: D } = G;
const $ = (s, el = document) => el.querySelector(s);

// "rosa.delgado@example.com" -> "Rosa Delgado"
const nameFromEmail = (email) => email.split('@')[0].split(/[._-]+/).filter(Boolean)
.map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') || 'Friend';
const firstName = (u) => String(u.name).split(' ')[0];

// Wire a login / register form. On success the password field is cleared.
const bindAuth = (form, kind, done) => {
if (!form) return;
A.liveValidate(form);
form.addEventListener('submit', (e) => {
e.preventDefault();
if (!A.validate(form)) return;
const f = form.elements;
const email = f.email.value.trim();
const name = kind === 'register' ? f.fullname.value.trim() : nameFromEmail(email);
form.reset();
store.login(name, email);
done(name);
});
};

const statusBadge = (s) => `<span class="badge ${s === 'Delivered' ? 'badge--lime' : s === 'Out for delivery' ? 'badge--pink' : 'badge--yuzu'}">${esc(s)}</span>`;

// Account ------------------------------------------------------------------
const acct = $('[data-account]');
if (acct) {
const lead = $('[data-acct-lead]');
let mode = null;

const loggedOut = () => `
<div class="acct-auth">
<section class="panel acct-auth__panel" aria-labelledby="acct-login-title" data-reveal>
<p class="kicker">Been here before?</p>
<h2 class="acct-auth__title" id="acct-login-title">Log in</h2>
<form class="auth__form" data-login-form novalidate>
<div class="form-row">
<label for="al-email">Email</label>
<input class="field" id="al-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" data-validate="required email" data-msg-required="Add the email you signed up with.">
</div>
<div class="form-row">
<label for="al-pass">Password</label>
<input class="field" id="al-pass" name="password" type="password" autocomplete="current-password" placeholder="Your password" data-validate="required" data-msg-required="Add your password.">
</div>
<div class="auth__line">
<label class="check"><input type="checkbox" name="remember" checked> Remember me</label>
<a class="link auth__small" href="forgot-password.html">Forgot password?</a>
</div>
<button class="btn btn--ink btn--lg btn--block" type="submit">Log in</button>
</form>
</section>
<section class="panel acct-auth__panel acct-auth__panel--join" aria-labelledby="acct-join-title" data-reveal>
<p class="kicker">New around here?</p>
<h2 class="acct-auth__title" id="acct-join-title">Create account</h2>
<form class="auth__form" data-register-form novalidate>
<div class="form-row">
<label for="ar-name">Name</label>
<input class="field" id="ar-name" name="fullname" type="text" autocomplete="name" placeholder="Rosa Delgado" data-validate="required" data-msg-required="What should we call you?">
</div>
<div class="form-row">
<label for="ar-email">Email</label>
<input class="field" id="ar-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" data-validate="required email" data-msg-required="We need an email for your receipts.">
</div>
<div class="form-row">
<label for="ar-pass">Password</label>
<input class="field" id="ar-pass" name="password" type="password" autocomplete="new-password" placeholder="8 characters or more" data-validate="required min:8" data-msg-required="Pick a password.">
</div>
<button class="btn btn--pink btn--lg btn--block" type="submit">Create account</button>
</form>
</section>
</div>
<p class="auth__demo auth__demo--center">Demo store: your name and email stay in this browser. Passwords are never saved.</p>`;

const tile = (href, label, value, copy, colour) => `
<a class="tile tile--${colour}" href="${href}">
<span class="tile__label label">${label}</span>
<span class="tile__value">${value}</span>
<span class="tile__copy copy">${copy}</span>
<span class="tile__go" aria-hidden="true">→</span>
</a>`;

const dashboard = (u) => {
const orders = store.orders();
const live = D.coupons.filter((c) => !A.isExpired(c)).length;
const wish = store.wishlist().length;
const last = orders[0];
return `
<section class="acct-hello" data-reveal>
<div>
<p class="kicker">Member since ${G.date(u.since)}</p>
<h2 class="acct-hello__title" tabindex="-1" data-hello>Hey, ${esc(firstName(u))}</h2>
<p class="copy">Logged in as ${esc(u.email)}. Good to see you before the 5am batch sells out.</p>
</div>
<button class="btn btn--ghost" type="button" data-logout>Log out</button>
</section>

<div class="tiles" data-reveal-stagger>
${tile('orders.html', 'Orders', orders.length, orders.length ? 'Every box, in order.' : 'Nothing yet. Soon.', 'yuzu')}
${tile('coupons.html', 'Coupons', live, 'Codes ready to spend.', 'hibiscus')}
${tile('wishlist.html', 'Wishlist', wish, wish ? 'Donuts you’re eyeing.' : 'Tap the heart on any donut.', 'lime')}
${tile('order-tracking.html', 'Track an order', '<span class="tile__word">Where?</span>', 'Follow a box to your door.', 'plum')}
<div class="tile tile--static">
<span class="tile__label label">Saved address</span>
<span class="tile__copy copy">${last ? `${esc(last.address)}<br>${esc(last.city)} ${esc(last.zip)}` : 'No address saved yet. Your first checkout fills this in.'}</span>
</div>
</div>

<section class="panel acct-recent" aria-labelledby="acct-recent-title" data-reveal>
<div class="sum__head">
<h2 class="sum__title" id="acct-recent-title">Recent orders</h2>
${orders.length ? '<a class="link label" href="orders.html">See all</a>' : ''}
</div>
${orders.length ? `<ul class="recent">${orders.slice(0, 3).map((o) => `
<li class="recent__row">
<span class="recent__pics" aria-hidden="true">${o.lines.slice(0, 3).map((l) => A.thumb(G.product(l.id))).join('')}</span>
<span class="recent__info"><strong>${esc(o.id)}</strong><span>${G.date(o.placed || o.date)} · ${A.plural(A.itemCount(o.lines), 'item')}</span></span>
${statusBadge(o.status)}
<span class="recent__total">${money(o.total)}</span>
<a class="btn btn--sm btn--ghost" href="order-tracking.html?id=${encodeURIComponent(o.id)}">Track<span class="sr-only"> order ${esc(o.id)}</span></a>
</li>`).join('')}</ul>`
: '<p class="copy acct-recent__none">No orders yet. Your future self is already hungry. <a class="link" href="shop.html">Start a box</a>.</p>'}
</section>`;
};

const render = () => {
const u = store.user();
const next = u ? 'in' : 'out';
// Only rebuild when the mode flips (or the dashboard numbers change), so
// half-typed forms survive unrelated store updates.
if (next === 'out' && mode === 'out') return;
const firstPaint = mode === null;
mode = next;
lead.textContent = u ? 'Orders, coupons and favourites, all in one sticky place.' : 'Log in to see your orders, coupons and saved favourites.';
acct.innerHTML = u ? dashboard(u) : loggedOut();
if (!firstPaint) acct.querySelectorAll('[data-reveal], [data-reveal-stagger]').forEach((el) => { el.removeAttribute('data-reveal'); el.removeAttribute('data-reveal-stagger'); });
if (!u) {
const greet = (name) => { G.toast(`Welcome, ${name.split(' ')[0]}. Your account is ready.`); const h = $('[data-hello]', acct); if (h) h.focus({ preventScroll: true }); };
bindAuth($('[data-login-form]', acct), 'login', greet);
bindAuth($('[data-register-form]', acct), 'register', greet);
}
};
acct.addEventListener('click', (e) => {
if (!e.target.closest('[data-logout]')) return;
store.logout();
G.toast('Logged out. The donuts will miss you.');
});
store.on(render);
render();
}

// Orders -------------------------------------------------------------------
const ordersRoot = $('[data-orders]');
if (ordersRoot) {
const open = new Set();
const render = () => {
const u = store.user();
if (!u) {
ordersRoot.innerHTML = `
<div class="empty">
<span class="empty__ring" aria-hidden="true"></span>
<h2>Log in to see your orders</h2>
<p class="copy">Your order history lives behind your account. It takes ten seconds, promise.</p>
<div class="btn-row"><a class="btn btn--ink btn--lg" href="login.html">Log in</a><a class="btn btn--ghost btn--lg" href="register.html">Create account</a></div>
</div>`;
return;
}
const orders = store.orders();
if (!orders.length) {
ordersRoot.innerHTML = `
<div class="empty">
<span class="empty__ring" aria-hidden="true"></span>
<h2>No orders yet</h2>
<p class="copy">Once you check out, every box shows up here with its date, total and status.</p>
<a class="btn btn--ink btn--lg" href="shop.html">Shop all donuts</a>
</div>`;
return;
}
ordersRoot.innerHTML = `
<div class="panel orders">
<div class="sum__head">
<h2 class="sum__title">${A.plural(orders.length, 'order')}</h2>
<a class="link label" href="account.html">Back to account</a>
</div>
<table class="table orders__table">
<thead><tr><th scope="col">Order</th><th scope="col">Date</th><th scope="col">Items</th><th scope="col">Total</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Details</span></th></tr></thead>
${orders.map((o) => {
const isOpen = open.has(o.id);
return `<tbody class="orders__group${isOpen ? ' is-open' : ''}">
<tr class="orders__row">
<th scope="row" data-th="Order">${esc(o.id)}</th>
<td data-th="Date">${G.date(o.placed || o.date)}</td>
<td data-th="Items">${A.itemCount(o.lines)}</td>
<td data-th="Total" class="orders__total">${money(o.total)}</td>
<td data-th="Status">${statusBadge(o.status)}</td>
<td class="orders__act"><button class="btn btn--sm ${isOpen ? 'btn--ink' : 'btn--ghost'}" type="button" data-view="${esc(o.id)}" aria-expanded="${isOpen}" aria-controls="od-${esc(o.id)}">${isOpen ? 'Hide' : 'View'}<span class="sr-only"> order ${esc(o.id)}</span></button></td>
</tr>
<tr class="orders__detail" id="od-${esc(o.id)}" ${isOpen ? '' : 'hidden'}>
<td colspan="6">
<div class="orders__inner">
${A.itemList(o.lines)}
<div class="orders__side">
${A.totalsRows(o, o.coupon)}
<p class="copy orders__ship">Delivery ${esc(A.day(o.date))}, ${esc(o.slot || '')}<br>${esc(o.address || '')}, ${esc(o.city || '')}</p>
<a class="btn btn--sm btn--ink" href="order-tracking.html?id=${encodeURIComponent(o.id)}">Track this order</a>
</div>
</div>
</td>
</tr>
</tbody>`;
}).join('')}
</table>
</div>`;
};
ordersRoot.addEventListener('click', (e) => {
const b = e.target.closest('[data-view]');
if (!b) return;
const id = b.dataset.view;
open.has(id) ? open.delete(id) : open.add(id);
render();
const again = ordersRoot.querySelector(`[data-view="${CSS.escape(id)}"]`);
if (again) again.focus();
});
store.on(render);
render();
}

// Standalone auth pages ----------------------------------------------------------
const auth = $('[data-auth]');
if (auth) {
const already = $('[data-already]', auth);
const u = store.user();
if (already && u) {
already.hidden = false;
already.innerHTML = `<span>You’re already logged in as <strong>${esc(u.name)}</strong>. <a class="link" href="account.html">Go to your account</a></span>`;
}
const toAccount = () => { location.href = 'account.html'; };
bindAuth($('[data-login-form]', auth), 'login', toAccount);
bindAuth($('[data-register-form]', auth), 'register', toAccount);

const forgot = $('[data-forgot-form]', auth);
if (forgot) {
const msg = $('[data-forgot-msg]', forgot);
A.liveValidate(forgot);
forgot.addEventListener('submit', (e) => {
e.preventDefault();
msg.textContent = '';
if (!A.validate(forgot)) return;
forgot.reset();
msg.textContent = 'If that email has an account, a reset link is on its way. Check your inbox (and the spam folder, just in case).';
});
}
}
})();
