'use strict';
/* ------------------------------------------------------------------
   core.js — maths, colour, and the procedural "paintbrush".
   Every picture in the game is made of the strokes defined here.
   ------------------------------------------------------------------ */
const TAU = Math.PI * 2;
const VW = 1280, VH = 720;                 // logical page size
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

function mulberry(a) {
  a = a >>> 0;
  return function () {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function noise1(x, seed) {
  const i = Math.floor(x), f = x - i, s = (seed || 0) * 57.31;
  return lerp(hash(i + s), hash(i + 1 + s), smooth(f));
}
function fbm(x, seed, oct) {
  let a = 0, amp = .5, fr = 1, s = 0;
  for (let o = 0; o < (oct || 3); o++) { a += noise1(x * fr, (seed || 0) + o * 13) * amp; s += amp; amp *= .5; fr *= 2.03; }
  return a / s;
}

/* colours are [h, s, l] triples so they are easy to nudge like pigment */
const hsl = (c, a) => `hsla(${c[0].toFixed(1)},${c[1].toFixed(1)}%,${c[2].toFixed(1)}%,${a === undefined ? 1 : a})`;
const shade = (c, dl, ds, dh) => [c[0] + (dh || 0), clamp(c[1] + (ds || 0), 0, 100), clamp(c[2] + dl, 0, 100)];
const mixc = (a, b, t) => [a[0] + (((b[0] - a[0] + 540) % 360) - 180) * t, lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function makeCanvas(w, h, scale) {
  scale = scale || 1;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
  const g = c.getContext('2d'); g.scale(scale, scale);
  c.lw = w; c.lh = h; c.rs = scale;
  return c;
}

/* ------------------------------------------------------------------
   Painter: a seeded brush. Shapes are laid down like gouache — a flat
   body, a couple of wobbly translucent glazes, directional dabs inside,
   and a slightly darker edge where the pigment pools.
   ------------------------------------------------------------------ */
class Painter {
  constructor(g, seed) { this.g = g; this.r = mulberry(seed || 1); }
  rr(a, b) { return a + (b - a) * this.r(); }
  ri(a, b) { return Math.floor(this.rr(a, b + 1)); }
  pick(a) { return a[Math.floor(this.r() * a.length)]; }
  jit(c, dh, ds, dl) {
    dh = dh === undefined ? 3 : dh; ds = ds === undefined ? 4 : ds; dl = dl === undefined ? 4 : dl;
    return [c[0] + this.rr(-dh, dh), clamp(c[1] + this.rr(-ds, ds), 0, 100), clamp(c[2] + this.rr(-dl, dl), 0, 100)];
  }
  trace(pts, sm, j) {
    const g = this.g, n = pts.length;
    const q = j ? pts.map(p => [p[0] + this.rr(-j, j), p[1] + this.rr(-j, j)]) : pts;
    g.beginPath();
    if (sm) {
      g.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2);
      for (let i = 0; i < n; i++) {
        const a = q[i], b = q[(i + 1) % n];
        g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      }
    } else {
      g.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < n; i++) g.lineTo(q[i][0], q[i][1]);
    }
    g.closePath();
  }
  shape(pts, c, o) {
    o = o || {};
    const g = this.g, a = o.a === undefined ? 1 : o.a, j = o.j === undefined ? 1.5 : o.j, sm = !!o.smooth;
    const layers = o.layers === undefined ? 2 : o.layers;
    g.save();
    this.trace(pts, sm, 0); g.fillStyle = hsl(c, a); g.fill();
    for (let i = 0; i < layers; i++) {
      this.trace(pts, sm, j);
      g.fillStyle = hsl(this.jit(c, 3, 4, o.dl === undefined ? 4 : o.dl), .25 * a); g.fill();
    }
    if (o.grad || o.dabs || o.mist) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
      g.save(); this.trace(pts, sm, 0); g.clip();
      if (o.grad) {
        const gr = g.createLinearGradient(0, y0, 0, y1), ga = o.grad[2] === undefined ? .6 : o.grad[2];
        gr.addColorStop(0, hsl(o.grad[0], ga)); gr.addColorStop(1, hsl(o.grad[1], ga));
        g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      if (o.dabs) {
        const s = o.dabSize || 16, da = o.dabA || .14, dir = o.dir || 0;
        for (let i = 0; i < o.dabs; i++) {
          const cc = this.jit(c, o.dh === undefined ? 5 : o.dh, 8, o.dabL === undefined ? 9 : o.dabL);
          this.dab(this.rr(x0, x1), this.rr(y0, y1), s * this.rr(.5, 1.6), s * this.rr(.18, .45), dir + this.rr(-.35, .35), cc, da * this.rr(.5, 1.3));
        }
      }
      if (o.mist) {
        const gr = g.createLinearGradient(0, y0 + (y1 - y0) * (o.mist[2] === undefined ? .25 : o.mist[2]), 0, y1);
        gr.addColorStop(0, hsl(o.mist[0], 0)); gr.addColorStop(1, hsl(o.mist[0], o.mist[1]));
        g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      g.restore();
    }
    if (o.edge !== 0) {
      this.trace(pts, sm, j * .6);
      g.strokeStyle = hsl(shade(c, -(o.edgeL || 16), 6), o.edge === undefined ? .22 : o.edge);
      g.lineWidth = o.edgeW || 1.2; g.lineJoin = 'round'; g.stroke();
    }
    g.restore();
  }
  dab(x, y, rx, ry, rot, c, a) {
    const g = this.g; g.fillStyle = hsl(c, a);
    g.beginPath(); g.ellipse(x, y, Math.max(.3, rx), Math.max(.3, ry), rot, 0, TAU); g.fill();
  }
  rect(x, y, w, h, c, o) { this.shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o); }
  /* a brush line: two passes, wobbling slightly off the ruler */
  line(x1, y1, x2, y2, w, c, a, wob) {
    const g = this.g, len = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.ceil(len / 26));
    const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    a = a === undefined ? 1 : a; wob = wob === undefined ? 1 : wob;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const t = i / n, off = (i === 0 || i === n) ? 0 : this.rr(-wob, wob);
        const x = lerp(x1, x2, t) + nx * off, y = lerp(y1, y2, t) + ny * off;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.strokeStyle = hsl(pass ? shade(c, this.rr(-5, 9)) : c, pass ? a * .45 : a);
      g.lineWidth = pass ? w * .5 : w; g.stroke();
    }
    g.restore();
  }
  /* a curve through a few points (for branches, ropes, rails) */
  curve(pts, w, c, a) {
    const g = this.g; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = hsl(c, a === undefined ? 1 : a); g.lineWidth = w;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const a2 = pts[i], b = pts[i + 1];
      g.quadraticCurveTo(a2[0], a2[1], (a2[0] + b[0]) / 2, (a2[1] + b[1]) / 2);
    }
    const l = pts[pts.length - 1]; g.lineTo(l[0], l[1]); g.stroke(); g.restore();
  }
  /* a silhouette that follows fn(x) along the top and drops to `bottom` */
  ridge(fn, x0, x1, bottom, c, o) {
    o = o || {}; const step = o.step || 12, pts = [];
    for (let x = x0; x < x1; x += step) pts.push([x, fn(x)]);
    pts.push([x1, fn(x1)], [x1, bottom], [x0, bottom]);
    this.shape(pts, c, Object.assign({ j: 1 }, o));
  }
  /* big soft gradient with mottled blooms, for skies and paper washes */
  wash(x, y, w, h, stops, o) {
    o = o || {}; const g = this.g;
    const gr = g.createLinearGradient(0, y, 0, y + h);
    for (const s of stops) gr.addColorStop(s[0], hsl(s[1]));
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    const at = t => {
      for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
        return mixc(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
      }
      return stops[stops.length - 1][1];
    };
    const n = o.n === undefined ? 60 : o.n;
    for (let i = 0; i < n; i++) {
      const t = this.r(), cx = x + this.rr(0, w), cy = y + t * h, rad = this.rr(60, 220) * (o.size || 1);
      const c = this.jit(at(t), 6, 6, 5), rg = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      rg.addColorStop(0, hsl(c, this.rr(.05, .13))); rg.addColorStop(1, hsl(c, 0));
      g.fillStyle = rg; g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    const st = o.streaks === undefined ? 40 : o.streaks;        // long horizontal bristle marks
    for (let i = 0; i < st; i++) {
      const t = this.r();
      this.dab(x + this.rr(0, w), y + t * h, this.rr(80, 260), this.rr(2, 7), this.rr(-.04, .04), this.jit(at(t), 5, 5, 6), this.rr(.04, .1));
    }
  }
  /* leafy mass: dark underpainting, body colour, then light on top-left */
  foliage(cx, cy, rx, ry, c, o) {
    o = o || {};
    const n = o.n || Math.max(10, Math.round(rx * ry / 46)), s = o.s || Math.max(3.5, Math.min(rx, ry) * .3);
    const passes = [[.4, shade(c, -(o.dark || 13), 4, o.dhDark || 0), .7, .18], [.55, c, .72, 0], [.34, shade(c, o.light || 11, 2, o.dhLight || 0), .7, -.24]];
    for (const ps of passes) {
      const m = Math.round(n * ps[0]);
      for (let i = 0; i < m; i++) {
        const a = this.rr(0, TAU), rad = Math.sqrt(this.r());
        const x = cx + Math.cos(a) * rx * rad + ps[3] * rx * .6, y = cy + Math.sin(a) * ry * rad + ps[3] * ry;
        this.dab(x, y, s * this.rr(.6, 1.5), s * this.rr(.4, .9), this.rr(0, Math.PI), this.jit(ps[1], o.dh === undefined ? 5 : o.dh, 6, 5), ps[2] * (o.a || 1));
      }
    }
  }
  glow(x, y, r, c, a) {
    const g = this.g, rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, hsl(c, a === undefined ? .5 : a)); rg.addColorStop(1, hsl(c, 0));
    g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  speckle(x, y, w, h, c, n, s, a) {
    for (let i = 0; i < n; i++) this.dab(x + this.rr(0, w), y + this.rr(0, h), s * this.rr(.5, 1.4), s * this.rr(.4, 1.1), this.rr(0, 3), this.jit(c, 6, 8, 8), (a || .8) * this.rr(.6, 1));
  }
  cloud(x, y, w, c, a) {
    const n = Math.round(w / 5);
    for (let i = 0; i < n; i++) {
      const u = this.rr(-1, 1), v = this.rr(-1, 1) * (1 - u * u);
      this.dab(x + u * w * .5, y + v * w * .09 - (1 - u * u) * w * .05, this.rr(18, 60), this.rr(5, 15), this.rr(-.08, .08), this.jit(c, 4, 6, 3), (a || .2) * this.rr(.5, 1.2));
    }
  }
}

/* ------------------------------------------------------------------
   Paper: a tiling cold-press texture multiplied over every frame, and
   a ragged cream border so each scene sits on a page.
   ------------------------------------------------------------------ */
function makePaper() {
  const s = 512, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), id = g.createImageData(s, s), d = id.data;
  const lat = (n, seed) => { const a = new Float32Array(n * n), r = mulberry(seed); for (let i = 0; i < a.length; i++) a[i] = r(); return a; };
  const L1 = lat(8, 1), L2 = lat(32, 2), L3 = lat(128, 3), r = mulberry(9);
  const samp = (L, n, u, v) => {
    const x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
    const a = L[(yi % n) * n + xi % n], b = L[(yi % n) * n + (xi + 1) % n], e = L[((yi + 1) % n) * n + xi % n], f = L[((yi + 1) % n) * n + (xi + 1) % n];
    return lerp(lerp(a, b, fx), lerp(e, f, fx), fy);
  };
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const u = x / s, v = y / s;
    const n = samp(L1, 8, u, v) * .3 + samp(L2, 32, u, v) * .25 + samp(L3, 128, u, v) * .25 + r() * .2;
    const val = 231 + n * 24, i = (y * s + x) * 4;
    d[i] = val; d[i + 1] = val - 1.5; d[i + 2] = val - 7; d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  g.lineWidth = .6;
  for (let i = 0; i < 90; i++) {                       // paper fibres
    const x = r() * s, y = r() * s, a = r() * TAU, l = 6 + r() * 22;
    g.strokeStyle = `rgba(120,95,60,${.04 + r() * .06})`;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + (r() - .5) * 6, y + Math.sin(a) * l * .5 + (r() - .5) * 6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return c;
}

function makeFrame(rs) {
  const c = makeCanvas(VW, VH, rs), g = c.getContext('2d'), p = new Painter(g, 77), cream = [42, 46, 91];
  const vg = g.createRadialGradient(VW / 2, VH / 2, VH * .45, VW / 2, VH / 2, VH * 1.02);
  vg.addColorStop(0, 'rgba(70,45,20,0)'); vg.addColorStop(1, 'rgba(70,45,20,.2)');
  g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
  const m = 15;
  g.fillStyle = hsl(cream);
  g.fillRect(0, 0, VW, m); g.fillRect(0, VH - m, VW, m); g.fillRect(0, 0, m, VH); g.fillRect(VW - m, 0, m, VH);
  const edge = (x, y, horiz) => p.dab(x + p.rr(-3, 3), y + p.rr(-3, 3), horiz ? p.rr(8, 30) : p.rr(3, 8), horiz ? p.rr(3, 8) : p.rr(8, 30), p.rr(-.1, .1), p.jit(cream, 1, 2, 1.5), p.rr(.55, 1));
  for (let x = 0; x < VW; x += 7) { edge(x, m, true); edge(x, VH - m, true); }
  for (let y = 0; y < VH; y += 7) { edge(m, y, false); edge(VW - m, y, false); }
  return c;
}

/* wrap text to a width; returns lines */
function wrapText(g, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
const SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';
