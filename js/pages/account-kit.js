/* ==========================================================================
Checkout + account kit (shared by cart, checkout, thank-you, tracking,
coupons, account, orders and the auth pages). Loaded before the page script.
Exposes window.GRA: line thumbnails + descriptions, totals rows, order
item lists, status steps and a small form validator.
========================================================================== */
(() => {
const G = window.GR;
const D = G.data;
const { money, esc } = G;
const TINTS = ['yuzu', 'hibiscus', 'lilac', 'lime', 'blood'];

const tint = (p) => TINTS[D.products.indexOf(p) % TINTS.length];
const thumb = (p, cls = '') => `<span class="thumb ${cls}" style="--tint:var(--${tint(p)})"><img src="images/${p.img}" alt="${esc(p.alt)}" loading="lazy"></span>`;
const lineDesc = (l, p) => `${p.mini ? 'Box of 6' : G.size(l.size).label} · ${G.box(l.box).label}`;
const itemCount = (lines) => lines.reduce((n, l) => n + l.qty, 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Local calendar date as YYYY-MM-DD (offset days ahead).
const isoDay = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const today = () => isoDay(0);
const isExpired = (c) => c.expires < today();
const day = (iso, opts = { weekday: 'long', month: 'long', day: 'numeric' }) => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', opts);
const PAYMENT = { delivery: 'Pay on delivery', card: 'Card (demo)' };
const STATUSES = ['Order placed', 'Being fried', 'Out for delivery', 'Delivered'];
const statusIndex = (s) => Math.max(0, STATUSES.indexOf(s));

// Subtotal / discount / delivery / total. `code` is the coupon code shown on the discount row.
const totalsRows = (t, code) => `
<dl class="sum-rows">
<div><dt>Subtotal</dt><dd>${money(t.subtotal)}</dd></div>
${code ? `<div class="sum-rows__deal"><dt>Discount <span class="badge badge--yuzu">${esc(code)}</span></dt><dd>${t.discount ? '−' + money(t.discount) : 'Free delivery'}</dd></div>` : ''}
<div><dt>Delivery</dt><dd>${t.delivery ? money(t.delivery) : 'Free'}</dd></div>
<div class="sum-rows__total"><dt>Total</dt><dd>${money(t.total)}</dd></div>
</dl>`;

// Compact item list for orders and summaries. Lines need { id, size, box, qty, total }.
const itemList = (lines) => `
<ul class="mini-lines">
${lines.map((l) => {
const p = G.product(l.id); if (!p) return '';
return `<li class="mini-line">
<span class="mini-line__pic">${thumb(p)}<span class="mini-line__qty" aria-label="Quantity ${l.qty}">${l.qty}</span></span>
<span class="mini-line__info"><a class="mini-line__name" href="product.html?id=${p.id}">${esc(p.name)}</a><span class="mini-line__desc">${lineDesc(l, p)}</span></span>
<span class="mini-line__total">${money(l.total)}</span>
</li>`;
}).join('')}
</ul>`;

const steps = (labels, done, current) => `
<ol class="steps">${labels.map((s, i) => `<li class="${i < done ? 'is-done' : ''}${i === current ? ' is-current' : ''}"${i === current ? ' aria-current="step"' : ''}>${esc(s)}</li>`).join('')}</ol>`;

// Validator. Fields carry data-validate="required|email|phone|zip|min:8" (space separated)
// and sit in a .form-row; messages render in a .field-msg linked with aria-describedby.
const checks = {
required: (v) => v.trim() !== '' || 'This one’s required.',
email: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'That email doesn’t look right.',
phone: (v) => !v.trim() || (v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 15) || 'We need a number we can call, like (212) 555-0100.',
zip: (v) => !v.trim() || /^\d{5}(-\d{4})?$/.test(v.trim()) || 'Five digits, like 10012.',
min: (v, n) => !v || v.length >= +n || `At least ${n} characters, please.`,
checked: (v, n, el) => el.checked || 'Tick this to carry on.',
};
const fieldError = (el) => {
for (const rule of (el.dataset.validate || '').split(' ').filter(Boolean)) {
const [name, arg] = rule.split(':');
const r = checks[name] ? checks[name](el.value, arg, el) : true;
if (r !== true) return el.dataset[`msg${name[0].toUpperCase()}${name.slice(1)}`] || r;
}
return '';
};
const showError = (el, msg) => {
const row = el.closest('.form-row') || el.parentElement;
let out = row.querySelector('.field-msg');
if (!out) {
out = document.createElement('p');
out.className = 'field-msg';
out.id = `${el.id || el.name}-msg`;
row.appendChild(out);
}
out.textContent = msg;
el.setAttribute('aria-invalid', msg ? 'true' : 'false');
const ids = (el.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== out.id);
if (msg) ids.push(out.id);
if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
};
const validate = (form) => {
const bad = [];
form.querySelectorAll('[data-validate]').forEach((el) => {
const msg = fieldError(el);
showError(el, msg);
if (msg) bad.push(el);
});
if (bad.length) bad[0].focus();
return bad.length === 0;
};
// Once a field has been marked invalid, re-check it as the visitor types.
const liveValidate = (form) => {
const recheck = (e) => {
const el = e.target.closest('[data-validate]');
if (el && el.getAttribute('aria-invalid') === 'true') showError(el, fieldError(el));
};
form.addEventListener('input', recheck);
form.addEventListener('change', recheck);
};

window.GRA = { thumb, lineDesc, itemCount, plural, isoDay, today,isExpired, day, PAYMENT, STATUSES, statusIndex, totalsRows, itemList, steps, validate, liveValidate };
})();
