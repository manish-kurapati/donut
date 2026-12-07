/* ==========================================================================
Dolly Donut — interactions
Smooth scroll (Lenis) + scroll-scrubbed GSAP timelines. Sections pin with
CSS position: sticky; each timeline spans its section's scroll range.
1. Helpers 2. Smooth scroll (from site.js) 3. Hero 4. Flavors 5. Story
6. Reviews 7. Journal 8. Closer + footer
========================================================================== */
(() => {
// 1. Helpers ------------------------------------------------------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu, smooth scroll and anchor links live in js/site.js (shared by every page).

// Without GSAP the page stays fully readable, just static.
if (!window.gsap || !window.ScrollTrigger) return;
gsap.registerPlugin(ScrollTrigger);

const SCRUB = reduced ? true : 1.4; // seconds the scrub trails the scroll
const vh = (n) => () => innerHeight * n / 100;
const pinned = (section, extra = {}) => ({
trigger: section, start: 'top top', end: 'bottom bottom', scrub: SCRUB, invalidateOnRefresh: true, ...extra,
});

// 2. Smooth scroll: created once in js/site.js ----------------------
const lenis = window.GR ? window.GR.lenis : null;

// 3. Hero ----------------------------------------------------------------
const hero = $('.hero');
const heroLines = $$('.hero__title .line > span');
const bits = $$('.hero .bit, .hero .sprinkle');
const mascotWrap = $('.hero__mascot');
const mascot = $('.hero__mascot img');
const marquee = $('.marquee');

gsap.set(heroLines, { yPercent: 105 });
gsap.set(bits, { scale: 0 });
gsap.set(marquee, { yPercent: 220 });
// The big donut starts off-screen top-left, as if about to roll in.
gsap.set(mascot, { x: '-75vw', y: '-95vh', rotation: -420 });

const intro = gsap.timeline({ delay: 0.25 })
.to(heroLines, { yPercent: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.12 })
.to(mascot, { x: 0, y: 0, rotation: 0, duration: 1.8, ease: 'power3.out' }, 0)
.to(bits, { scale: 1, duration: 0.7, ease: 'back.out(2.2)', stagger: { amount: 0.5, from: 'random' } }, 0.7)
.to(marquee, { yPercent: 0, duration: 0.9, ease: 'power4.out' }, 0.9);
if (reduced) intro.progress(1);

// Hover play: holes and sprinkles pop and spin; the big donut leans toward the
// cursor and twists on hover (only once its roll-in has landed).
if (!reduced && matchMedia('(hover: hover)').matches) {
bits.forEach((b) => {
b.addEventListener('mouseenter', () => gsap.to(b, { scale: 1.35, rotation: '+=' + (Math.random() < 0.5 ? -1 : 1) * 160, duration: 0.9, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' }));
b.addEventListener('mouseleave', () => gsap.to(b, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' }));
});
const followX = gsap.quickTo(mascot, 'x', { duration: 0.9, ease: 'power3.out' });
const followY = gsap.quickTo(mascot, 'y', { duration: 0.9, ease: 'power3.out' });
hero.addEventListener('mousemove', (e) => {
if (intro.isActive()) return;
followX((e.clientX / innerWidth - 0.5) * 50);
followY((e.clientY / innerHeight - 0.5) * 30);
});
hero.addEventListener('mouseleave', () => { if (!intro.isActive()) { followX(0); followY(0); } });
mascot.addEventListener('mouseenter', () => { if (!intro.isActive()) gsap.to(mascot, { scale: 1.06, rotation: 28, duration: 1, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' }); });
mascot.addEventListener('mouseleave', () => { if (!intro.isActive()) gsap.to(mascot, { scale: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.55)', overwrite: 'auto' }); });
}

// While the flavor scene slides up over the pinned hero.
const flavors = $('[data-scene="flavors"]');
const curtain = { trigger: flavors, start: 'top bottom', end: 'top top', scrub: SCRUB };
gsap.timeline({ scrollTrigger: curtain })
.to('.hero__title', { scale: 0.9, ease: 'none' }, 0)
.to('.hero__shade', { opacity: 0.6, ease: 'none' }, 0);
// Scrolling rolls it on down-right and out of frame before the curtain covers it.
gsap.to(mascotWrap, {
x: '42vw', y: '95vh', rotation: 320, ease: 'sine.in',
scrollTrigger: { trigger: flavors, start: 'top bottom', end: 'top 25%', scrub: SCRUB },
});
bits.forEach((b) => gsap.to(b, {
y: () => -innerHeight * 0.7 * b.dataset.depth, ease: 'none',
scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: SCRUB, invalidateOnRefresh: true },
}));

// 4. Flavors -------------------------------------------------------------
const FLAVORS = [
{ bg: '#F2C318', word: '#F3EEE6', text: '#23201F', tag: '#D3266E', tilt: -10 }, // strawberry sprinkle
{ bg: '#D3266E', word: '#F7B6CF', text: '#F3EEE6', tag: '#3E1F55', tilt: 8 }, // vanilla drizzle
{ bg: '#3E1F55', word: '#C6B4EE', text: '#F3EEE6', tag: '#D3266E', tilt: -6 }, // sweet hearts
{ bg: '#4F9A3A', word: '#CDEBA8', text: '#F3EEE6', tag: '#3E1F55', tilt: 12 }, // lemon drizzle
];
const stage = $('.flavors__stage', flavors);
const words = $$('.flavor-word', flavors);
words.forEach((w) => {
w.innerHTML = [...w.textContent].map((c) => `<span class="ch">${c}</span>`).join('');
});
const letters = words.map((w) => $$('.ch', w));
const items = $$('.flavor-item', flavors);
const tags = $$('.flavor-tag', flavors);
const copy = $$('.flavor-copy > span', flavors);
const sticker = $('.flavors__center .sticker', flavors);
const shadow = $('.flavors__shadow', flavors);
const n = FLAVORS.length;
const colours = (f) => ({ '--bg': f.bg, '--word': f.word, '--text': f.text, '--tagbg': f.tag });

// Everything after the first flavor starts out of frame.
gsap.set(stage, colours(FLAVORS[0]));
letters.forEach((l) => gsap.set(l, { yPercent: 101 }));
gsap.set(copy, { yPercent: 101 });
gsap.set([...tags, sticker], { scale: 0 });
gsap.set(items, { x: '-30vw', y: '-100vh', rotation: 180 });
gsap.set(shadow, { opacity: 0, scale: 0.6 });

// First flavor arrives while the section slides up over the hero.
gsap.timeline({ scrollTrigger: curtain })
.fromTo(letters[0], { yPercent: 101 }, { yPercent: 0, duration: 1, ease: 'back.out(1.7)', stagger: { amount: 0.35 }, immediateRender: false }, 0.35)
.fromTo(items[0], { x: '-30vw', y: '-100vh', rotation: 180 }, { x: 0, y: 0, rotation: FLAVORS[0].tilt, duration: 1.2, ease: 'sine.out', immediateRender: false }, 0.2)
.fromTo(copy[0], { yPercent: 101 }, { yPercent: 0, duration: 0.6, ease: 'back.out(1.7)', immediateRender: false }, 0.8)
.fromTo(shadow, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, immediateRender: false }, 1)
.fromTo([tags[0], sticker], { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.08, immediateRender: false }, 1.1);

// Pinned: each swap takes 4 units; the direction alternates every swap.
const SWAP = 4;
const ft = gsap.timeline({ defaults: { immediateRender: false }, scrollTrigger: pinned(flavors) });
for (let k = 1; k < n; k++) {
const a = k - 1, b = k, T = 0.6 + (k - 1) * SWAP;
const down = k % 2 === 1;
const out = down ? { x: '30vw', y: '100vh', rotation: FLAVORS[a].tilt - 180 } : { x: '-70vw', y: '-100vh', rotation: FLAVORS[a].tilt + 180 };
const inFrom = down ? { x: '-30vw', y: '-100vh', rotation: 180 } : { x: '80vw', y: '100vh', rotation: -180 };
ft.fromTo([tags[a], sticker], { scale: 1 }, { scale: 0, duration: 0.42, ease: 'back.in(1.7)', stagger: 0.05 }, T)
.fromTo(shadow, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6, duration: 0.5, ease: 'none' }, T)
.fromTo(letters[a], { yPercent: 0 }, { yPercent: down ? 101 : -101, duration: 2, ease: 'back.inOut(1.7)', stagger: { amount: 0.5 } }, T + 0.2)
.fromTo(letters[b], { yPercent: down ? -101 : 101 }, { yPercent: 0, duration: 1.7, ease: 'back.inOut(1.7)', stagger: { amount: 0.3 } }, T + 0.64)
.fromTo(items[a], { x: 0, y: 0, rotation: FLAVORS[a].tilt }, { ...out, duration: 2, ease: 'sine.out' }, T + 0.2)
.fromTo(items[b], inFrom, { x: 0, y: 0, rotation: FLAVORS[b].tilt, duration: 2, ease: 'sine.out' }, T + 0.2)
.fromTo(stage, colours(FLAVORS[a]), { ...colours(FLAVORS[b]), duration: 2, ease: 'none' }, T + 0.2)
.fromTo(copy[a], { yPercent: 0 }, { yPercent: -101, duration: 1.4, ease: 'back.in(1.4)' }, T + 0.5)
.fromTo(copy[b], { yPercent: 101 }, { yPercent: 0, duration: 2.2, ease: 'back.out(1.7)' }, T + 0.9)
.fromTo(shadow, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'none' }, T + 1.8)
.fromTo([tags[b], sticker], { scale: 0 }, { scale: 1, duration: 0.9, ease: 'back.out(1.7)', stagger: 0.1 }, T + 2.35);
}
// Last flavor leaves upwards as the scene ends.
const L = n - 1, TE = 0.6 + (n - 1) * SWAP + 0.4;
ft.fromTo(letters[L], { yPercent: 0 }, { yPercent: -101, duration: 1.6, ease: 'back.in(1.7)', stagger: { amount: 0.4 } }, TE)
.fromTo(copy[L], { yPercent: 0 }, { yPercent: -101, duration: 1.2, ease: 'back.in(1.7)' }, TE + 0.2)
.fromTo([tags[L], sticker], { scale: 1 }, { scale: 0, duration: 0.8, ease: 'back.in(1.7)', stagger: 0.08 }, TE + 0.2)
.fromTo(items[L], { y: 0, scale: 1 }, { y: '-30vh', scale: 0.7, duration: 1.8, ease: 'power2.in' }, TE + 0.3)
.fromTo(shadow, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: 'none' }, TE + 0.3);

// 5. Story ---------------------------------------------------------------
const story = $('[data-scene="story"]');
const panelsBox = $('.story__panels', story);
const panels = $$('.panel', story);
const features = $$('.feature', story);
const storyItem = $('.story__item', story);
const storySpin = $('.story__spin', story);
const donuts = $$('.story__donut', story); // one donut per feature
const N = features.length;
const EXIT = 0.7;
// A panel at rest leaves just a stripe showing at the right edge.
const stripe = () => parseFloat(getComputedStyle($('.story__stage', story)).getPropertyValue('--stripe')) / 100 * innerWidth;
const restX = (k) => () => panelsBox.offsetWidth - (N - k) * stripe();

panels.forEach((p, k) => k && gsap.set(p, { x: restX(k) }));
gsap.set(features.slice(1), { y: vh(25), autoAlpha: 0 });
gsap.set(donuts.slice(1), { scale: 0.5, rotation: -120, autoAlpha: 0 });

// Entrance as the section scrolls up into view.
gsap.timeline({ scrollTrigger: { trigger: story, start: 'top 85%', end: 'top top', scrub: SCRUB } })
.from($$('.story__title .line > span', story), { yPercent: 105, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.12 }, 0.2)
.from($('.story__intro .tag', story), { scale: 0, duration: 0.4, ease: 'back.out(1.7)' }, 0.6)
.from($('.story__intro p', story), { y: 30, autoAlpha: 0, duration: 0.5 }, 0.7)
.from(storyItem, { scale: 0.6, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.4)' }, 0.3)
.from($('.story__features', story), { y: vh(20), autoAlpha: 0, duration: 0.6, ease: 'back.out(1.7)' }, 0.6);

const st = gsap.timeline({ defaults: { immediateRender: false }, scrollTrigger: pinned(story) });
st.fromTo(storySpin, { rotation: -16 }, { rotation: 16, duration: N + EXIT, ease: 'none' }, 0);
// The outgoing feature is fully gone before the next one starts, so the two
// never share the frame, even if the scroll stops mid-swap.
for (let k = 1; k < N; k++) {
const T = k - 0.45;
st.fromTo(panels[k], { x: restX(k) }, { x: 0, duration: 0.55, ease: 'power3.inOut' }, T)
.fromTo(features[k - 1], { y: 0, autoAlpha: 1 }, { y: vh(-14), autoAlpha: 0, duration: 0.26, ease: 'power2.in' }, T)
.fromTo(features[k], { y: vh(18), autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.34, ease: 'back.out(1.4)' }, T + 0.28)
// The donut changes flavour with the feature: old one spins away, new one spins in.
.fromTo(donuts[k - 1], { scale: 1, rotation: 0, autoAlpha: 1 }, { scale: 0.5, rotation: 120, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, T)
.fromTo(donuts[k], { scale: 0.5, rotation: -120, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.4, ease: 'back.out(1.6)' }, T + 0.24);
}
st.fromTo(panelsBox, { scaleX: 1 }, { scaleX: 0, duration: EXIT, ease: 'power3.inOut' }, N);

// 6. Reviews -------------------------------------------------------------
const reviews = $('[data-scene="reviews"]');
const cards = $$('.review', reviews);
const deck = $('.reviews__deck', reviews);
const ROT = [0, 5, -5, 7];

// Two ribbons cross and slide in opposite directions while the section is on screen.
const ribbonST = { trigger: reviews, start: 'top bottom', end: 'bottom top', scrub: SCRUB };
gsap.to($('.ribbon__text--a textPath', reviews), { attr: { startOffset: '-45%' }, ease: 'none', scrollTrigger: ribbonST });
gsap.fromTo($('.ribbon__text--b textPath', reviews), { attr: { startOffset: '-40%' } }, { attr: { startOffset: '0%' }, ease: 'none', scrollTrigger: { ...ribbonST } });
gsap.fromTo($$('.reviews__peek', reviews), { y: 80 }, {
y: -80, ease: 'none',
scrollTrigger: { trigger: reviews, start: 'top bottom', end: 'bottom top', scrub: SCRUB },
});
gsap.timeline({ scrollTrigger: { trigger: reviews, start: 'top 75%', end: 'top top', scrub: SCRUB } })
.from($$('.reviews__head .line > span', reviews), { yPercent: 105, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.15 })
.from($('.reviews__head .tag', reviews), { scale: 0, duration: 0.4, ease: 'back.out(1.7)' }, 0.5)
.from(cards[0], { y: vh(60), rotation: -8, duration: 0.8, ease: 'back.out(0.8)' }, 0.3);

// Where each card lands once dealt: a fanned row on wide screens, a 2x2 grid on
// tablets, and the plain stack on phones.
const dealt = (k) => {
const w = deck.offsetWidth, gap = 18;
if (innerWidth >= 1100) return { x: (k - 1.5) * (w + gap), y: [10, -12, 10, -12][k], rotation: [-4, 2.5, -2.5, 4][k] };
if (innerWidth >= 768) {
const h = Math.max(...cards.map((c) => c.offsetHeight));
return { x: (k % 2 - 0.5) * (w + gap), y: (Math.floor(k / 2) - 0.5) * (h + gap) * 0.92, rotation: [-2, 2, 2, -2][k] };
}
return { x: 0, y: 0, rotation: 0 };
};

// Fit the deck to the space under the heading; phones crop the ribbon art
// instead of shrinking it so the bands stay chunky.
const revHead = $('.reviews__head', reviews);
const ribbonSvg = $('.ribbon', reviews);
const headBlock = () => revHead.offsetHeight + parseFloat(getComputedStyle(revHead).marginTop);
const fitDeck = () => {
ribbonSvg.setAttribute('preserveAspectRatio', innerWidth < 768 ? 'xMidYMin slice' : 'xMidYMin meet');
const h = Math.max(...cards.map((c) => c.offsetHeight));
const grid = innerWidth >= 768 && innerWidth < 1100;
const need = grid ? 2 * h + 18 : h + 24;
const avail = deck.clientHeight + (grid ? headBlock() : 0);
deck.style.setProperty('--fit', Math.min(1, avail / need).toFixed(3));
};
fitDeck();
ScrollTrigger.addEventListener('refreshInit', fitDeck);

gsap.set(cards.slice(1), { y: vh(110) });
const rt = gsap.timeline({ defaults: { immediateRender: false }, scrollTrigger: pinned(reviews) });
cards.forEach((c, k) => {
if (!k) return;
rt.fromTo(c, { y: vh(110), rotation: 0 }, { y: 0, rotation: ROT[k], duration: 0.5, ease: 'back.out(0.5)' }, 0.4 + (k - 1) * 0.6);
});
const DEAL = 0.4 + (cards.length - 1) * 0.6 + 0.15;
rt.fromTo(cards, { x: 0, y: 0, rotation: (k) => ROT[k] }, {
x: (k) => dealt(k).x, y: (k) => dealt(k).y, rotation: (k) => dealt(k).rotation,
duration: 0.7, ease: 'back.out(1.3)', stagger: 0.07,
}, DEAL)
// The 2x2 grid needs the heading's space on tablets, so the heading steps aside.
.fromTo($('.reviews__head', reviews), { autoAlpha: 1, y: 0 }, {
autoAlpha: () => (innerWidth >= 768 && innerWidth < 1100 ? 0 : 1), y: () => (innerWidth >= 768 && innerWidth < 1100 ? -40 : 0),
duration: 0.5, ease: 'power2.in',
}, DEAL)
.fromTo(deck, { y: 0 }, { y: () => (innerWidth >= 768 && innerWidth < 1100 ? -headBlock() / 2 : 0), duration: 0.7, ease: 'back.out(1.2)' }, DEAL)
.set({}, {}, '+=0.7');

// 7. Journal -------------------------------------------------------------
const journal = $('[data-scene="journal"]');
const jCard = $('.journal__card', journal);
gsap.timeline({ scrollTrigger: pinned(journal) })
.fromTo(jCard, { scale: () => (innerWidth < 768 ? 0.62 : 0.42), borderRadius: 16 }, { scale: 1, borderRadius: 0, duration: 0.6, ease: 'power2.inOut' }, 0)
.from($$('.journal__card h2 .line > span', journal), { yPercent: 105, duration: 0.3, ease: 'back.out(1.7)' }, 0.35)
.from($$('.post', journal), { y: 60, autoAlpha: 0, duration: 0.3, ease: 'back.out(1.4)', stagger: 0.05 }, 0.4)
.set({}, {}, 1);

// 8. Closer + footer -----------------------------------------------------
const closer = $('.closer');
gsap.timeline({ scrollTrigger: { trigger: closer, start: 'top 70%', toggleActions: 'play none none reverse' } })
.from($$('.closer__title .line > span', closer), { yPercent: 105, duration: 0.8, ease: 'back.out(1.7)', stagger: 0.12 })
.from($('.closer__mascot img', closer), { scale: 0.3, rotation: -60, duration: 1, ease: 'back.out(1.6)' }, 0.25)
.from($('.closer__mascot .item-shadow', closer), { scale: 0.3, opacity: 0, duration: 0.8 }, 0.35)
.from($('.bleep', closer), { scaleX: 0, duration: 0.5, ease: 'power4.out' }, 0.8)
.from($$('.closer__cta > *', closer), { y: 34, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.12 }, 0.95);

gsap.from($$('.footer__tagline .line > span'), {
yPercent: 105, duration: 0.8, ease: 'back.out(1.7)', stagger: 0.12,
scrollTrigger: { trigger: '.footer__card', start: 'top 80%', toggleActions: 'play none none reverse' },
});

// Images and fonts change layout once loaded; re-measure every trigger then.
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());

// Exposed for verification harnesses.
window.__scenes = { lenis, timelines: { flavors: ft, story: st, reviews: rt }, SWAP, N, EXIT };
})();
