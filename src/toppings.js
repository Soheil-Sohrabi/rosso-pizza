// Topping sprites, drawn once in code (several variants each) so single pieces can be dropped onto and lifted off
// the photographed cheese pizza. Each draw works in a 160x160 box centred on 80,80 and casts its own soft shadow.
const SIZE = 160;

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function speckle(g, r, n, color, size, rand, cx = 80, cy = 80) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * r;
    g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, size * (0.4 + rand()), 0, 7); g.fill();
  }
}
function wobblyCircle(g, cx, cy, r, rand, amp = 0.05) {
  g.beginPath();
  const k = 2 + Math.floor(rand() * 3), ph = rand() * 6;
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2, rr = r * (1 + amp * Math.sin(a * k + ph) + amp * 0.5 * Math.sin(a * 5 + ph * 2));
    i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  g.closePath();
}
const shadow = (g, b = 6, y = 3, a = 0.35) => { g.shadowColor = `rgba(60,20,0,${a})`; g.shadowBlur = b; g.shadowOffsetY = y; };
const noShadow = (g) => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; };

const DRAW = {
  pepperoni(g, rand) {
    const r = 56;
    shadow(g, 8, 4); wobblyCircle(g, 80, 80, r, rand, 0.03);
    const gr = g.createRadialGradient(72, 70, 6, 80, 80, r);
    gr.addColorStop(0, '#c8402b'); gr.addColorStop(0.7, '#a92a1b'); gr.addColorStop(1, '#6e150c');
    g.fillStyle = gr; g.fill(); noShadow(g);
    g.save(); wobblyCircle(g, 80, 80, r, rand, 0.03); g.clip();
    speckle(g, r * 0.9, 26, 'rgba(244,190,170,.55)', 3.2, rand);        // fat
    speckle(g, r * 0.9, 18, 'rgba(90,12,6,.45)', 2.6, rand);            // spice
    g.lineWidth = 7; g.strokeStyle = 'rgba(60,8,2,.55)'; wobblyCircle(g, 80, 80, r - 2, rand, 0.03); g.stroke();   // crisp cupped rim
    const hl = g.createRadialGradient(64, 58, 2, 64, 58, 30); hl.addColorStop(0, 'rgba(255,230,210,.45)'); hl.addColorStop(1, 'rgba(255,230,210,0)');
    g.fillStyle = hl; g.fillRect(0, 0, SIZE, SIZE); g.restore();
  },
  olive(g, rand) {
    shadow(g, 6, 3);
    g.beginPath(); g.ellipse(80, 80, 34, 30 + rand() * 4, rand() * 3, 0, 7); g.ellipse(80, 80, 15, 13, 0, 0, 7, true);
    const gr = g.createRadialGradient(70, 68, 4, 80, 80, 36); gr.addColorStop(0, '#4a4a44'); gr.addColorStop(0.6, '#1d1d1b'); gr.addColorStop(1, '#0b0b0a');
    g.fillStyle = gr; g.fill('evenodd'); noShadow(g);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(80, 80, 27, 3.6, 4.6); g.stroke();
  },
  mushroom(g, rand) {
    g.save(); g.translate(80, 84); g.scale(1.05, 1);
    shadow(g, 6, 3, 0.3);
    g.beginPath();                                  // cap and stem silhouette of a sliced button mushroom
    g.moveTo(-50, 4); g.bezierCurveTo(-52, -46, 52, -46, 50, 4); g.bezierCurveTo(38, 10, 24, 6, 18, 8);
    g.lineTo(20, 40); g.quadraticCurveTo(0, 48, -20, 40); g.lineTo(-18, 8); g.bezierCurveTo(-24, 6, -38, 10, -50, 4); g.closePath();
    const gr = g.createLinearGradient(0, -40, 0, 44); gr.addColorStop(0, '#d9c3a1'); gr.addColorStop(1, '#ead8bb');
    g.fillStyle = gr; g.fill(); noShadow(g);
    g.lineWidth = 6; g.strokeStyle = '#8a6440'; g.stroke();                         // browned skin
    g.strokeStyle = 'rgba(140,105,70,.35)'; g.lineWidth = 1.4;                       // gills
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 9, -24 + Math.abs(i) * 3); g.quadraticCurveTo(i * 7, -6, i * 4, 2); g.stroke(); }
    const hl = g.createRadialGradient(-14, -22, 2, -14, -22, 26); hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = hl; g.fillRect(-60, -60, 120, 120); g.restore();
  },
  pepper(g, rand) {
    g.save(); g.translate(80, 80); g.rotate(rand() * 6);
    shadow(g, 6, 3, 0.3);
    g.beginPath(); g.arc(0, 18, 50, 3.6, 5.8); g.arc(0, 18, 36, 5.8, 3.6, true); g.closePath();
    const gr = g.createLinearGradient(0, -34, 0, -14); gr.addColorStop(0, '#2f7a24'); gr.addColorStop(1, '#4ea33a');
    g.fillStyle = gr; g.fill(); noShadow(g);
    g.strokeStyle = 'rgba(220,255,200,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 18, 45, 3.9, 5.4); g.stroke();
    g.strokeStyle = '#d8f0c4'; g.lineWidth = 2; g.beginPath(); g.arc(0, 18, 37, 3.7, 5.7); g.stroke();
    g.restore();
  },
  onion(g, rand) {
    g.save(); g.translate(80, 80); g.rotate(rand() * 6);
    shadow(g, 5, 2, 0.25);
    for (const [r, w] of [[48, 8], [34, 6]]) {
      g.beginPath(); g.arc(0, 0, r, 0.4, 0.4 + 3.6 + rand()); g.lineWidth = w; g.lineCap = 'round';
      g.strokeStyle = '#8b2f6b'; g.stroke(); noShadow(g);
      g.lineWidth = w * 0.4; g.strokeStyle = 'rgba(245,215,235,.85)'; g.stroke();
    }
    g.restore();
  },
  jalapeno(g, rand) {
    shadow(g, 6, 3, 0.3);
    wobblyCircle(g, 80, 80, 34, rand, 0.06); g.fillStyle = '#3f8f2a'; g.fill(); noShadow(g);
    wobblyCircle(g, 80, 80, 27, rand, 0.06); g.fillStyle = '#cfe5a8'; g.fill();
    g.fillStyle = '#f3f0d6';
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rand(); g.beginPath(); g.ellipse(80 + Math.cos(a) * 13, 80 + Math.sin(a) * 13, 4, 2.6, a, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; g.beginPath(); g.arc(80, 80, 31, 3.7, 4.7); g.stroke();
  },
  chicken(g, rand) {
    shadow(g, 7, 3, 0.3);
    g.beginPath();
    for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.28, r = 36 + (rand() - 0.5) * 14; i ? g.lineTo(80 + Math.cos(a) * r * 1.1, 80 + Math.sin(a) * r * 0.85) : g.moveTo(80 + r * 1.1, 80); }
    g.closePath(); g.lineJoin = 'round';
    const gr = g.createRadialGradient(72, 70, 4, 80, 80, 44); gr.addColorStop(0, '#f2dfbf'); gr.addColorStop(1, '#c99a62');
    g.fillStyle = gr; g.fill(); noShadow(g);
    g.save(); g.clip(); g.strokeStyle = 'rgba(80,45,15,.55)'; g.lineWidth = 5;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(40 + i * 18, 40); g.lineTo(70 + i * 18, 120); g.stroke(); }
    g.restore();
  },
  corn(g, rand) {
    for (let i = 0; i < 4; i++) {
      const x = 80 + (rand() - 0.5) * 46, y = 80 + (rand() - 0.5) * 46;
      shadow(g, 4, 2, 0.3); g.beginPath(); g.roundRect(x - 11, y - 9, 22, 18, 7);
      const gr = g.createRadialGradient(x - 4, y - 4, 1, x, y, 13); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(1, '#e8b923');
      g.fillStyle = gr; g.fill(); noShadow(g);
    }
  },
  basil(g, rand) {
    g.save(); g.translate(80, 80); g.rotate(rand() * 6);
    shadow(g, 5, 2, 0.25);
    g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(36, -30, 30, 30, 0, 50); g.bezierCurveTo(-30, 30, -36, -30, 0, -52);
    const gr = g.createLinearGradient(-30, 0, 30, 0); gr.addColorStop(0, '#1f6b25'); gr.addColorStop(0.5, '#3d9a3a'); gr.addColorStop(1, '#25722a');
    g.fillStyle = gr; g.fill(); noShadow(g);
    g.strokeStyle = 'rgba(190,240,170,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -46); g.lineTo(0, 46); g.stroke();
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, i * 15); g.quadraticCurveTo(12, i * 15 - 6, 20, i * 15 - 14); g.moveTo(0, i * 15); g.quadraticCurveTo(-12, i * 15 - 6, -20, i * 15 - 14); g.stroke(); }
    g.restore();
  },
  tomato(g, rand) {
    shadow(g, 7, 3, 0.3);
    g.beginPath(); g.ellipse(80, 80, 38, 34, rand() * 3, 0, 7);
    const gr = g.createRadialGradient(74, 72, 4, 80, 80, 40); gr.addColorStop(0, '#ff6b4a'); gr.addColorStop(1, '#c4201a');
    g.fillStyle = gr; g.fill(); noShadow(g);
    g.fillStyle = 'rgba(255,160,120,.55)';
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28 + 0.4; g.beginPath(); g.ellipse(80 + Math.cos(a) * 16, 80 + Math.sin(a) * 15, 12, 8, a, 0, 7); g.fill(); }
    g.fillStyle = '#f7e6a6';
    for (let i = 0; i < 9; i++) { const a = rand() * 6.28; g.beginPath(); g.ellipse(80 + Math.cos(a) * 15, 80 + Math.sin(a) * 14, 2.4, 1.6, a, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.beginPath(); g.arc(80, 80, 32, 3.7, 4.6); g.stroke();
  },
  ham(g, rand) {
    g.save(); g.translate(80, 80); g.rotate(rand() * 6);
    shadow(g, 6, 3, 0.25);
    g.beginPath(); g.moveTo(-44, -26); g.lineTo(40, -32); g.lineTo(46, 22); g.lineTo(-38, 30); g.closePath(); g.lineJoin = 'round';
    const gr = g.createLinearGradient(-40, -30, 40, 30); gr.addColorStop(0, '#f1a7a0'); gr.addColorStop(1, '#d97f78');
    g.fillStyle = gr; g.fill(); noShadow(g);
    g.strokeStyle = 'rgba(255,235,230,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, -12); g.quadraticCurveTo(0, 4, 34, -14); g.stroke();
    g.restore();
  },
};

export const TOPPINGS = [
  { id: 'pepperoni', name: 'Pepperoni', price: 1.4, n: 14, scale: 0.17 },
  { id: 'mushroom', name: 'Mushrooms', price: 1.0, n: 12, scale: 0.15 },
  { id: 'olive', name: 'Black olives', price: 0.9, n: 14, scale: 0.09 },
  { id: 'pepper', name: 'Green peppers', price: 0.9, n: 12, scale: 0.15 },
  { id: 'onion', name: 'Red onion', price: 0.8, n: 10, scale: 0.15 },
  { id: 'jalapeno', name: 'Jalapeños', price: 0.9, n: 12, scale: 0.09 },
  { id: 'chicken', name: 'Roast chicken', price: 1.8, n: 10, scale: 0.13 },
  { id: 'ham', name: 'Ham', price: 1.5, n: 10, scale: 0.14 },
  { id: 'corn', name: 'Sweetcorn', price: 0.7, n: 12, scale: 0.12 },
  { id: 'tomato', name: 'Cherry tomato', price: 0.9, n: 10, scale: 0.1 },
  { id: 'basil', name: 'Fresh basil', price: 0.6, n: 8, scale: 0.12 },
];

// a few variants of each sprite as data URLs (cheap to clone into many <img>s)
export function makeSprites(variants = 4) {
  const out = {};
  for (const t of TOPPINGS) {
    out[t.id] = [];
    for (let v = 0; v < variants; v++) {
      const c = document.createElement('canvas'); c.width = c.height = SIZE;
      DRAW[t.id](c.getContext('2d'), rng(v * 977 + t.id.length * 131));
      out[t.id].push(c.toDataURL('image/png'));
    }
  }
  return out;
}

// where the pieces sit: a blue-noise-ish scatter inside the sauce area, different per topping and per layer
export function scatter(id, n, layer = 0) {
  const rand = rng([...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) + layer * 7919), pts = [];
  let guard = 0;
  while (pts.length < n && guard++ < 4000) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * 0.36;    // radius as a share of the pizza (crust excluded)
    const p = { x: 0.5 + Math.cos(a) * d, y: 0.5 + Math.sin(a) * d, rot: rand() * 360, v: Math.floor(rand() * 4) };
    if (pts.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 0.11)) pts.push(p);
  }
  return pts;
}
