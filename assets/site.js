{
/* Menü */
const nav = document.getElementById('nav');
const burger = nav.querySelector('.burger');
const closeMenu = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); });
nav.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* Kart ışığı */
document.querySelectorAll('.tile').forEach(el => el.addEventListener('pointermove', e => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  el.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

/* WhatsApp formu */
const form = document.getElementById('cf');
const send = document.getElementById('cf-send');
const WA = 'https://wa.me/905438723926';
const update = () => {
  const ad = form.elements.ad.value.trim();
  const konu = (form.querySelector('input[name=konu]:checked') || {}).value || '';
  const msg = form.elements.msg.value.trim();
  const lines = ['Merhaba, UEK Designer sitesinden yazıyorum.'];
  if (ad) lines.push('Ad: ' + ad);
  if (konu) lines.push('Konu: ' + konu);
  if (msg) lines.push('', msg);
  send.href = WA + '?text=' + encodeURIComponent(lines.join('\n'));
};
form.addEventListener('input', update);
form.addEventListener('change', update);
form.addEventListener('submit', e => { e.preventDefault(); update(); send.click(); });
update();

/* Devre kartı (hero) */
const hero = document.querySelector('.hero');
const cv = document.getElementById('board');
const stage = hero.querySelector('.stage');
const ctx = cv.getContext('2d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const off = document.createElement('canvas');
const lit = document.createElement('canvas');
const tmp = document.createElement('canvas');
const OFFS = [-49, -35, -21, -7, 7, 21, 35, 49];
const mouse = { x: 0, y: 0, on: false };
let W = 0, H = 0, dpr = 1, traces = [], raf = 0, last = 0, visible = true;
const chip = stage.querySelector('.chip'); let lastHit = 0;
const hit = () => { const now = performance.now(); if (now - lastHit < 900) return; lastHit = now; chip.classList.remove('hit'); void chip.offsetWidth; chip.classList.add('hit'); };

const rnd = seed => { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const rot = (d, a) => [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)];
const prep = pts => {
  const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  return { pts, seg, tot };
};
const at = (t, d) => {
  if (d <= 0) return t.pts[0];
  for (let i = 0; i < t.seg.length; i++) {
    if (d <= t.seg[i]) { const a = t.pts[i], b = t.pts[i + 1], f = d / t.seg[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    d -= t.seg[i];
  }
  return t.pts[t.pts.length - 1];
};

function build() {
  const r = hero.getBoundingClientRect(), s = stage.getBoundingClientRect();
  W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
  for (const c of [cv, off, lit, tmp]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  const k = parseFloat(getComputedStyle(hero).getPropertyValue('--k')) || 1;
  const cx = s.left - r.left + s.width / 2, cy = s.top - r.top + s.height / 2;
  hero.style.setProperty('--cx', (cx / W * 100).toFixed(1) + '%');
  hero.style.setProperty('--cy', (cy / H * 100).toFixed(1) + '%');
  const R = rnd(20261129), reach = Math.max(W, H);
  traces = [];
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(n => {
    const t = [-n[1], n[0]];
    OFFS.forEach((o, i) => {
      if (R() < .1) return;
      const f = o < 0 ? -1 : 1;
      let x = cx + (n[0] * 76 + t[0] * o) * k, y = cy + (n[1] * 76 + t[1] * o) * k;
      const pts = [[x, y]];
      const go = (d, L) => { x += d[0] * L; y += d[1] * L; pts.push([x, y]); };
      const diag = [(n[0] + t[0] * f) / Math.SQRT2, (n[1] + t[1] * f) / Math.SQRT2];
      go(n, (12 + (3.5 - Math.abs(i - 3.5)) * 10 + R() * 6) * k);
      go(diag, (Math.abs(o) * 1.15 + 10 + R() * 10) * k);
      go(n, 40 + R() * reach * .3);
      if (R() < .7) { go(diag, 20 + R() * 70); go(n, 40 + R() * reach * .4); }
      traces.push({ ...prep(pts), main: true, via: R() < .8, blue: R() < .22, q: [], v: 60 + R() * 90 });
    });
  });
  const n = Math.round(W * H / 28000);
  for (let j = 0; j < n; j++) {
    let x = R() * W, y = R() * H;
    if (Math.hypot(x - cx, y - cy) < 150 * k) continue;
    let d = [[1, 0], [0, 1], [-1, 0], [0, -1]][R() * 4 | 0];
    const pts = [[x, y]];
    for (let st = 0; st < 3; st++) {
      const L = 18 + R() * 110; x += d[0] * L; y += d[1] * L; pts.push([x, y]);
      d = rot(d, (R() < .5 ? 1 : -1) * Math.PI / 4);
    }
        traces.push({ ...prep(pts), main: false, via: R() < .6, blue: false, dir: 1, q: [], v: 30 + R() * 40 });
  }
  for (const t of traces) {
    const count = t.main ? (R() < .55 ? 2 : 1) : (R() < .2 ? 1 : 0);
    for (let c = 0; c < count; c++) t.q.push(R() * t.tot * 1.4 - t.tot * .3);
  }
  paint();
}

function strokeAll(c, col, w) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const t of traces) {
    c.strokeStyle = col(t); c.lineWidth = w(t);
    c.beginPath(); t.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    if (t.via) { const e = t.pts[t.pts.length - 1]; c.beginPath(); c.arc(e[0], e[1], t.main ? 3.4 : 2.6, 0, 7); c.fillStyle = '#08090b'; c.fill(); c.stroke(); }
  }
}
function paint() {
  const o = off.getContext('2d'), l = lit.getContext('2d');
  for (const c of [o, l]) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); }
  strokeAll(o, t => t.main ? (t.blue ? 'rgba(90,169,255,.32)' : 'rgba(226,182,92,.36)') : 'rgba(226,182,92,.1)', t => t.main ? 1.4 : 1);
  strokeAll(l, t => t.blue ? 'rgba(150,200,255,.95)' : 'rgba(250,224,160,.95)', t => t.main ? 1.8 : 1.3);
}

function draw(dt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.drawImage(off, 0, 0);
  if (mouse.on) {
    const t = tmp.getContext('2d');
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.globalCompositeOperation = 'source-over';
    t.clearRect(0, 0, tmp.width, tmp.height);
    const mx = mouse.x * dpr, my = mouse.y * dpr, g = t.createRadialGradient(mx, my, 0, mx, my, 200 * dpr);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    t.fillStyle = g; t.fillRect(0, 0, tmp.width, tmp.height);
    t.globalCompositeOperation = 'source-in';
    t.drawImage(lit, 0, 0);
    ctx.drawImage(tmp, 0, 0);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const t of traces) {
    const rgb = t.blue ? '120,190,255' : '247,214,140';
    for (let j = 0; j < t.q.length; j++) {
            const was = t.q[j]; t.q[j] += t.v * dt;
      if (t.dir < 0 && was < t.tot && t.q[j] >= t.tot) hit();
      if (t.q[j] > t.tot + 50) t.q[j] = -Math.random() * t.tot * .9 - 20;
            const q = t.q[j], p = x => t.dir > 0 ? x : t.tot - x;
      if (q < 0) continue;
      for (let s = 0; s < 6; s++) {
                const a = at(t, p(q - s * 7)), b = at(t, p(q - (s + 1) * 7));
        ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - s / 6) * .9).toFixed(2) + ')';
        ctx.lineWidth = t.main ? 2.2 : 1.6;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      if (q <= t.tot) {
                const h = at(t, p(q));
        ctx.fillStyle = 'rgba(' + rgb + ',.22)'; ctx.beginPath(); ctx.arc(h[0], h[1], 7, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,246,220,.95)'; ctx.beginPath(); ctx.arc(h[0], h[1], 1.9, 0, 7); ctx.fill();
      }
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

function loop(ts) {
  const dt = last ? Math.min(.05, (ts - last) / 1000) : 0;
  last = ts;
  draw(dt);
  raf = requestAnimationFrame(loop);
}
function start() {
  cancelAnimationFrame(raf); last = 0;
  if (reduce.matches || !visible) draw(0); else raf = requestAnimationFrame(loop);
}

let pending = 0;
const ro = new ResizeObserver(() => { cancelAnimationFrame(pending); pending = requestAnimationFrame(() => { build(); start(); }); });
ro.observe(hero);
const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; start(); });
io.observe(hero);
reduce.addEventListener('change', start);
hero.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  const r = hero.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
  if (reduce.matches) draw(0);
});
hero.addEventListener('pointerleave', () => { mouse.on = false; if (reduce.matches) draw(0); });
}
