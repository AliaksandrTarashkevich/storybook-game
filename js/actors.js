'use strict';
/* ------------------------------------------------------------------
   actors.js — the kid, the dog, and everything else that moves.
   Drawn live every frame as wobbly painted shapes; the outline
   "boils" a few times a second like hand-drawn animation.
   ------------------------------------------------------------------ */
function sPath(g, pts, seed, amt) {
  const n = pts.length, q = pts.map((p, i) => [p[0] + (hash(seed + i * 2.3) - .5) * (amt || 0), p[1] + (hash(seed + i * 5.1 + 9) - .5) * (amt || 0)]);
  g.beginPath(); g.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2);
  for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  g.closePath();
}
function wobEllipse(g, cx, cy, rx, ry, rot, seed, amt) {
  const n = 9, pts = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, k = 1 + (hash(seed + i * 1.37) - .5) * (amt === undefined ? .1 : amt) * 2;
    const x = Math.cos(a) * rx * k * 1.06, y = Math.sin(a) * ry * k * 1.06;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  sPath(g, pts, 0, 0);
}
function fillS(g, c, edge, a) {
  g.fillStyle = hsl(c, a === undefined ? 1 : a); g.fill();
  if (edge !== 0) { g.strokeStyle = hsl(shade(c, -24, 6), edge || .5); g.lineWidth = 1.25; g.stroke(); }
}
function drawShadow(g, x, y, w, a) {
  g.fillStyle = `rgba(40,30,50,${a})`; g.beginPath(); g.ellipse(x, y + 2, w, w * .2, 0, 0, TAU); g.fill();
}

const KID = { coat: [44, 88, 60], scarf: [6, 74, 54], hair: [24, 40, 22], skin: [26, 62, 80], pants: [222, 32, 34], boot: [22, 40, 28], pack: [172, 34, 42] };
function drawKid(g, k, t) {
  if (Art.kid(g, k, t)) return;                        // cut-out puppet, when the part sprites are loaded
  const bs = Math.floor(t * 6) * .731, sp = clamp(Math.abs(k.vx) / 220, 0, 1), air = !k.onGround;
  const ph = k.phase, sw = air ? .55 : Math.sin(ph) * .62 * sp;
  const bob = air ? 0 : Math.abs(Math.cos(ph)) * 2.6 * sp + Math.sin(t * 2.2) * .5;
  const sc = k.scale || 1, hipY = -27 + bob;
  g.save(); g.translate(k.x, k.y); g.scale(k.face * sc, sc); g.lineCap = 'round'; g.lineJoin = 'round';
  const leg = (a, dark) => {
    const fx = Math.sin(a) * 25, fy = Math.min(-1, hipY + Math.cos(a) * 26 - Math.max(0, Math.sin(a)) * 3 * sp);
    g.strokeStyle = hsl(dark ? shade(KID.pants, -8) : KID.pants); g.lineWidth = 9;
    g.beginPath(); g.moveTo(0, hipY); g.lineTo(fx, fy - 3); g.stroke();
    wobEllipse(g, fx + 3, fy - 3, 7.5, 4.6, 0, bs + (dark ? 5 : 9), .1); fillS(g, dark ? shade(KID.boot, -6) : KID.boot);
  };
  leg(-sw, true); leg(sw, false);
  g.translate(0, hipY); g.rotate(sp * .07 + (k.pet > 0 ? .3 : 0) + (air ? -.06 : 0));
  const arm = (a, dark) => {
    const hx = 2 + Math.sin(a) * 19, hy = -27 + Math.cos(a) * 19;
    g.strokeStyle = hsl(dark ? shade(KID.coat, -11) : shade(KID.coat, -4)); g.lineWidth = 7.5;
    g.beginPath(); g.moveTo(1, -27); g.lineTo(hx, hy); g.stroke();
    g.fillStyle = hsl(KID.skin); g.beginPath(); g.arc(hx + Math.sin(a) * 3, hy + Math.cos(a) * 3, 3.6, 0, TAU); g.fill();
  };
  arm(k.pet > 0 ? .9 : sw * 1.1, true);
  wobEllipse(g, -15, -18, 7.5, 12.5, .06, bs + 2, .08); fillS(g, KID.pack);
  g.strokeStyle = hsl(shade(KID.pack, -14)); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-20, -18); g.lineTo(-10, -18); g.stroke();
  sPath(g, [[-11, -33], [9, -34], [13, 1], [0, 4], [-14, 1]], bs, 1.2); fillS(g, KID.coat);
  g.fillStyle = hsl(shade(KID.coat, 12), .5); g.beginPath(); g.ellipse(4, -17, 3.6, 11, .08, 0, TAU); g.fill();
  arm(k.pet > 0 ? 1.25 + Math.sin(t * 9) * .18 : -sw * 1.1, false);
  // scarf tail streams behind
  let px = -7, py = -31;
  for (let i = 1; i <= 5; i++) {
    const x = -7 - i * (4.5 + 6.5 * sp + (air ? 2 : 0)), y = -31 + i * 4.2 * (1 - sp * .8) + Math.sin(t * 6.5 - i * .9) * (1.2 + 2.2 * sp) * (i / 5);
    g.strokeStyle = hsl(i % 2 ? KID.scarf : shade(KID.scarf, -6)); g.lineWidth = 7 - i * .65;
    g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y;
  }
  wobEllipse(g, 1, -32, 9.8, 4.8, .05, bs + 4, .08); fillS(g, KID.scarf);
  wobEllipse(g, 2.5, -46, 13.6, 13.2, 0, bs + 6, .04); fillS(g, KID.skin);
  sPath(g, [[-12, -47], [-10, -37], [-4, -39], [-4, -48], [-9, -53]], bs + 1, 1); fillS(g, KID.hair, 0);
  sPath(g, [[-12.5, -48], [-9.5, -59], [1, -63], [12.5, -59], [17, -49.5], [9, -52.5], [0, -53], [-7, -50]], bs + 3, 1); fillS(g, KID.scarf);
  g.strokeStyle = hsl(shade(KID.scarf, 14), .8); g.lineWidth = 2.4; g.beginPath(); g.moveTo(-10, -50.5); g.quadraticCurveTo(2, -55, 15, -51); g.stroke();
  wobEllipse(g, 0, -65, 4.8, 4.6, 0, bs + 8, .12); fillS(g, [40, 55, 92]);
  g.fillStyle = hsl([15, 80, 70], .55); g.beginPath(); g.ellipse(7, -40.5, 3.4, 2.4, 0, 0, TAU); g.fill();
  g.strokeStyle = g.fillStyle = hsl([20, 35, 18]); g.lineWidth = 1.5;
  if ((t + (k.blinkOff || 0)) % 4.2 < .12) { g.beginPath(); g.moveTo(8, -46); g.lineTo(11.5, -46); g.stroke(); }
  else { g.beginPath(); g.arc(9.6, -46.5, 1.75, 0, TAU); g.fill(); }
  g.beginPath(); g.arc(9.5, -41.5, 3.2, .35, 1.9); g.stroke();
  g.restore();
}

const DOG = { fur: [36, 60, 84], patch: [24, 52, 50], dark: [20, 30, 18], band: [6, 74, 54] };
function drawDog(g, d, t) {
  if (Art.dog(g, d, t)) return;
  const bs = Math.floor(t * 6) * .913 + 3, sp = clamp(Math.abs(d.vx) / 240, 0, 1), ph = d.phase, sit = d.sit || 0, nose = d.nose || 0;
  const happy = d.happy > 0, air = !d.onGround;
  const dsc = d.scale || 1;
  g.save(); g.translate(d.x, d.y); g.scale(d.face * dsc, dsc); g.lineCap = 'round'; g.lineJoin = 'round';
  const bob = Math.abs(Math.sin(ph)) * 2 * sp;
  const legs = far => {
    const xs = far ? [-13, 15] : [-18, 20], offs = far ? [Math.PI, 0] : [0, Math.PI];
    for (let i = 0; i < 2; i++) {
      let a = air ? (i ? .7 : -.7) : Math.sin(ph + offs[i]) * .75 * sp, len = 17, hy = -16;
      if (d.digging && i === 1) a = Math.sin(t * 34 + (far ? 2 : 0)) * .7 + .35;
      if (i === 0) { a = lerp(a, 1.25, sit); len = lerp(17, 10, sit); hy += sit * 8; }
      g.strokeStyle = hsl(far ? shade(DOG.fur, -13) : shade(DOG.fur, -4)); g.lineWidth = 6.5;
      g.beginPath(); g.moveTo(xs[i], hy); g.lineTo(xs[i] + Math.sin(a) * len, Math.min(-2, hy + Math.cos(a) * len)); g.stroke();
    }
  };
  legs(true);
  g.save();
  g.translate(0, -22 - bob); g.rotate(nose * .2); g.translate(0, 22);
  g.translate(18, -24); g.rotate(-.42 * sit); g.translate(-18, 24);
  // tail
  const wag = Math.sin(t * (happy ? 24 : 8 + sp * 6)) * (happy ? .6 : .28), ta = -2.15 + wag + sit * .5;
  const tx = -23 + Math.cos(ta) * 21, ty = -28 + Math.sin(ta) * 21;
  g.strokeStyle = hsl(shade(DOG.fur, -4)); g.lineWidth = 6.5; g.beginPath(); g.moveTo(-22, -27); g.quadraticCurveTo(-30 + wag * 6, -34, tx, ty); g.stroke();
  g.strokeStyle = hsl(shade(DOG.fur, 9)); g.lineWidth = 4.5; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + .1, ty); g.stroke();
  wobEllipse(g, 0, -24, 25, 12.5, 0, bs, .06); fillS(g, DOG.fur);
  wobEllipse(g, -8, -29.5, 10, 6, -.1, bs + 1, .14); fillS(g, DOG.patch, 0);
  g.fillStyle = hsl(shade(DOG.fur, 9), .6); g.beginPath(); g.ellipse(3, -17, 14, 3.5, 0, 0, TAU); g.fill();
  if (sit > .05) { wobEllipse(g, -15, -19, 11.5, 11, 0, bs + 2, .06); fillS(g, DOG.fur, .3, sit); }
  g.restore();
  legs(false);
  // head follows the front of the body
  const hx = lerp(25, 28, nose), hy = lerp(-39, -19, nose) - bob - sit * 2;
  g.fillStyle = hsl(DOG.band); g.beginPath(); g.moveTo(13, -31 - bob); g.lineTo(25, -28 - bob); g.lineTo(18, -17 - bob); g.closePath(); g.fill();
  wobEllipse(g, hx, hy, 11.2, 10.6, 0, bs + 4, .05); fillS(g, DOG.fur);
  wobEllipse(g, hx + 9.5, hy + 3, 8, 5.8, .08, bs + 5, .06); fillS(g, shade(DOG.fur, 6), .35);
  g.fillStyle = hsl(DOG.dark); g.beginPath(); g.arc(hx + 16.6, hy + 1.2, 2.7, 0, TAU); g.fill();
  if (happy || sp > .5) { g.fillStyle = hsl([355, 70, 62]); g.beginPath(); g.ellipse(hx + 10.5, hy + 9, 2.6, 3.8 + Math.sin(t * 14) * .8, .1, 0, TAU); g.fill(); }
  g.strokeStyle = g.fillStyle = hsl(DOG.dark); g.lineWidth = 1.5;
  if (happy) { g.beginPath(); g.arc(hx + 3, hy - 1.5, 2.4, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else { g.beginPath(); g.arc(hx + 3.2, hy - 2.4, 1.75, 0, TAU); g.fill(); }
  const flap = Math.sin(ph * 2) * .2 * sp + (air ? -.5 : 0);
  wobEllipse(g, hx - 5.5, hy + 2, 5.6, 11.5, .38 + flap, bs + 6, .1); fillS(g, DOG.patch, .4);
  g.restore();
}

/* the gondola that waits for you (and for the dog) */
function drawGondola(g, f, t) {
  g.save(); g.translate(f.gx, f.y + Math.sin(t * 1.4) * 1.5); g.rotate(Math.sin(t * .9) * .008);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const blk = [230, 24, 13];
  g.beginPath(); g.moveTo(-130, -32); g.quadraticCurveTo(-112, 3, -70, 4); g.lineTo(80, 4); g.quadraticCurveTo(120, 2, 135, -46);
  g.lineTo(140, -45); g.quadraticCurveTo(130, 20, 86, 24); g.lineTo(-76, 24); g.quadraticCurveTo(-122, 19, -135, -31); g.closePath();
  g.fillStyle = hsl(blk); g.fill(); g.strokeStyle = hsl([225, 25, 30], .8); g.lineWidth = 1.4; g.stroke();
  g.strokeStyle = hsl([42, 72, 58], .85); g.lineWidth = 1.8; g.beginPath(); g.moveTo(-118, -8); g.quadraticCurveTo(-104, 8, -70, 9); g.lineTo(80, 9); g.quadraticCurveTo(112, 8, 126, -18); g.stroke();
  g.fillStyle = hsl([40, 12, 78]);                                   // the ferro at the prow
  for (let i = 0; i < 5; i++) g.fillRect(138, -62 + i * 5, 9 - (i === 0 ? -2 : 0), 3);
  g.fillRect(134, -66, 5, 24);
  g.fillStyle = hsl([355, 62, 44]); g.beginPath(); g.ellipse(52, 2, 17, 5, 0, 0, TAU); g.fill();
  g.fillStyle = hsl([355, 55, 36]); g.fillRect(64, -14, 5, 16);
  // gondolier
  const sway = Math.sin(t * 1.2 + (f.moving ? t * 2 : 0)) * (f.moving ? .12 : .04);
  g.save(); g.translate(-96, 2); g.rotate(sway * .5);
  g.strokeStyle = hsl([225, 25, 20]); g.lineWidth = 8; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-2, -30); g.moveTo(5, 0); g.lineTo(3, -30); g.stroke();
  sPath(g, [[-9, -62], [10, -62], [11, -28], [-9, -28]], 4, 0); g.fillStyle = hsl([40, 30, 94]); g.fill();
  g.save(); g.clip(); g.strokeStyle = hsl([222, 50, 34]); g.lineWidth = 3; for (let y = -59; y < -28; y += 7.5) { g.beginPath(); g.moveTo(-12, y); g.lineTo(14, y); g.stroke(); } g.restore();
  g.fillStyle = hsl([24, 55, 72]); g.beginPath(); g.arc(1, -72, 9, 0, TAU); g.fill();
  g.fillStyle = hsl([45, 70, 76]); g.beginPath(); g.ellipse(1, -79, 16, 3.6, 0, 0, TAU); g.fill(); g.fillRect(-7, -87, 16, 8);
  g.fillStyle = hsl([355, 70, 48]); g.fillRect(-7, -82, 16, 3);
  g.strokeStyle = hsl([40, 30, 94]); g.lineWidth = 6.5; g.beginPath(); g.moveTo(6, -56); g.lineTo(20, -44 + sway * 30); g.stroke();
  g.strokeStyle = hsl([28, 45, 34]); g.lineWidth = 3.4; g.beginPath(); g.moveTo(34, -66 + sway * 40); g.lineTo(-52 - sway * 60, 36); g.stroke();
  g.restore();
  g.restore();
}

/* keepsakes: one kind of small bright thing per chapter */
function drawKeep(g, kind, x, y, s, t, a) {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a === undefined ? 1 : a;
  if (kind === 'blossom') {
    g.rotate(Math.sin(t * .8) * .25);
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.fillStyle = hsl([342, 85, i % 2 ? 84 : 88]); g.beginPath(); g.ellipse(0, -9, 6.2, 9, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = hsl([45, 90, 68]); g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill();
  } else if (kind === 'lantern') {
    g.rotate(Math.sin(t * 1.3) * .12);
    g.fillStyle = hsl([38, 95, 70]); g.beginPath(); g.ellipse(0, 1, 9, 11, 0, 0, TAU); g.fill();
    g.fillStyle = hsl([50, 100, 90]); g.beginPath(); g.ellipse(-1, 0, 4.5, 6.5, 0, 0, TAU); g.fill();
    g.fillStyle = hsl([18, 60, 30]); g.fillRect(-5.5, -13, 11, 3.6); g.fillRect(-4.5, 10.5, 9, 3);
    g.strokeStyle = hsl([18, 60, 30]); g.lineWidth = 1.3; g.beginPath(); g.arc(0, -15.5, 3.5, Math.PI, 0); g.stroke();
  } else if (kind === 'star') {
    g.rotate(t * .5);
    g.fillStyle = hsl([48, 100, 84]); g.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 4.2 : (i % 4 ? 10 : 15), an = i * TAU / 8; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
    g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill();
  } else {                                                           // a golden maple leaf
    g.rotate(Math.sin(t * 1.1) * .35 + .3);
    g.fillStyle = hsl([36, 96, 60]); g.beginPath();
    const R = [14, 6, 11.5, 5.5, 10, 4.5, 6.5, 4.5, 10, 5.5, 11.5, 6];
    for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + i * TAU / 12; g.lineTo(Math.cos(an) * R[i], Math.sin(an) * R[i]); }
    g.closePath(); g.fill();
    g.strokeStyle = hsl([20, 80, 42]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -8); g.lineTo(0, 15); g.stroke();
  }
  g.restore();
}

/* small lives: pigeons, koi, butterflies, drifting petals and leaves */
function drawPigeon(g, b, t) {
  g.save(); g.translate(b.x, b.y); g.scale(b.face, 1);
  const c = b.c || [215 + b.hue, 14, 62 + b.hue * .4];
  if (b.fly) {
    const w = Math.sin(t * 26 + b.seed) * 13;
    g.fillStyle = hsl(shade(c, 10)); g.beginPath(); g.moveTo(-2, -5); g.lineTo(-9, -5 - w); g.lineTo(6, -5); g.closePath(); g.fill();
    g.fillStyle = hsl(c); g.beginPath(); g.ellipse(0, -5, 8.5, 4.6, -.25, 0, TAU); g.fill();
    g.beginPath(); g.arc(8, -9, 3.6, 0, TAU); g.fill();
  } else {
    const peck = Math.max(0, Math.sin(t * 2.2 + b.seed * 9)) > .85 ? 5 : 0;
    g.fillStyle = hsl(c); g.beginPath(); g.ellipse(0, -6, 8.5, 5.4, -.15, 0, TAU); g.fill();
    g.fillStyle = hsl(shade(c, -12)); g.beginPath(); g.ellipse(-5, -5.5, 5.5, 2.8, .2, 0, TAU); g.fill();
    g.fillStyle = hsl([160, 30, 48]); g.beginPath(); g.arc(7 + peck * .5, -11 + peck, 3.6, 0, TAU); g.fill();
    g.fillStyle = hsl([30, 80, 55]); g.fillRect(10 + peck * .5, -11 + peck, 3, 1.5);
    g.strokeStyle = hsl([10, 60, 55]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1, -1); g.lineTo(-1, 2); g.moveTo(2, -1); g.lineTo(2, 2); g.stroke();
  }
  g.restore();
}
function drawKoi(g, x, y, dir, t, seed) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  const w = Math.sin(t * 5 + seed) * .35;
  g.fillStyle = hsl([seed % 2 ? 18 : 40, 90, seed % 2 ? 58 : 88], .85); g.beginPath(); g.ellipse(0, 0, 13, 4.2, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-11, 0); g.lineTo(-21, -5 + w * 9); g.lineTo(-20, 5 + w * 9); g.closePath(); g.fill();
  g.fillStyle = hsl([12, 90, 54], .9); g.beginPath(); g.ellipse(3, -1, 4.5, 2.4, 0, 0, TAU); g.fill();
  g.restore();
}
function drawButterfly(g, x, y, t, seed) {
  const f = Math.abs(Math.sin(t * 13 + seed)) * 6 + 1.2;
  g.fillStyle = hsl([seed * 47 % 360, 75, 76], .95);
  g.beginPath(); g.ellipse(x - f * .5, y, f * .55, 4.6, -.3, 0, TAU); g.ellipse(x + f * .5, y, f * .55, 4.6, .3, 0, TAU); g.fill();
}
function drawMote(g, kind, p, t) {
  g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = p.a;
  if (kind === 'petal') { g.scale(1, .45 + .55 * Math.abs(Math.sin(p.rot * 1.7))); g.fillStyle = hsl([344, 82, 86 + p.v * 6]); g.beginPath(); g.ellipse(0, 0, p.s, p.s * .62, 0, 0, TAU); g.fill(); }
  else if (kind === 'leaf') { g.scale(1, .35 + .65 * Math.abs(Math.sin(p.rot * 1.3))); g.fillStyle = hsl([14 + p.v * 34, 88, 52 + p.v * 10]); g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, 0); g.quadraticCurveTo(0, p.s * .8, -p.s, 0); g.fill(); }
  else if (kind === 'mote') { g.fillStyle = hsl([44, 100, 84]); g.beginPath(); g.arc(0, 0, p.s * .35, 0, TAU); g.fill(); }
  else { g.fillStyle = hsl([36, 70, 80]); g.fillRect(-p.s * .9, 0, p.s * 1.8, .9); }           // sand
  g.restore();
}
/* water that shimmers: short horizontal strokes that breathe (world-anchored) */
function drawWater(g, x0, x1, y0, y1, t, c, seed, dens, v0, v1) {
  const TW = 640, a0 = Math.max(x0, v0 === undefined ? x0 : v0), a1 = Math.min(x1, v1 === undefined ? x1 : v1);
  if (a1 <= a0) return;
  const n = Math.round(TW * (y1 - y0) / 1500 * (dens || 1));
  g.save(); g.lineCap = 'round';
  for (let k = Math.floor(a0 / TW); k <= Math.floor(a1 / TW); k++) for (let i = 0; i < n; i++) {
    const s = seed + k * 17.3, h1 = hash(i * 3.1 + s), h2 = hash(i * 7.7 + s + 4), h3 = hash(i * 1.9 + s + 8);
    const dep = h2 * h2, y = y0 + dep * (y1 - y0), len = 8 + h3 * 30 * (.4 + dep);
    const x = k * TW + ((h1 * TW + t * (6 + h3 * 10)) % TW);
    if (x < a0 - 20 || x > a1 + 20) continue;
    const a = (.5 + .5 * Math.sin(t * (1 + h3 * 2) + h1 * 20)) * (.5 + dep * .5);
    if (a < .08) continue;
    g.strokeStyle = hsl(c, a * .55); g.lineWidth = 1.2 + dep * 2;
    g.beginPath(); g.moveTo(Math.max(x0, x - len / 2), y); g.lineTo(Math.min(x1, x + len / 2), y); g.stroke();
  }
  g.restore();
}
