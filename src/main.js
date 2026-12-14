import { TOPPINGS, makeSprites, scatter } from './toppings.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const gbp = (n) => '£' + n.toFixed(2);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ data
const PIZZAS = [
  { id: 'pepperoni', name: 'Pepperoni Classic', price: 12.9, tops: ['pepperoni'], desc: 'Rich tomato sauce, stretchy mozzarella and a full layer of crisp-edged pepperoni.' },
  { id: 'supreme', name: 'Supreme', price: 14.5, tops: ['pepperoni', 'mushroom', 'olive', 'pepper'], desc: 'Pepperoni, sausage, mushrooms, black olives and green peppers on a golden base.' },
  { id: 'funghi', name: 'Ham & Mushroom', price: 13.5, tops: ['ham', 'mushroom'], desc: 'Roast ham and sliced chestnut mushrooms over mozzarella and a garlic tomato sauce.' },
  { id: 'olive', name: 'Garden Veggie', price: 12.5, tops: ['olive', 'pepper', 'tomato'], desc: 'Black olives, green peppers and cherry tomatoes with a pinch of chilli flakes.' },
  { id: 'onion', name: 'Farmhouse', price: 14.2, tops: ['onion', 'mushroom', 'ham', 'corn'], desc: 'Red onion, mushrooms, ham and sweetcorn on a smoky tomato sauce.' },
  { id: 'diavola', name: 'Tomato Rustica', price: 13.2, tops: ['tomato', 'ham', 'basil'], desc: 'Chopped tomatoes, crumbled ham and black pepper on a hand-stretched sourdough base.' },
];
const HERO = ['pepperoni', 'supreme', 'funghi', 'olive'];
const MENU = {
  Pizzas: PIZZAS.map((p) => ({ ...p, img: `/img/pizza/${p.id}.webp`, round: true })),
  Burgers: [
    { id: 'cheeseburger', name: 'Classic Cheeseburger', price: 9.5, desc: 'Beef patty, cheddar, lettuce, tomato, onion and house sauce.' },
    { id: 'smash', name: 'Double Smash', price: 11.9, desc: 'Two smashed patties, double American cheese, pickles.' },
    { id: 'deluxe', name: 'Rosso Deluxe', price: 10.9, desc: 'Beef, cheddar, red onion, tomato and crisp lettuce on a soft bun.' },
    { id: 'brioche', name: 'Brioche Melt', price: 10.5, desc: 'Beef, melted cheese and tomato on a glazed brioche bun.' },
  ],
  Sides: [
    { id: 'wings', name: 'BBQ Wings & Fries', price: 7.9, desc: 'Sticky smoked wings with a pile of skin-on fries.' },
    { id: 'basket', name: 'Crispy Chicken Basket', price: 8.5, desc: 'Buttermilk chicken, fries and two dips.' },
    { id: 'bites', name: 'Chicken Bites', price: 5.9, desc: 'Golden bites with garlic mayo.' },
  ],
  Drinks: [
    { id: 'cola', name: 'Cola', price: 2.2, desc: 'Ice cold, 330 ml.' },
    { id: 'lemon', name: 'Sparkling Lemonade', price: 2.4, desc: 'Fresh lemon, lightly sparkling.' },
    { id: 'icedtea', name: 'Iced Tea', price: 2.6, desc: 'Brewed black tea, lime and ice.' },
    { id: 'strawberry', name: 'Strawberry Shake', price: 4.5, desc: 'Real strawberries and vanilla ice cream.' },
    { id: 'cookie', name: 'Cookies & Cream Shake', price: 4.9, desc: 'Chocolate cookies, cream and a fudge drizzle.' },
    { id: 'vanilla', name: 'Vanilla Shake', price: 4.2, desc: 'Madagascan vanilla, topped with sprinkles.' },
  ],
  Desserts: [
    { id: 'lava', name: 'Salted Caramel Lava Cake', price: 5.5, desc: 'Warm sponge with a molten caramel centre.' },
    { id: 'molten', name: 'Chocolate Fondant', price: 5.5, desc: 'Dark chocolate with a soft, runny middle.' },
    { id: 'cake', name: 'Triple Chocolate Slice', price: 4.9, desc: 'Layered chocolate cake with ganache.' },
  ],
};
for (const k of Object.keys(MENU)) if (k !== 'Pizzas') MENU[k].forEach((i) => (i.img = `/img/menu/${i.id}.webp`));
const byId = Object.fromEntries(PIZZAS.map((p) => [p.id, p]));

// ------------------------------------------------------------------ loader: waits for the key images, shows at least 2.4 s
const critical = ['/img/pizza/pepperoni.webp', '/img/pizza/base.webp', ...HERO.map((id) => `/img/pizza/${id}.webp`)];
const bar = $('.loader__bar span');
let loaded = 0;
const loads = [...new Set(critical)].map((src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = () => { loaded++; bar.style.transform = `scaleX(${loaded / critical.length})`; res(); }; i.src = src; }));
Promise.all([...loads, document.fonts.ready, new Promise((r) => setTimeout(r, reduce ? 300 : 2400))]).then(() => {
  document.body.classList.remove('is-loading'); document.body.classList.add('is-ready');
  setTimeout(() => $('.loader').remove(), 1100);
});

// ------------------------------------------------------------------ trolley
const cart = { lines: JSON.parse(localStorage.getItem('rosso-cart') || '[]') };
const cartBtn = $('.cart-btn'), cartEl = $('#cart');
const FREE = 20, DELIVERY = 2.49;
function saveCart() { localStorage.setItem('rosso-cart', JSON.stringify(cart.lines)); renderCart(); }
function addLine(line) {
  const same = cart.lines.find((l) => l.key === line.key);
  same ? same.qty++ : cart.lines.push({ ...line, qty: 1 });
  saveCart(); bump(); toast(`${line.name} added to your trolley`);
}
function renderCart() {
  const n = cart.lines.reduce((a, l) => a + l.qty, 0), sub = cart.lines.reduce((a, l) => a + l.qty * l.price, 0);
  const del = sub >= FREE || !sub ? 0 : DELIVERY;
  $('.cart-btn__n').textContent = n; cartBtn.classList.toggle('has', n > 0);
  $('.cart-btn__total').textContent = gbp(sub);
  cartBtn.setAttribute('aria-label', `Open trolley, ${n} item${n === 1 ? '' : 's'}, ${gbp(sub)}`);
  $('.cart__list').innerHTML = cart.lines.map((l, i) => `
    <li class="line" data-i="${i}">
      <img src="${l.img}" alt="" width="64" height="64" class="${l.round ? 'is-round' : ''}">
      <div class="line__txt"><strong>${l.name}</strong>${l.detail ? `<span>${l.detail}</span>` : ''}<em>${gbp(l.price * l.qty)}</em></div>
      <div class="qty">
        <button type="button" data-q="-1" aria-label="One less ${l.name}"><svg aria-hidden="true"><use href="#minus"/></svg></button>
        <span aria-label="Quantity">${l.qty}</span>
        <button type="button" data-q="1" aria-label="One more ${l.name}"><svg aria-hidden="true"><use href="#plus"/></svg></button>
      </div>
    </li>`).join('');
  cartEl.classList.toggle('is-empty', !n);
  $('[data-sub]').textContent = gbp(sub); $('[data-del]').textContent = del ? gbp(del) : 'Free'; $('[data-total]').textContent = gbp(sub + del);
  const left = FREE - sub;
  $('.cart__free').innerHTML = sub && left > 0 ? `<span>Add ${gbp(left)} more for free delivery</span><i style="--p:${sub / FREE}"></i>` : sub ? '<span>Free delivery unlocked</span><i style="--p:1"></i>' : '';
}
$('.cart__list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const li = b.closest('.line'), l = cart.lines[+li.dataset.i]; l.qty += +b.dataset.q;
  if (l.qty <= 0) {
    li.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(40px)' }], { duration: 220, easing: 'ease-in' }).onfinish = () => { cart.lines.splice(+li.dataset.i, 1); saveCart(); };
  } else saveCart();
});
function openCart(open) {
  cartEl.classList.toggle('is-open', open); cartEl.setAttribute('aria-hidden', String(!open));
  cartBtn.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('no-scroll', open);
  if (open) { $('.cart__done').hidden = true; $('.cart__panel').classList.remove('is-done'); setTimeout(() => $('.cart__head button').focus(), 50); } else cartBtn.focus();
}
cartBtn.addEventListener('click', () => openCart(true));
cartEl.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) openCart(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && cartEl.classList.contains('is-open')) openCart(false); });
$('[data-checkout]').addEventListener('click', () => {
  if (!cart.lines.length) return;
  cart.lines = []; saveCart(); $('.cart__panel').classList.add('is-done'); $('.cart__done').hidden = false;
});
function bump() { cartBtn.classList.remove('bump'); void cartBtn.offsetWidth; cartBtn.classList.add('bump'); }
let toastT;
function toast(msg) { const t = $('.toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }

// an image flies along an arc from where it was added into the trolley
function fly(fromEl, src, round = true) {
  if (reduce) return Promise.resolve();
  const a = fromEl.getBoundingClientRect(), b = cartBtn.getBoundingClientRect();
  const size = Math.min(a.width, a.height, 260), img = new Image(); img.src = src; img.className = 'flyer' + (round ? ' is-round' : '');
  Object.assign(img.style, { width: size + 'px', height: size + 'px', left: a.left + a.width / 2 - size / 2 + 'px', top: a.top + a.height / 2 - size / 2 + 'px' });
  document.body.append(img);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), k = 28 / size;
  return img.animate([
    { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 160}px) scale(${0.55}) rotate(160deg)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(320deg)`, opacity: 0.6 },
  ], { duration: 850, easing: 'cubic-bezier(.45,0,.2,1)' }).finished.then(() => img.remove());
}

// a price that rolls to its new value
function rollPrice(el, to) {
  const from = +(el.dataset.v || 0); el.dataset.v = to;
  if (reduce) { el.textContent = gbp(to); return; }
  const t0 = performance.now(), d = 420;
  const step = (t) => { const u = Math.min(1, (t - t0) / d), e = 1 - (1 - u) ** 3; el.textContent = gbp(from + (to - from) * e); if (u < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  el.classList.remove('tick'); void el.offsetWidth; el.classList.add(to >= from ? 'tick' : 'tick-down');
  setTimeout(() => el.classList.remove('tick', 'tick-down'), 450);
}

// ------------------------------------------------------------------ hero: four specials, the big pizza spins in
let heroI = 0;
const heroImg = $('.hero__pizza'), picks = $('.hero__picks');
picks.innerHTML = HERO.map((id, i) => `<button type="button" role="tab" aria-selected="${!i}" aria-label="${byId[id].name}" data-i="${i}"><img src="/img/pizza/${id}.webp" alt="" width="72" height="72"></button>`).join('');
function setHero(i) {
  if (i === heroI) return;
  const dir = i > heroI ? 1 : -1; heroI = i; const p = byId[HERO[i]];
  $$('button', picks).forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
  const swap = () => {
    heroImg.src = `/img/pizza/${p.id}.webp`; heroImg.alt = `${p.name} pizza seen from above`;
    $('.hero__title').textContent = p.name; $('.hero__desc').textContent = p.desc; $('.hero__price').textContent = gbp(p.price);
  };
  if (reduce) return swap();
  const copy = $$('.hero__title, .hero__desc');
  heroImg.animate([{ transform: 'rotate(0) scale(1)', opacity: 1 }, { transform: `rotate(${dir * 120}deg) scale(.6) translateX(${dir * -30}%)`, opacity: 0 }], { duration: 320, easing: 'ease-in' }).onfinish = () => {
    swap();
    heroImg.animate([{ transform: `rotate(${dir * -160}deg) scale(.7)`, opacity: 0 }, { transform: 'rotate(0) scale(1)', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,.9,.25,1.08)' });
  };
  copy.forEach((el, k) => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: k * 50, easing: 'ease-in-out' }));
}
picks.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setHero(+b.dataset.i); });
picks.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const i = (heroI + (e.key === 'ArrowRight' ? 1 : 3)) % 4; setHero(i); picks.children[i].focus(); } });
$('[data-add-special]').addEventListener('click', (e) => { const p = byId[HERO[heroI]]; fly(heroImg, heroImg.src).then(() => addLine(pizzaLine(p))); e.currentTarget.blur(); });
$('[data-customise]').addEventListener('click', () => loadIntoBuilder(byId[HERO[heroI]]));
const pizzaLine = (p) => ({ key: 'p-' + p.id, name: p.name, price: p.price, img: `/img/pizza/${p.id}.webp`, round: true, detail: 'Medium, classic crust' });

// ------------------------------------------------------------------ wheel: the house pizzas on a turning disc
const disc = $('.wheel__disc'), N = PIZZAS.length;
let wheelI = 0, turns = 0;
disc.innerHTML = PIZZAS.map((p, i) => `<img src="/img/pizza/${p.id}.webp" alt="" width="300" height="300" style="--a:${(i / N) * 360}deg" loading="lazy">`).join('');
function setWheel(step) {
  wheelI = (wheelI + step + N) % N; turns += step;
  disc.style.setProperty('--turn', `${-turns * (360 / N)}deg`);
  $$('img', disc).forEach((im, i) => im.classList.toggle('on', i === wheelI));
  const p = PIZZAS[wheelI];
  $('.wheel__name').textContent = p.name; $('.wheel__desc').textContent = p.desc;
  $('.wheel__add').innerHTML = `<svg aria-hidden="true"><use href="#trolley"/></svg> Add for ${gbp(p.price)}`;
  if (step && !reduce) $$('.wheel__name, .wheel__desc').forEach((el) => el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }));
}
setWheel(0);
$$('[data-spin]').forEach((b) => b.addEventListener('click', () => setWheel(+b.dataset.spin)));
$('.wheel__add').addEventListener('click', () => { const p = PIZZAS[wheelI]; fly($('.wheel__disc img.on'), `/img/pizza/${p.id}.webp`).then(() => addLine(pizzaLine(p))); });

// ------------------------------------------------------------------ builder: every topping lands on, or flies off, the pizza
const sprites = makeSprites();
const SIZES = { s: { base: 8.9, mul: 0.8, label: 'Small' }, m: { base: 10.9, mul: 1, label: 'Medium' }, l: { base: 12.9, mul: 1.25, label: 'Large' } };
const CRUSTS = { thin: { add: 0, label: 'thin crust' }, classic: { add: 0, label: 'classic crust' }, stuffed: { add: 2, label: 'stuffed crust' } };
const state = { size: 'm', crust: 'classic', tops: Object.fromEntries(TOPPINGS.map((t) => [t.id, 0])) };
const pizzaEl = $('.build__pizza'), layer = $('.build__toppings'), priceEl = $('.price__val');
const T = Object.fromEntries(TOPPINGS.map((t) => [t.id, t]));

$('.tops').innerHTML = TOPPINGS.map((t) => `
  <button type="button" class="chip" data-id="${t.id}" aria-pressed="false">
    <img src="${sprites[t.id][0]}" alt="" width="40" height="40"><span class="chip__name">${t.name}</span><span class="chip__price">+${gbp(t.price)}</span><span class="chip__n" aria-hidden="true"></span>
  </button>`).join('');

function price() {
  const s = SIZES[state.size], tops = Object.entries(state.tops).reduce((a, [id, n]) => a + T[id].price * n, 0);
  return Math.round((s.base + CRUSTS[state.crust].add + tops * s.mul) * 100) / 100;
}
function summary() {
  const on = Object.entries(state.tops).filter(([, n]) => n).map(([id, n]) => T[id].name + (n > 1 ? ' ×2' : ''));
  return `${SIZES[state.size].label}, ${CRUSTS[state.crust].label}` + (on.length ? `: ${on.join(', ')}` : ', cheese only');
}
function refresh() {
  rollPrice(priceEl, price());
  $('.build__summary').textContent = summary();
  $$('.chip').forEach((b) => {
    const n = state.tops[b.dataset.id];
    b.setAttribute('aria-pressed', String(n > 0)); b.dataset.n = n; b.querySelector('.chip__n').textContent = n > 1 ? '×2' : n ? '✓' : '';
    b.setAttribute('aria-label', `${T[b.dataset.id].name}, ${n ? (n > 1 ? 'double' : 'added') : 'not added'}, ${gbp(T[b.dataset.id].price)}`);
  });
}

// pieces of one topping layer: drop in from above with a bounce, staggered from the centre out
function addPieces(id, lay) {
  const t = T[id], pts = scatter(id, t.n, lay);
  pts.sort((a, b) => Math.hypot(a.x - 0.5, a.y - 0.5) - Math.hypot(b.x - 0.5, b.y - 0.5));
  pts.forEach((p, i) => {
    const img = new Image(); img.src = sprites[id][p.v]; img.alt = ''; img.className = 'piece'; img.dataset.id = id; img.dataset.l = lay;
    const sc = t.scale * (lay ? 0.92 : 1);
    Object.assign(img.style, { left: p.x * 100 + '%', top: p.y * 100 + '%', width: sc * 100 + '%' });
    img.style.setProperty('--r', p.rot + 'deg');
    layer.append(img);
    if (reduce) return;
    img.animate([
      { transform: `translate(-50%,-50%) translateY(-90%) rotate(${p.rot - 50}deg) scale(1.9)`, opacity: 0, filter: 'blur(2px)' },
      { transform: `translate(-50%,-50%) rotate(${p.rot}deg) scale(.9)`, opacity: 1, filter: 'blur(0)', offset: 0.7 },
      { transform: `translate(-50%,-50%) rotate(${p.rot}deg) scale(1)`, opacity: 1, filter: 'blur(0)' },
    ], { duration: 560, delay: i * 38, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
  });
}
// and off again: each piece is flicked outwards, away from the centre, and fades
function removePieces(id, lay) {
  const els = $$(`.piece[data-id="${id}"]` + (lay == null ? '' : `[data-l="${lay}"]`), layer);
  els.forEach((el, i) => {
    el.dataset.gone = '1';
    if (reduce) return el.remove();
    const x = parseFloat(el.style.left) - 50, y = parseFloat(el.style.top) - 50, d = Math.hypot(x, y) || 1, r = el.style.getPropertyValue('--r');
    el.animate([
      { transform: `translate(-50%,-50%) rotate(${r}) scale(1)`, opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${(x / d) * 30}%, ${(y / d) * 30 - 25}%) rotate(${r}) scale(1.25)`, opacity: 1, offset: 0.35 },
      { transform: `translate(-50%,-50%) translate(${(x / d) * 260}%, ${(y / d) * 260 - 60}%) rotate(calc(${r} + ${x > 0 ? 140 : -140}deg)) scale(.6)`, opacity: 0 },
    ], { duration: 520, delay: i * 22, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = () => el.remove();
  });
}
function setTopping(id, n) {
  const was = state.tops[id]; if (was === n) return;
  state.tops[id] = n;
  if (n > was) for (let l = was; l < n; l++) addPieces(id, l);
  else for (let l = was - 1; l >= n; l--) removePieces(id, l);
  refresh();
}
$('.tops').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) setTopping(b.dataset.id, (state.tops[b.dataset.id] + 1) % 3); });
$$('.seg').forEach((seg) => seg.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  $$('button', seg).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  state[seg.dataset.group] = b.dataset.v; pizzaEl.dataset[seg.dataset.group] = b.dataset.v;
  if (!reduce && seg.dataset.group === 'crust') pizzaEl.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(0)' }], { duration: 500, easing: 'ease-in-out' });
  refresh();
}));
function loadIntoBuilder(p) {
  const want = new Set(p.tops);
  TOPPINGS.forEach((t, i) => setTimeout(() => setTopping(t.id, want.has(t.id) ? 1 : 0), want.has(t.id) ? 450 + i * 90 : 0));
  toast(`${p.name} loaded. Change anything you like.`);
}
$('[data-add-build]').addEventListener('click', () => {
  const on = Object.entries(state.tops).filter(([, n]) => n).map(([id, n]) => id + n).join('.');
  const line = { key: `b-${state.size}-${state.crust}-${on}`, name: 'Your own pizza', price: price(), img: '/img/pizza/base.webp', round: true, detail: summary() };
  fly(pizzaEl, '/img/pizza/base.webp').then(() => addLine(line));
});
refresh();

// ------------------------------------------------------------------ menu tabs and cards
const tabs = $('.tabs'), grid = $('.menu__grid');
const cats = Object.keys(MENU);
tabs.innerHTML = cats.map((c, i) => `<button type="button" role="tab" aria-selected="${i === 1}" data-c="${c}">${c}</button>`).join('');
function showCat(c) {
  $$('button', tabs).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.c === c)));
  grid.innerHTML = MENU[c].map((it, i) => `
    <article class="card" style="--i:${i}">
      <div class="card__img ${it.round ? 'is-round' : ''}"><img src="${it.img}" alt="${it.name}" width="400" height="400" loading="lazy"></div>
      <div class="card__body"><h3>${it.name}</h3><p>${it.desc}</p>
        <div class="card__foot"><span class="card__price">${gbp(it.price)}</span>
        <button class="round round--red" type="button" data-add="${c}:${it.id}" aria-label="Add ${it.name} to trolley, ${gbp(it.price)}"><svg aria-hidden="true"><use href="#plus"/></svg></button></div>
      </div>
    </article>`).join('');
}
tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showCat(b.dataset.c); });
grid.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const [c, id] = b.dataset.add.split(':'), it = MENU[c].find((x) => x.id === id), img = b.closest('.card').querySelector('img');
  b.classList.add('done'); setTimeout(() => b.classList.remove('done'), 900);
  fly(img, it.img, !!it.round).then(() => addLine(c === 'Pizzas' ? pizzaLine(it) : { key: 'm-' + id, name: it.name, price: it.price, img: it.img }));
});
showCat('Burgers');
renderCart();

// ------------------------------------------------------------------ reveal on scroll
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.18 });
$$('.wheel, .build, .menu, .visit').forEach((s) => io.observe(s));
