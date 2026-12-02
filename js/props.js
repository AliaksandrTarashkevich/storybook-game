'use strict';
/* ------------------------------------------------------------------
   props.js — things the chapters are built from: trees, gates,
   houses, camels, pumpkins. Each is a handful of brush strokes.
   ------------------------------------------------------------------ */
const arch = (x, a, b, h) => (x < a || x > b) ? 0 : h * Math.sin(Math.PI * (x - a) / (b - a));

function strip(p, fn, x0, x1, d0, d1, c, o) {
  const pts = [];
  for (let x = x0; x < x1; x += 14) pts.push([x, fn(x) + d0]);
  pts.push([x1, fn(x1) + d0]);
  for (let x = x1; x > x0; x -= 14) pts.push([x, fn(x) + d1]);
  pts.push([x0, fn(x0) + d1]);
  p.shape(pts, c, Object.assign({ j: .8 }, o || {}));
}
function scatter(p, fn, x0, x1, d0, d1, n, cb) {
  for (let i = 0; i < n; i++) { const x = p.rr(x0, x1); cb(x, fn(x) + p.rr(d0, d1)); }
}
function spansOf(ch) {
  const s = []; let x = -20;
  for (const gp of ch.gaps) { s.push([x, gp.x0]); x = gp.x1; }
  s.push([x, ch.worldW + 20]); return s;
}
/* soften the hard edge where a bank meets water */
function bankRocks(p, x, y, dir) {
  for (let i = 0; i < 9; i++) p.dab(x + dir * p.rr(-6, 26), y + p.rr(0, 120), p.rr(9, 24), p.rr(6, 13), p.rr(-.3, .3), p.jit([90, 9, 50], 8, 4, 9), 1);
  for (let i = 0; i < 6; i++) grassTuft(p, x + dir * p.rr(-4, 20), y + p.rr(0, 60), p.rr(14, 30), [105, 36, 34], 5);
}
function hazePass(l, c, a) {
  const g = l.g; g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = hsl(c, a); g.fillRect(0, 0, l.w, VH); g.restore();
}

/* ---------- plants ---------- */
function tree(p, x, y, h, leaf, o) {
  o = o || {};
  const tc = o.trunk || [22, 28, 26], lean = o.lean === undefined ? p.rr(-.1, .1) : o.lean;
  const tw = h * (o.tw || .055), th = h * .6, tx = x + lean * th, ty = y - th;
  p.curve([[x, y], [x + lean * th * .2 + p.rr(-5, 5), y - th * .5], [tx, ty]], tw, tc);
  p.curve([[x - tw * .22, y], [x + lean * th * .2 - tw * .2, y - th * .5], [tx, ty]], tw * .32, shade(tc, 11), .55);
  const tips = [[tx, ty]];
  for (let i = 0; i < 3; i++) {
    const t0 = p.rr(.4, .85), bx = lerp(x, tx, t0), by = y - th * t0, dir = i % 2 ? 1 : -1;
    const ex = bx + dir * p.rr(.2, .42) * h, ey = by - p.rr(.12, .3) * h;
    p.curve([[bx, by], [lerp(bx, ex, .55), by - h * .02], [ex, ey]], tw * .42, tc); tips.push([ex, ey]);
  }
  const cols = o.cols || [leaf], fo = { light: o.light || 9, dark: o.dark || 12, dhDark: o.dhDark || 0, dh: o.dh, a: o.a };
  const rx = h * (o.rx || .26), ry = h * (o.ry || .17);
  for (const tp of tips) p.foliage(tp[0] + p.rr(-6, 6), tp[1] - h * .06, rx, ry, p.pick(cols), fo);
  p.foliage(tx, ty - h * .16, rx * 1.1, ry * 1.1, p.pick(cols), fo);
}
function pine(p, x, y, h, c) {
  p.line(x, y, x, y - h * .9, h * .035, [20, 25, 22]);
  for (let i = 0; i < 6; i++) { const t = i / 6, w = h * .26 * (1 - t * .78); p.foliage(x, y - h * (.22 + t * .72), w, h * .07, c, { n: 14, s: h * .035, light: 7, dark: 9 }); }
}
function birch(p, x, y, h, leafCols) {
  const lean = p.rr(-.06, .06), tx = x + lean * h;
  p.line(x, y, tx, y - h, h * .03, [40, 20, 90], 1, 1.5);
  for (let i = 0; i < 9; i++) { const t = p.rr(.04, .9); p.dab(lerp(x, tx, t), y - h * t, h * .014, 1.5, p.rr(-.2, .2), [30, 10, 22], .8); }
  for (let i = 0; i < 4; i++) p.foliage(tx + p.rr(-h * .16, h * .16), y - h * p.rr(.62, 1.02), h * .16, h * .1, p.pick(leafCols), { n: 16, s: h * .028, light: 8 });
}
function bamboo(p, x, y, h, c, w) {
  w = w || 5; const lean = p.rr(-.03, .03);
  p.line(x, y, x + lean * h, y - h, w, c, 1, .6);
  for (let yy = y - 30; yy > y - h; yy -= p.rr(34, 46)) p.dab(x + lean * (y - yy), yy, w * .7, 1, 0, shade(c, -14), .7);
  for (let i = 0; i < 7; i++) {
    const t = p.rr(.5, 1), bx = x + lean * h * t, by = y - h * t, dir = p.r() < .5 ? -1 : 1;
    for (let k = 0; k < 4; k++) p.dab(bx + dir * p.rr(6, 34), by + p.rr(-6, 14), p.rr(8, 15), p.rr(1.6, 3), dir * p.rr(.2, .8), p.jit(shade(c, 5), 6, 6, 7), .85);
  }
}
function palm(p, x, y, h, lean, c, tc) {
  const tx = x + lean * h, ty = y - h, mx = x + lean * h * .25;
  p.curve([[x, y], [mx, y - h * .55], [tx, ty]], h * .045, tc || [26, 30, 26]);
  for (let i = 1; i < 10; i++) { const t = i / 10, bx = lerp(lerp(x, mx, t), lerp(mx, tx, t), t), by = lerp(lerp(y, y - h * .55, t), lerp(y - h * .55, ty, t), t); p.dab(bx, by, h * .028, 1.2, lean, shade(tc || [26, 30, 26], -8), .7); }
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (.02 + i / 8 * .96), len = h * p.rr(.3, .42), droop = h * .17;
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * .7 + droop * Math.abs(Math.cos(a));
    const mxx = tx + Math.cos(a) * len * .55, myy = ty + Math.sin(a) * len * .8 - h * .03;
    p.curve([[tx, ty], [mxx, myy], [ex, ey]], 2.2, shade(c, -8));
    for (let k = 1; k <= 9; k++) {
      const t = k / 9, fx = lerp(lerp(tx, mxx, t), lerp(mxx, ex, t), t), fy = lerp(lerp(ty, myy, t), lerp(myy, ey, t), t);
      p.dab(fx, fy + 5, 2.4, h * .04 * (1.1 - t * .5), Math.cos(a) * .5, p.jit(c, 5, 6, 6), .85);
    }
  }
  p.dab(tx, ty + 3, 5, 4, 0, [28, 50, 30], 1);
}
function grassTuft(p, x, y, h, c, n) {
  for (let i = 0; i < (n || 7); i++) { const dx = p.rr(-h * .5, h * .5); p.curve([[x + dx * .3, y], [x + dx * .6, y - h * .6], [x + dx, y - h * p.rr(.6, 1)]], p.rr(1.2, 2.6), p.jit(c, 6, 8, 8), .9); }
}

/* ---------- Kyoto ---------- */
function torii(p, x, y, h, part) {
  const red = [8, 78, 50], W = h * .5, fx = x - W * .5, fy = y - 4, nx = x + W * .5, ny = y + 12, fh = h * .9, nh = h * 1.04;
  if (part === 'back') {
    p.line(fx, fy, fx + 2, fy - fh, h * .065, shade(red, -9, -10)); p.rect(fx - h * .045, fy - 8, h * .09, 10, [230, 10, 22], { edge: 0 }); return;
  }
  p.line(nx, ny, nx - 2, ny - nh, h * .082, red); p.rect(nx - h * .058, ny - 11, h * .116, 13, [230, 10, 20], { edge: 0 });
  p.line(fx - 10, fy - fh * .8, nx + 14, ny - nh * .82, h * .05, shade(red, -5));
  const a = [fx - 24, fy - fh - 4], b = [nx + 28, ny - nh - 8], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4], th = h * .07;
  p.shape([[a[0], a[1] - 6], [m[0], m[1]], [b[0], b[1] - 8], [b[0] - 2, b[1] + th], [m[0], m[1] + th + 2], [a[0] + 2, a[1] + th - 2]], red, { j: 1 });
  p.curve([[a[0] - 2, a[1] - 9], [m[0], m[1] - 3], [b[0] + 3, b[1] - 12]], h * .034, [230, 15, 18]);
}
function pagoda(p, x, y, s, c, roofC) {
  let yy = y;
  for (let i = 0; i < 5; i++) {
    const bw = s * (.42 - i * .05), bh = s * .2, rw = s * (.44 - i * .05);
    p.rect(x - bw / 2, yy - bh, bw, bh, c, { j: 1 }); p.rect(x - bw * .3, yy - bh * .7, bw * .6, bh * .4, shade(c, 14, 10, 20), { edge: 0, a: .5 });
    yy -= bh;
    p.shape([[x - rw, yy - 3], [x - rw * .9, yy + 5], [x + rw * .9, yy + 5], [x + rw, yy - 3], [x + bw * .4, yy - s * .09], [x - bw * .4, yy - s * .09]], roofC, { j: 1 });
    yy -= s * .09;
  }
  p.line(x, yy, x, yy - s * .32, s * .022, roofC);
}
function paperLantern(p, x, y, L, f, c) {
  p.line(x, y - 16, x, y - 9, 1, [20, 20, 20]);
  p.dab(x, y, 8, 10.5, 0, c || [8, 80, 58], 1); p.dab(x - 2, y - 1, 3.5, 6.5, 0, [30, 100, 78], .7);
  p.dab(x, y - 10, 5, 1.6, 0, [20, 20, 16], 1); p.dab(x, y + 10, 4.5, 1.5, 0, [20, 20, 16], 1);
  L.glow(x, y, 72, [28, 100, 68], .4, f);
}
function machiya(p, x, y, w, h, L, f) {
  const wood = [24, 32, 30], plaster = [40, 38, 84];
  p.rect(x, y - h, w, h, plaster, { dabs: 10, dabA: .08 });
  p.rect(x, y - h * .52, w, h * .52, wood, { dabs: 12, dabSize: 18, dir: 1.57 });
  for (let i = x + 8; i < x + w * .55; i += 6) p.line(i, y - h * .47, i, y - h * .12, 1.4, shade(wood, -11), .8, .3);
  p.rect(x + w * .18, y - h * .86, w * .64, h * .2, [40, 75, 76], { edge: .4 });
  for (let i = 1; i < 5; i++) p.line(x + w * .18 + i * w * .128, y - h * .86, x + w * .18 + i * w * .128, y - h * .66, 1.2, wood, .8, .2);
  const dx = x + w * .62, dw = w * .3;
  p.rect(dx, y - h * .46, dw, h * .46, [20, 25, 15], { edge: 0 });
  for (let i = 0; i < 3; i++) p.rect(dx + i * dw / 3 + 1, y - h * .47, dw / 3 - 2, h * .2, [222, 45, 36], { j: .8 });
  p.shape([[x - 14, y - h + 4], [x + w + 14, y - h + 4], [x + w + 3, y - h - 20], [x - 3, y - h - 20]], [215, 14, 34], { dabs: 14, dabSize: 14, dabA: .22 });
  p.shape([[x - 18, y - h * .52 + 3], [x + w + 18, y - h * .52 + 3], [x + w + 6, y - h * .52 - 10], [x - 6, y - h * .52 - 10]], [215, 14, 30], {});
  paperLantern(p, x + w * .4, y - h * .38, L, f);
}
function toro(p, x, y, s) {
  const c = [90, 8, 60];
  p.rect(x - s * .22, y - s * .12, s * .44, s * .12, c); p.rect(x - s * .08, y - s * .6, s * .16, s * .5, c);
  p.rect(x - s * .24, y - s * .68, s * .48, s * .09, c); p.rect(x - s * .17, y - s * .92, s * .34, s * .25, shade(c, 4));
  p.rect(x - s * .08, y - s * .86, s * .16, s * .14, [42, 92, 72], { edge: 0 });
  p.shape([[x - s * .36, y - s * .9], [x + s * .36, y - s * .9], [x, y - s * 1.14]], shade(c, -8));
  p.dab(x, y - s * 1.16, s * .05, s * .06, 0, c, 1);
  p.speckle(x - s * .3, y - s * .95, s * .6, s * .2, [100, 35, 45], 6, 3, .6);
}
function bridgeRail(p, T, x0, x1, c, dy, back, h) {
  h = h || 34; const cc = back ? shade(c, -9, -10) : c;
  for (let x = x0 + 12; x <= x1 - 8; x += 52) {
    p.line(x, T(x) + dy + h + (back ? 0 : 6), x, T(x) + dy - 4, back ? 5 : 6.5, cc);
    if (!back) p.dab(x, T(x) + dy - 7, 4.6, 3.6, 0, shade(c, -30, -30), 1);
  }
  const pts = []; for (let x = x0; x <= x1; x += 26) pts.push([x, T(x) + dy]);
  p.curve(pts, back ? 4 : 5.5, cc); p.curve(pts.map(q => [q[0], q[1] + 15]), back ? 2.5 : 3.5, cc);
}
function block(p, pl, T, kind) {
  const y = T(pl.x + pl.w / 2), x = pl.x, w = pl.w, h = pl.h;
  if (kind === 'stone') {
    p.rect(x, y - h, w, h + 8, [80, 8, 58], { dabs: 24, dabSize: 16, dabA: .16, j: 2 });
    p.line(x + 4, y - h * .5, x + w - 4, y - h * .5, 1.4, [80, 8, 40], .5); p.line(x + w * .45, y - h, x + w * .45, y - h * .5, 1.4, [80, 8, 40], .5); p.line(x + w * .7, y - h * .5, x + w * .7, y, 1.4, [80, 8, 40], .5);
    p.speckle(x, y - h - 3, w, 10, [100, 38, 46], 26, 5, .8);
  } else if (kind === 'crates') {
    const n = Math.round(w / 60), cw = w / n, rows = Math.max(1, Math.round(h / 60)), rh = h / rows;
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
      const bx = x + i * cw, by = y - (r + 1) * rh;
      p.rect(bx + 1, by, cw - 2, rh, [30, 45, 52], { dabs: 6, dabSize: 16, dir: 0, j: 1.2 });
      p.line(bx + 3, by + 3, bx + cw - 3, by + rh - 3, 3, [28, 40, 40], .7); p.line(bx + 3, by + 3, bx + cw - 3, by + 3, 3, [28, 40, 42], .7); p.line(bx + 3, by + rh - 3, bx + cw - 3, by + rh - 3, 3, [28, 40, 42], .7);
    }
  } else if (kind === 'ruin') {
    p.rect(x, y - h, w, h + 10, [28, 38, 46], { dabs: 22, dabSize: 18, dabA: .18, j: 2.5 });
    for (let yy = y - h + 28; yy < y; yy += 30) p.line(x + 3, yy, x + w - 3, yy, 1.5, [24, 35, 30], .5);
    p.rect(x - 5, y - h - 2, w + 10, 9, [30, 40, 54], { j: 1.5 });
  } else {                                                          // hay bales
    const rows = Math.max(1, Math.round(h / 60)), rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const by = y - (r + 1) * rh;
      p.shape([[x, by + 4], [x + 6, by], [x + w - 6, by], [x + w, by + 4], [x + w, by + rh], [x, by + rh]], [44, 70, 62], { dabs: 40, dabSize: 12, dabA: .3, dir: 0, dabL: 12 });
      p.line(x + w * .3, by, x + w * .3, by + rh, 2, [30, 40, 36], .7); p.line(x + w * .7, by, x + w * .7, by + rh, 2, [30, 40, 36], .7);
    }
  }
}
function signpost(p, x, y, text, c) {
  p.line(x, y + 4, x + 1, y - 92, 6, [26, 35, 30]);
  p.shape([[x - 52, y - 88], [x + 44, y - 90], [x + 62, y - 74], [x + 44, y - 58], [x - 52, y - 60]], c || [36, 40, 70], { j: 1.5 });
  const g = p.g; g.fillStyle = hsl([24, 40, 22]); g.font = 'italic 15px ' + SERIF; g.textAlign = 'center'; g.fillText(text, x - 1, y - 69);
}

/* ---------- Venice ---------- */
function archWin(p, x, y, w, h, c, frame) {
  const g = p.g; g.beginPath(); g.moveTo(x - w / 2, y + h); g.lineTo(x - w / 2, y + w / 2); g.arc(x, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y + h); g.closePath();
  g.fillStyle = hsl(c); g.fill(); g.strokeStyle = hsl(frame, .85); g.lineWidth = Math.max(1.4, w * .12); g.stroke();
}
function palazzo(p, x, y, w, h, wall, o) {
  o = o || {};
  p.rect(x, y - h, w, h, wall, { dabs: Math.round(w * h / 700), dabSize: 22, dabA: .1, dir: 1.57, j: 1.2 });
  p.rect(x, y - h * .1, w, h * .1, shade(wall, -15, -10), { a: .5, edge: 0 });
  p.shape([[x - 6, y - h], [x + w + 6, y - h], [x + w + 1, y - h - 12], [x - 1, y - h - 12]], [14, 52, 46], { j: 1 });
  if (p.r() < .6) p.rect(x + w * p.rr(.2, .7), y - h - 34, 12, 24, [14, 45, 50], { j: 1 });
  const unit = o.small ? 34 : 56, fh = o.small ? 62 : 104;
  const floors = Math.max(2, Math.floor((h - 30) / fh)), cols = Math.max(2, Math.floor(w / unit)), fw = w / cols, step = (h - 34) / floors;
  const frame = [40, 30, 92], dark = [200, 30, 24];
  for (let f = 0; f < floors; f++) {
    const fy = y - h + 22 + f * step, ground = f === floors - 1;
    for (let c = 0; c < cols; c++) {
      const wx = x + fw * (c + .5), ww = fw * .4, wh = Math.min(step * .6, ww * 2.3);
      if (ground && o.door && c === Math.floor(cols / 2)) { archWin(p, wx, y - step * .78, ww * 1.5, step * .78, [18, 40, 22], frame); continue; }
      const lit = p.r() < (o.lit === undefined ? .22 : o.lit);
      archWin(p, wx, fy, ww, wh, lit ? [40, 92, 72] : p.jit(dark, 8, 8, 5), frame);
      if (lit && o.L) o.L.glow(wx, fy + wh * .5, ww * 2.4, [36, 100, 68], .3, o.f);
      if (!o.small && p.r() < .55) {                                 // shutters
        const sc = p.pick([[150, 35, 34], [165, 30, 30], [20, 45, 34]]);
        p.rect(wx - ww * .5 - ww * .42, fy + ww * .3, ww * .4, wh - ww * .3, sc, { j: .6 }); p.rect(wx + ww * .52, fy + ww * .3, ww * .4, wh - ww * .3, sc, { j: .6 });
      }
      if (!o.small && !ground && p.r() < .3) { p.rect(wx - ww * .7, fy + wh, ww * 1.4, 6, [20, 40, 40], { j: .6 }); p.speckle(wx - ww * .7, fy + wh - 8, ww * 1.4, 8, p.pick([[350, 75, 62], [330, 70, 72], [100, 40, 42]]), 10, 3.4, .9); }
    }
    if (f === 1 && !o.small && w > 200) { p.rect(x + w * .25, fy + step * .62, w * .5, 5, frame, { j: .5 }); for (let bx = x + w * .26; bx < x + w * .75; bx += 9) p.line(bx, fy + step * .62 - 16, bx, fy + step * .62, 1.6, frame, .9, .2); p.line(x + w * .25, fy + step * .62 - 16, x + w * .75, fy + step * .62 - 16, 2.4, frame); }
  }
}
function campanile(p, x, y, h, c) {
  const w = h * .15; c = c || [14, 48, 52];
  p.rect(x - w / 2, y - h * .7, w, h * .7, c, { dabs: 60, dabSize: 14, dir: 1.57, dabA: .12 });
  for (let i = -1; i <= 1; i++) p.line(x + i * w * .25, y - h * .68, x + i * w * .25, y - 20, 1.6, shade(c, -9), .4, .5);
  p.rect(x - w * .58, y - h * .82, w * 1.16, h * .12, [40, 25, 88], { j: 1 });
  for (let i = -1; i <= 1; i++) archWin(p, x + i * w * .32, y - h * .8, w * .22, h * .085, [220, 25, 30], [40, 25, 80]);
  p.rect(x - w * .5, y - h * .88, w, h * .06, c, { j: 1 });
  p.shape([[x - w * .5, y - h * .88], [x + w * .5, y - h * .88], [x, y - h * 1.08]], [160, 25, 46], { j: 1 });
  p.dab(x, y - h * 1.09, 4, 5, 0, [45, 85, 62], 1);
}
function domeChurch(p, x, y, s, c) {
  p.rect(x - s * .5, y - s * .5, s, s * .5, c, { dabs: 20, dir: 1.57 });
  p.shape([[x - s * .56, y - s * .5], [x + s * .56, y - s * .5], [x, y - s * .74]], shade(c, 5), { j: 1 });
  const dome = (dx, dy, r) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; pts.push([dx + Math.cos(a) * r, dy + Math.sin(a) * r * 1.1]); } p.shape(pts, [200, 14, 66], { dabs: 12, dabSize: 12, j: 1 }); p.rect(dx - r * .14, dy - r * 1.42, r * .28, r * .36, [40, 20, 86], { j: .6 }); p.dab(dx, dy - r * 1.5, r * .12, r * .14, 0, [200, 14, 60], 1); };
  p.rect(x - s * .3, y - s * .82, s * .6, s * .2, shade(c, 3), { j: 1 }); dome(x, y - s * .82, s * .34); dome(x + s * .52, y - s * .5, s * .16);
  archWin(p, x, y - s * .34, s * .16, s * .34, [20, 35, 22], [40, 25, 92]);
}
function pole(p, x, y, h, c) {
  p.line(x, y, x + 1, y - h, 7, [40, 25, 92], 1, .4);
  for (let yy = y - 6; yy > y - h + 8; yy -= 18) p.line(x - 3.2, yy, x + 3.6, yy - 8, 4.2, c, .95, 0);
  p.dab(x + 1, y - h - 3, 5, 5, 0, [45, 80, 60], 1);
}
function veniceLamp(p, x, y, L, f) {
  p.line(x, y, x, y - 150, 4.5, [200, 10, 20]);
  p.line(x - 16, y - 138, x + 16, y - 138, 3, [200, 10, 20]);
  for (const dx of [-16, 0, 16]) { const ly = y - (dx ? 150 : 166); p.dab(x + dx, ly, 7, 9, 0, [345, 75, 82], 1); p.dab(x + dx - 1.5, ly - 1, 3, 5, 0, [30, 100, 92], .8); L.glow(x + dx, ly, 60, [15, 100, 76], .28, f); }
}

/* ---------- desert ---------- */
function camel(p, x, y, s, c, load) {
  const P = q => [x + q[0] * s, y + q[1] * s];
  for (const q of [[-22, -36, -25], [-13, -36, -9], [17, -36, 15], [26, -36, 31]]) p.line(x + q[0] * s, y + q[1] * s, x + q[2] * s, y, 4.6 * s, c);
  p.shape([[-32, -42], [-30, -54], [-18, -61], [-6, -78], [8, -62], [22, -55], [30, -60], [36, -84], [46, -94], [58, -90], [59, -84], [48, -80], [44, -62], [36, -42], [20, -33], [-20, -33]].map(P), c, { smooth: true, j: .5, edge: .1 });
  p.curve([P([-32, -48]), P([-38, -40]), P([-37, -28])], 1.6 * s, c);
  if (load) { p.shape([[-18, -62], [8, -63], [10, -44], [-20, -44]].map(P), load, { j: .6 }); p.dab(x - 4 * s, y - 80 * s, 8 * s, 6 * s, 0, shade(load, 14, 0, 30), 1); }
}
function tent(p, x, y, s, L, f) {
  const c = [22, 30, 22];
  p.shape([[x - s, y], [x - s * .68, y - s * .4], [x - s * .2, y - s * .58], [x + s * .3, y - s * .5], [x + s * .78, y - s * .38], [x + s, y]], c, { dabs: 20, dabSize: 20, dabA: .12 });
  for (let i = 0; i < 5; i++) p.line(x - s * .7 + i * s * .36, y - s * (.4 + (i < 2 ? i * .16 : (4 - i) * .05 + .1)), x - s * .8 + i * s * .4, y, 2.4, [38, 40, 74], .55);
  p.shape([[x - s * .1, y], [x + s * .08, y - s * .4], [x + s * .36, y]], [34, 90, 58], { j: 1 });
  p.line(x - s, y, x - s * 1.25, y + 2, 1.2, [30, 20, 20]); p.line(x + s, y, x + s * 1.25, y + 2, 1.2, [30, 20, 20]);
  if (L) L.glow(x + s * .12, y - s * .15, s * .9, [30, 100, 60], .45, f);
}
function column(p, x, y, h, c, broken) {
  const w = h * .15;
  p.rect(x - w * .7, y - h * .08, w * 1.4, h * .08 + 6, shade(c, -5), { j: 1.2 });
  p.rect(x - w / 2, y - h, w, h * .93, c, { dabs: 12, dabSize: 14, dir: 1.57, j: 1.5 });
  for (let i = -1; i <= 1; i++) p.line(x + i * w * .26, y - h + 6, x + i * w * .26, y - h * .1, 1.4, shade(c, -12), .45, .5);
  if (broken) p.shape([[x - w * .5, y - h - 2], [x - w * .1, y - h + 9], [x + w * .2, y - h - 6], [x + w * .5, y - h + 4], [x + w * .5, y - h + 14], [x - w * .5, y - h + 14]], c, { j: 1 });
  else p.rect(x - w * .8, y - h - 12, w * 1.6, 14, shade(c, 5), { j: 1.2 });
}
function adobe(p, x, y, w, h, c, o) {
  o = o || {};
  p.rect(x, y - h, w, h + 6, c, { dabs: Math.round(w * h / 500), dabSize: 20, dabA: .12, j: 2 });
  for (let i = 0; i < w - 14; i += 22) p.rect(x + i + 3, y - h - 8, 12, 9, c, { j: 1, edge: .1 });
  if (o.dome) { const pts = [], r = w * .3, cx = x + w * .5; for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; pts.push([cx + Math.cos(a) * r, y - h + Math.sin(a) * r * .95]); } p.shape(pts, shade(c, 4), { dabs: 10, j: 1 }); p.line(cx, y - h - r * .95, cx, y - h - r * .95 - 12, 1.6, [40, 60, 60]); }
  const n = Math.max(1, Math.floor(w / 70));
  for (let i = 0; i < n; i++) {
    const wx = x + w * (i + .5) / n, lit = p.r() < .6;
    archWin(p, wx, y - h * .7, 13, 26, lit ? [36, 95, 62] : [250, 30, 14], shade(c, -10));
    if (lit && o.L) o.L.glow(wx, y - h * .7 + 12, 46, [30, 100, 60], .38, o.f);
  }
  if (o.door) archWin(p, x + w * .5, y - 58, 30, 62, [20, 40, 14], shade(c, 8));
}

/* ---------- Autumn Falls ---------- */
function pumpkin(p, x, y, s) {
  const c = p.jit([24, 88, 54], 5, 6, 5);
  p.dab(x - s * .5, y - s * .6, s * .55, s * .62, 0, shade(c, -6), 1); p.dab(x + s * .5, y - s * .6, s * .55, s * .62, 0, shade(c, -8), 1);
  p.dab(x, y - s * .62, s * .5, s * .68, 0, c, 1); p.dab(x - s * .15, y - s * .85, s * .16, s * .3, .3, shade(c, 14), .6);
  p.line(x, y - s * 1.25, x + s * .12, y - s * 1.5, s * .18, [90, 30, 30]);
}
function fence(p, T, x0, x1, c) {
  for (let x = x0; x <= x1; x += 46) p.line(x, T(x) + 4, x + p.rr(-2, 2), T(x) - 44, 5.5, c);
  for (const dy of [-34, -16]) { const pts = []; for (let x = x0; x <= x1; x += 46) pts.push([x, T(x) + dy + p.rr(-2, 2)]); p.curve(pts, 3.6, shade(c, 4)); }
}
function cabin(p, x, y, L) {
  const log = [22, 42, 36], w = 330, h = 170;
  p.rect(x + 236, y - 330, 46, 200, [28, 10, 54], { dabs: 30, dabSize: 12, dabA: .2, j: 2 });       // chimney
  p.rect(x + 230, y - 338, 58, 14, [28, 10, 46], { j: 1.5 });
  p.rect(x, y - h, w, h, log, { dabs: 30, dabSize: 30, dir: 0, dabA: .12 });
  for (let yy = y - h + 17; yy < y; yy += 17) p.line(x + 2, yy, x + w - 2, yy, 1.8, shade(log, -12), .6, .8);
  p.shape([[x - 30, y - h + 6], [x + w * .5, y - h - 130], [x + w + 30, y - h + 6]], [10, 42, 32], { dabs: 90, dabSize: 16, dabA: .22, dir: .5, j: 1.5 });
  p.shape([[x + 22, y - h + 2], [x + w * .5, y - h - 96], [x + w - 22, y - h + 2]], log, { dabs: 12, dabSize: 22, dir: 0 });
  p.speckle(x - 10, y - h - 70, w + 20, 70, [26, 90, 54], 40, 4, .9);
  archWin(p, x + w * .5, y - h - 62, 30, 40, [42, 95, 72], [36, 40, 86]); L.glow(x + w * .5, y - h - 42, 70, [38, 100, 66], .4, 1);
  for (const wx of [x + 52, x + 268]) {
    p.rect(wx - 30, y - 126, 60, 64, [42, 96, 72], { edge: .5, j: .8 });
    p.line(wx, y - 126, wx, y - 62, 3, [36, 40, 88]); p.line(wx - 30, y - 94, wx + 30, y - 94, 3, [36, 40, 88]);
    p.rect(wx - 36, y - 132, 72, 7, [36, 40, 88], { j: .6 }); p.rect(wx - 36, y - 62, 72, 8, [36, 40, 88], { j: .6 });
    p.speckle(wx - 32, y - 58, 64, 8, [350, 70, 60], 12, 3.4, .9);
    L.glow(wx, y - 94, 120, [38, 100, 64], .5, 1);
  }
  p.rect(x + 138, y - 118, 60, 118, [8, 58, 36], { dabs: 8, dir: 1.57, j: 1 });                         // the door
  p.rect(x + 152, y - 104, 32, 30, [42, 95, 72], { edge: .4, j: .6 }); p.dab(x + 188, y - 56, 3, 3, 0, [45, 85, 62], 1);
  p.dab(x + 168, y - 136, 15, 15, 0, [110, 40, 30], 1); p.dab(x + 168, y - 136, 8, 8, 0, [8, 58, 36], 1); p.speckle(x + 154, y - 150, 28, 28, [8, 80, 52], 7, 2.6, .9);
  p.shape([[x + 90, y - 150], [x + 250, y - 150], [x + 262, y - 136], [x + 78, y - 136]], [10, 42, 28], { j: 1 });   // porch roof
  p.line(x + 92, y - 136, x + 92, y, 6, shade(log, 6)); p.line(x + 246, y - 136, x + 246, y, 6, shade(log, 6));
  p.rect(x + 76, y - 8, 190, 14, [26, 36, 44], { j: 1 }); p.rect(x + 100, y + 4, 140, 10, [26, 36, 38], { j: 1 });
  paperLantern(p, x + 222, y - 112, L, 1, [40, 90, 62]);
  pumpkin(p, x + 108, y - 8, 12); pumpkin(p, x + 232, y - 8, 9);
}
