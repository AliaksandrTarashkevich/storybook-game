'use strict';
/* ------------------------------------------------------------------
   chapters.js — Kyoto and Venice.
   A chapter is a terrain line, a list of keepsakes and story lines,
   and a set of paint steps that fill the parallax layers once.
   ------------------------------------------------------------------ */
const CHAPTERS = [];

/* ============================ KYOTO ============================ */
CHAPTERS.push({
  id: 'kyoto', num: 'One', name: 'Kyoto', sub: 'where the petals fall', worldW: 5600, keep: 'blossom',
  card: [[346, 70, 84], [8, 78, 52], [140, 25, 55]],
  mote: { kind: 'petal', n: 46, vx: -24, vy: 40 }, amb: { wind: .012, birds: 1 },
  terrain(x) { return 560 + Math.sin(x * .0016) * 10 + Math.sin(x * .0047 + 1) * 5 - arch(x, 1900, 2420, 62); },
  surface(x) { return (x > 1900 && x < 2420) ? 'wood' : 'stone'; },
  gaps: [{ x0: 1975, x1: 2345 }], ferries: [],
  platforms: [{ x: 3190, w: 150, h: 66 }, { x: 4380, w: 120, h: 62 }],
  keeps: [{ x: 520, dy: -70 }, { x: 1060, dy: -128 }, { x: 1560, dy: -46, buried: true }, { x: 2160, dy: -112 }, { x: 2800, dy: -64 },
    { x: 3265, dy: -150 }, { x: 3900, dy: -120 }, { x: 4440, dy: -146 }, { x: 5080, dy: -80 }],
  lines: [
    { x: 160, text: 'The last train had gone, so they did the only sensible thing. They walked.' },
    { x: 900, text: 'Under a thousand red gates, the dog counted every one. He lost count at three.' },
    { x: 2100, text: 'On the little bridge, the koi came up to say good evening.' },
    { x: 3050, text: 'Someone had left the lanterns on, the way you do for travelers.' },
    { x: 4250, text: 'The bamboo creaked like an old house settling.' },
    { x: 5100, text: 'Home was a long way yet. That was all right.' },
  ],
  init(G) { for (const x of [460, 1620, 2700, 3500, 4700, 5200]) G.flies.push({ x, seed: x * .37 }); },
  paint(L) {
    const ch = this, T = x => ch.terrain(x), W = ch.worldW, pinks = [[346, 72, 85], [340, 65, 81], [352, 75, 89]];
    return KyotoArt.steps(ch, L, [                                     // sprites from art/kyoto when present, else these
      () => {
        const s = L.sky(), p = new Painter(s.g, 11);
        p.wash(0, 0, VW, VH, [[0, [206, 46, 80]], [.42, [34, 68, 88]], [.72, [14, 72, 86]], [1, [350, 55, 88]]]);
        p.glow(900, 300, 340, [45, 95, 90], .5); p.glow(900, 300, 62, [50, 100, 97], .95);
        for (let i = 0; i < 8; i++) p.cloud(p.rr(0, VW), p.rr(60, 290), p.rr(140, 340), [28, 70, 96], .2);
      },
      () => {
        const l = L.layer('far', .15), p = new Painter(l.g, 21), haze = [22, 60, 90];
        p.ridge(x => 480 - 270 * fbm(x * .0028, 3, 4), 0, l.w, VH, [232, 26, 78], { mist: [haze, .9, .12], dabs: 120, dabSize: 40, dabA: .08, edge: .1 });
        p.ridge(x => 515 - 190 * fbm(x * .0045, 7, 4), 0, l.w, VH, [226, 24, 70], { mist: [haze, .85, .15], dabs: 140, dabSize: 36, dabA: .08, edge: .12 });
        for (let i = 0; i < 16; i++) p.cloud(p.rr(0, l.w), p.rr(410, 530), p.rr(220, 520), [30, 50, 96], .13);
      },
      () => {
        const l = L.layer('mid', .4), p = new Painter(l.g, 31), hill = x => 520 - 120 * fbm(x * .0022, 11, 3);
        const px = l.at(4250), hx = l.at(2500);
        pagoda(p, px, hill(px) + 16, 170, [12, 30, 44], [225, 18, 34]);
        p.rect(hx - 70, hill(hx) - 30, 140, 44, [12, 30, 46], {}); p.shape([[hx - 96, hill(hx) - 28], [hx + 96, hill(hx) - 28], [hx + 40, hill(hx) - 62], [hx - 40, hill(hx) - 62]], [225, 18, 34], { j: 1 });
        p.ridge(hill, 0, l.w, VH, [146, 22, 58], { mist: [[25, 55, 88], .7, .25], dabs: 420, dabSize: 30, dabA: .1, edge: .1 });
        for (let x = 10; x < l.w; x += p.rr(34, 80)) {
          const c = p.r() < .62 ? p.pick(pinks) : [136, 26, 48];
          p.foliage(x, hill(x) - p.rr(6, 26), p.rr(30, 58), p.rr(18, 32), c, { light: 7 });
        }
        hazePass(l, [25, 60, 88], .24);
      },
      () => {
        const l = L.layer('near', .7), p = new Painter(l.g, 37), hill = x => 556 - 44 * fbm(x * .003, 17, 3);
        const h0 = l.at(2650), h1 = l.at(3780), b0 = l.at(3880), b1 = l.at(4980);
        for (let x = b0; x < b1; x += p.rr(9, 22)) bamboo(p, x, hill(x) + 10, p.rr(300, 470), p.jit([112, 34, 44], 8, 6, 8), p.rr(4, 7));
        for (let x = 40; x < l.w; x += p.rr(150, 250)) {
          if ((x > h0 - 60 && x < h1 + 40) || (x > b0 - 40 && x < b1 + 40)) continue;
          const k = p.r();
          if (k < .2) pine(p, x, hill(x) + 8, p.rr(180, 240), [150, 28, 30]);
          else tree(p, x, hill(x) + 8, p.rr(210, 290), null, { cols: k < .4 ? [[122, 30, 44], [100, 32, 48]] : pinks, rx: .28, ry: .18 });
        }
        for (let x = h0; x < h1 - 120;) { const w = p.rr(150, 215), h = p.rr(120, 150); machiya(p, x, hill(x + w / 2) + 6, w, h, L, .7); x += w + p.rr(6, 30); }
        p.ridge(hill, 0, l.w, VH, [126, 26, 46], { grad: [[120, 30, 50], [140, 26, 34], .7], dabs: 520, dabSize: 26, dabA: .12, edge: .1 });
        scatter(p, hill, 0, l.w, -2, 30, 500, (x, y) => p.dab(x, y, p.rr(2, 5), p.rr(1, 2.4), p.rr(0, 3), p.pick(pinks), .8));
        hazePass(l, [25, 60, 88], .1);
      },
      () => {
        const l = L.layer('ground', 1), p = new Painter(l.g, 41), red = [8, 78, 50];
        p.rect(1900, 582, 520, 150, [178, 32, 58], { dabs: 70, dabSize: 30, dabA: .14, edge: 0 });
        for (let i = 0; i < 12; i++) { const x = p.rr(1990, 2330), y = p.rr(610, 705); p.dab(x, y, p.rr(9, 15), p.rr(3.4, 5), 0, p.jit([125, 40, 44]), .92); if (i % 3 === 0) p.dab(x + 3, y - 3, 3.4, 3, 0, [340, 80, 86], 1); }
        for (const x of [240, 1630, 2560, 3830, 5180]) tree(p, x, T(x) + 6, p.rr(310, 370), null, { cols: pinks, rx: .3, ry: .19, tw: .06 });
        for (let x = 700; x <= 1390; x += 115) torii(p, x, T(x), 215, 'back');
        for (const x of [430, 1740, 2640, 3990, 4900]) { toro(p, x, T(x) + 3, 78); L.glow(x, T(x) - 62, 52, [40, 100, 72], .42, 1); }
        for (let x = 2790; x <= 3720; x += 232) {
          p.line(x, T(x) + 2, x, T(x) - 152, 4.5, [20, 25, 18]); p.line(x - 2, T(x) - 150, x + 26, T(x) - 150, 3.4, [20, 25, 18]);
          paperLantern(p, x + 24, T(x) - 126, L, 1);
        }
        bridgeRail(p, T, 1900, 2420, red, -36, true);
        for (const pl of ch.platforms) block(p, pl, T, 'stone');
        signpost(p, 5480, T(5480), 'Venice  →');
        for (const sp of spansOf(ch)) {
          const n = sp[1] - sp[0];
          p.ridge(T, sp[0], sp[1], VH, [112, 28, 40], { grad: [[98, 34, 46], [135, 26, 24], .9], dabs: Math.round(n * .5), dabSize: 22, dabA: .16, edge: 0, step: 14 });
          strip(p, T, sp[0], sp[1], -2, 19, [36, 28, 76], { dabs: Math.round(n * .14), dabSize: 14, dabA: .22, dabL: 7 });
          strip(p, T, sp[0], sp[1], 17, 27, [98, 38, 42], { edge: 0, a: .9, dabs: Math.round(n * .1), dabSize: 8, dabA: .3 });
          scatter(p, T, sp[0], sp[1], 0, 150, Math.round(n * .22), (x, y) => p.dab(x, y, p.rr(2, 5), p.rr(1, 2.4), p.rr(0, 3), p.pick(pinks), .85));
          scatter(p, T, sp[0], sp[1], 30, 150, Math.round(n * .03), (x, y) => grassTuft(p, x, y, p.rr(10, 20), [100, 40, 36], 5));
        }
        bankRocks(p, 1975, 590, 1); bankRocks(p, 2345, 590, -1);
        strip(p, T, 1900, 2420, -3, 12, [10, 55, 36], { dabs: 40, dabSize: 16, dabA: .2 });
        for (let x = 1990; x <= 2340; x += 86) p.line(x, T(x) + 11, x, 640 + p.rr(0, 30), 8, [10, 48, 28]);
      },
      () => {
        L.sprite(620, 240, 900, 380, 1, g => { const p = new Painter(g, 43); for (let x = 700; x <= 1390; x += 115) torii(p, x, T(x), 215, 'front'); });
        L.sprite(1880, 440, 560, 190, 1, g => bridgeRail(new Painter(g, 44), T, 1900, 2420, [8, 78, 50], -26, false));
        for (const X of [360, 1500, 2950, 3700, 5050]) {
          const cx = L.fgx(X);
          L.sprite(cx - 300, -10, 600, 300, 1.3, g => {
            const p = new Painter(g, 50 + X), d = p.r() < .5 ? 1 : -1;
            p.curve([[cx - 290 * d, -10], [cx - 60 * d, 70], [cx + 190 * d, 60]], 13, [18, 30, 18]); p.curve([[cx - 40 * d, 60], [cx + 60 * d, 130], [cx + 120 * d, 180]], 6, [18, 30, 18]);
            for (let i = 0; i < 7; i++) p.foliage(cx + d * p.rr(-250, 220), p.rr(10, 150), p.rr(50, 90), p.rr(30, 50), [344, 66, 76], { light: 9, dark: 14, dhDark: -10 });
          });
        }
        for (const X of [900, 2300, 4350, 4700]) {
          const cx = L.fgx(X);
          if (X > 4000) L.sprite(cx - 40, -20, 80, 760, 1.3, g => { const p = new Painter(g, X); bamboo(p, cx, 760, 800, [110, 36, 26], 11); });
          else L.sprite(cx - 160, 610, 320, 120, 1.3, g => { const p = new Painter(g, X); for (let i = 0; i < 9; i++) grassTuft(p, cx + p.rr(-130, 130), 735, p.rr(50, 100), [108, 36, 26], 7); p.speckle(cx - 130, 660, 260, 50, [346, 80, 82], 14, 4, .9); });
        }
      },
    ]);
  },
  live(name, g, t, G, ox) {
    if (name !== 'ground') return;
    drawWater(g, 1975, 2345, 590, 720, t, [175, 55, 92], 3, 1, ox, ox + VW);
    for (let i = 0; i < 5; i++) {
      const u = (t * .05 * (1 + i * .17) + i * .37) % 2, dir = u < 1 ? 1 : -1;
      drawKoi(g, 2005 + (u < 1 ? u : 2 - u) * 310, 618 + i * 19 + Math.sin(t + i) * 4, dir, t, i);
    }
  },
});

/* ============================ VENICE ============================ */
function arcade(p, x, y, w, h) {
  const c = [12, 48, 84], n = Math.floor(w / 40), fr = [40, 25, 94];
  p.rect(x, y - h, w, h, c, { dabs: 40, dabSize: 20, dabA: .1 });
  p.speckle(x + 4, y - h + 6, w - 8, h * .22, [5, 50, 74], 70, 4, .5);
  for (let i = 0; i < n; i++) archWin(p, x + w * (i + .5) / n, y - h * .42, w / n * .62, h * .42 - 1, [20, 30, 24], fr);
  for (let i = 0; i < n * 2; i++) archWin(p, x + w * (i + .5) / (n * 2), y - h * .7, w / n * .26, h * .22, [215, 30, 30], fr);
  p.rect(x - 4, y - h - 8, w + 8, 10, fr, { j: 1 });
  for (let i = 0; i < w; i += 14) p.dab(x + i + 7, y - h - 12, 3, 6, 0, fr, 1);
}
function laundry(p, x0, x1, y) {
  const m = (x0 + x1) / 2; p.curve([[x0, y], [m, y + 22], [x1, y]], 1.2, [30, 20, 30], .8);
  for (let i = 1; i < 7; i++) {
    const t = i / 7, x = lerp(x0, x1, t), yy = y + 22 * (1 - Math.pow(2 * t - 1, 2)) * .9, c = p.pick([[40, 30, 95], [355, 65, 60], [210, 50, 62], [45, 80, 70], [40, 30, 95]]);
    p.rect(x - p.rr(8, 14), yy, p.rr(16, 26), p.rr(22, 40), c, { j: 1.4 });
  }
}
CHAPTERS.push({
  id: 'venice', num: 'Two', name: 'Venice', sub: 'the city that forgot to build roads', worldW: 5600, keep: 'lantern',
  card: [[186, 40, 50], [14, 58, 62], [38, 90, 74]],
  mote: { kind: 'mote', n: 30, vx: -8, vy: -5 }, amb: { wind: .006, water: .05, birds: .25 },
  terrain(x) { return 560 - arch(x, 1400, 1900, 72) - arch(x, 4450, 4950, 78); },
  surface() { return 'stone'; },
  gaps: [{ x0: 2640, x1: 3500 }], ferries: [{ x0: 2640, x1: 3500 }],
  platforms: [{ x: 620, w: 120, h: 60 }, { x: 2260, w: 180, h: 60 }, { x: 5080, w: 120, h: 116 }, { x: 4990, w: 90, h: 58 }],
  keeps: [{ x: 420, dy: -72 }, { x: 680, dy: -150 }, { x: 1650, dy: -120 }, { x: 2350, dy: -150 }, { x: 3070, dy: -120 }, { x: 3780, dy: -76 },
    { x: 4180, dy: -44, buried: true }, { x: 4700, dy: -126 }, { x: 5140, dy: -200 }],
  lines: [
    { x: 160, text: 'Then came a city that had forgotten to build any roads.' },
    { x: 1560, text: 'Every bridge was a small hill, and every hill had a view.' },
    { x: 2480, text: 'The gondolier did not ask where they were going. He only made room for the dog.' },
    { x: 3700, text: 'In the square the pigeons held an important meeting, and then adjourned.' },
    { x: 4640, text: 'The water kept the evening light a little longer than the sky did.' },
    { x: 5250, text: 'Onward. The dog knew the way. Probably.' },
  ],
  init(G) {
    const r = mulberry(5);
    for (let i = 0; i < 15; i++) { const x = 3640 + r() * 640; G.birds.push({ x, y: this.terrain(x), face: r() < .5 ? 1 : -1, hue: r() * 30 - 10, seed: r() * 9, fly: false, vx: 0, vy: 0, a: 1 }); }
  },
  paint(L) {
    const ch = this, T = x => ch.terrain(x), W = ch.worldW, wc = [186, 40, 44];
    const cols = [[28, 62, 72], [14, 58, 64], [40, 55, 78], [355, 40, 72], [46, 48, 82], [20, 50, 60]];
    const bridges = [[1490, 1810, 1400, 1900], [4540, 4860, 4450, 4950]];
    return [
      () => {
        const s = L.sky(), p = new Painter(s.g, 12);
        p.wash(0, 0, VW, VH, [[0, [224, 44, 60]], [.36, [268, 34, 70]], [.58, [350, 60, 78]], [.74, [22, 88, 74]], [1, [40, 96, 78]]]);
        p.glow(880, 470, 420, [40, 100, 80], .65); p.glow(880, 470, 70, [48, 100, 95], 1);
        for (let i = 0; i < 9; i++) p.cloud(p.rr(0, VW), p.rr(70, 330), p.rr(160, 380), p.pick([[350, 80, 84], [28, 95, 82], [280, 35, 76]]), .22);
      },
      () => {
        const l = L.layer('far', .15), p = new Painter(l.g, 22);
        p.wash(0, 496, l.w, 224, [[0, [34, 90, 80]], [1, [200, 40, 62]]], { n: 20, streaks: 120 });
        p.ridge(x => 498 - 16 * fbm(x * .01, 5, 2), 0, l.w, 508, [262, 26, 66], { edge: 0 });
        for (let x = 60; x < l.w; x += p.rr(120, 300)) { const h = p.rr(20, 50); p.rect(x, 496 - h, p.rr(6, 10), h, [262, 26, 62], { edge: 0 }); p.dab(x + 30, 490, p.rr(14, 22), p.rr(8, 13), 0, [262, 26, 64], 1); }
      },
      () => {
        const l = L.layer('mid', .4), p = new Painter(l.g, 32), c = [16, 48, 64];
        p.rect(0, 516, l.w, 210, [192, 38, 62], { grad: [[30, 80, 76], [190, 40, 52], .8], dabs: 300, dabSize: 40, dabA: .12, edge: 0 });
        for (let x = -20; x < l.w;) {
          const w = p.rr(50, 110), h = p.rr(50, 120), k = p.r();
          p.rect(x, 520 - h, w, h, p.jit(c, 14, 8, 6), { dabs: 6, dir: 1.57 });
          p.shape([[x - 2, 520 - h], [x + w + 2, 520 - h], [x + w, 520 - h - 7], [x, 520 - h - 7]], [12, 50, 44], { j: .6 });
          for (let i = 0; i < w / 16 - 1; i++) for (let f = 0; f < h / 26 - 1; f++) p.dab(x + 10 + i * 16, 520 - h + 16 + f * 26, 2.4, 5, 0, p.r() < .2 ? [40, 95, 76] : [220, 30, 34], .9);
          for (let i = 0; i < 8; i++) p.dab(x + p.rr(0, w), 524 + p.rr(0, 70), p.rr(3, 8), p.rr(10, 30), 0, p.jit(c, 14, 8, 6), .22);
          if (k < .1) campanile(p, x + w / 2, 520, p.rr(190, 260), [14, 48, 56]); else if (k < .18) domeChurch(p, x + w / 2, 520, p.rr(110, 150), [34, 30, 80]);
          x += w + (p.r() < .12 ? p.rr(20, 60) : 0);
        }
        hazePass(l, [24, 85, 76], .3);
      },
      () => {
        const l = L.layer('near', .7), p = new Painter(l.g, 55);
        p.rect(0, 532, l.w, 200, wc, { grad: [[188, 42, 54], [190, 44, 34], .8], dabs: 500, dabSize: 40, dabA: .12, edge: 0 });
        for (let x = -30; x < l.w;) {
          const w = p.rr(110, 190), h = p.rr(150, 280), c = p.pick(cols);
          if (Math.abs(x - l.at(3080)) < 90) { domeChurch(p, x + w / 2, 540, 210, [36, 30, 84]); }
          else palazzo(p, x, 540, w, h, c, { L, f: .7, small: true, lit: .3 });
          for (let i = 0; i < 16; i++) p.dab(x + p.rr(0, w), 546 + p.rr(0, 110), p.rr(4, 10), p.rr(14, 44), 0, p.jit(c, 6, 8, 8), .2);
          if (p.r() < .5) pole(p, x + p.rr(10, w - 10), 566, p.rr(46, 66), p.pick([[355, 65, 48], [215, 55, 45]]));
          x += w + (p.r() < .15 ? p.rr(20, 50) : 1);
        }
        for (let i = 0; i < 260; i++) p.dab(p.rr(0, l.w), p.rr(548, 720), p.rr(14, 46), p.rr(1.4, 3.4), 0, [40, 90, 82], p.rr(.08, .2));
        hazePass(l, [24, 85, 74], .15);
      },
      () => {
        const l = L.layer('ground', 1), g = l.g, p = new Painter(g, 61), stone = [38, 22, 84];
        p.rect(-20, 640, W + 40, 90, wc, { grad: [[188, 42, 50], [192, 46, 30], .8], dabs: 500, dabSize: 36, dabA: .14, edge: 0 });
        p.rect(2640, 578, 860, 150, wc, { grad: [[188, 42, 52], [192, 46, 32], .8], dabs: 140, dabSize: 36, dabA: .14, edge: 0 });
        const facades = (x0, x1) => {
          for (let x = x0; x < x1 - 150;) {
            const w = Math.min(p.rr(200, 300), x1 - x), h = p.rr(390, 560);
            palazzo(p, x, 562, w, h, p.pick(cols), { L, f: 1, door: true });
            if (p.r() < .4) laundry(p, x + 20, x + w - 20, 562 - h * p.rr(.45, .6));
            x += w + (p.r() < .3 ? p.rr(20, 34) : 2);
          }
        };
        facades(-40, 1350); facades(1960, 2610); facades(5010, 5680);
        arcade(p, 4040, 562, 340, 250); campanile(p, 3900, 562, 600);
        for (const x of [3620, 3760]) { p.rect(x - 7, 362, 14, 200, [30, 15, 74], { dabs: 6, dir: 1.57 }); p.rect(x - 13, 350, 26, 12, [30, 15, 80]); p.dab(x, 336, 9, 14, 0, [160, 20, 45], 1); }
        for (const x of [300, 940, 2140, 3540, 4410, 5230]) veniceLamp(p, x, T(x), L, 1);
        for (const b of bridges) bridgeRail(p, T, b[2], b[3], stone, -38, true, 36);
        for (const x of [2664, 2720, 3430, 3482]) pole(p, x, 640, p.rr(110, 150), x % 4 < 2 ? [355, 65, 48] : [215, 55, 45]);
        ch.platforms.forEach(pl => block(p, pl, T, 'crates'));
        signpost(p, 5490, T(5490), 'the desert  →');
        for (const sp of [[-20, 2640], [3500, W + 20]]) {
          const n = sp[1] - sp[0];
          p.ridge(T, sp[0], sp[1], 652, [34, 16, 62], { grad: [[36, 20, 70], [30, 16, 42], .85], dabs: Math.round(n * .3), dabSize: 26, dabA: .14, edge: 0, step: 14 });
          strip(p, T, sp[0], sp[1], -2, 15, [38, 26, 82], { dabs: Math.round(n * .12), dabSize: 18, dabA: .2 });
          for (let x = sp[0] + 20; x < sp[1]; x += p.rr(46, 90)) { p.line(x, T(x) + 18, x, T(x) + p.rr(40, 74), 1.3, [30, 16, 38], .35, .5); p.line(x - 20, T(x) + 46, x + p.rr(20, 60), T(x) + 46, 1.2, [30, 16, 38], .25, .5); }
          p.rect(sp[0], 636, n, 17, [150, 30, 26], { a: .75, edge: 0, dabs: Math.round(n * .06), dabSize: 14 });
        }
        for (const b of bridges) {
          const cx = (b[0] + b[1]) / 2, rx = (b[1] - b[0]) / 2;
          const hole = () => { g.beginPath(); g.ellipse(cx, 654, rx, 100, 0, Math.PI, 0); g.lineTo(cx + rx, 730); g.lineTo(cx - rx, 730); g.closePath(); };
          g.save(); g.globalCompositeOperation = 'destination-out'; hole(); g.fill(); g.restore();
          g.save(); hole(); g.clip();
          p.rect(b[0], 582, b[1] - b[0], 150, wc, { grad: [[190, 44, 40], [192, 46, 26], .9], dabs: 60, dabSize: 30, edge: 0 });
          g.restore();
          const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; pts.push([cx + Math.cos(a) * rx, 654 + Math.sin(a) * 100]); }
          p.curve(pts, 10, [38, 24, 84]); p.curve(pts.map(q => [q[0], q[1] + 7]), 3, [30, 16, 40], .4);
        }
      },
      () => {
        for (const b of bridges) L.sprite(b[2] - 20, 430, b[3] - b[2] + 40, 190, 1, g => bridgeRail(new Painter(g, b[0]), T, b[2], b[3], [38, 22, 88], -28, false, 36));
        L.sprite(2740, 500, 700, 230, 1, g => { const p = new Painter(g, 66); pole(p, 2790, 715, 190, [355, 65, 48]); pole(p, 3390, 720, 180, [215, 55, 45]); });
        for (const X of [700, 2000, 3050, 4200, 5300]) {
          const cx = L.fgx(X);
          L.sprite(cx - 60, 380, 120, 350, 1.3, g => { const p = new Painter(g, X); pole(p, cx, 760, 330, X % 200 ? [355, 62, 40] : [215, 50, 38]); pole(p, cx + 34, 770, 250, [215, 50, 36]); });
        }
      },
    ];
  },
  live(name, g, t, G, ox) {
    if (name === 'near') drawWater(g, 0, 1e5, 548, 720, t, [42, 96, 84], 7, .7, ox, ox + VW);
    if (name === 'mid') drawWater(g, 0, 1e5, 524, 600, t, [45, 100, 90], 5, .5, ox, ox + VW);
    if (name === 'ground') {
      const c = [45, 92, 86];
      drawWater(g, -20, 6000, 656, 720, t, c, 9, 1.2, ox, ox + VW); drawWater(g, 2640, 3500, 586, 656, t, c, 11, 1, ox, ox + VW);
      drawWater(g, 1545, 1755, 588, 656, t, c, 13, .8, ox, ox + VW); drawWater(g, 4595, 4805, 588, 656, t, c, 15, .8, ox, ox + VW);
    }
  },
});
