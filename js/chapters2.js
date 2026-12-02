'use strict';
/* ------------------------------------------------------------------
   chapters2.js — the Arabian desert by night, and Autumn Falls: home.
   ------------------------------------------------------------------ */

/* ============================ DESERT ============================ */
CHAPTERS.push({
  id: 'desert', num: 'Three', name: 'The Arabian Desert', sub: 'a night under old stars', worldW: 5600, keep: 'star',
  card: [[240, 45, 26], [28, 60, 56], [45, 90, 80]],
  mote: { kind: 'sand', n: 34, vx: -70, vy: 3 }, amb: { wind: .05, crickets: .6 },
  terrain(x) { return 548 + Math.sin(x * .0021 + .5) * 32 + Math.sin(x * .0052) * 12 + Math.sin(x * .0009) * 16; },
  surface() { return 'sand'; },
  gaps: [], ferries: [],
  platforms: [{ x: 2200, w: 130, h: 60 }, { x: 2372, w: 120, h: 114 }],
  keeps: [{ x: 560, dy: -74 }, { x: 1100, dy: -120 }, { x: 1700, dy: -70 }, { x: 2265, dy: -140 }, { x: 2432, dy: -196 }, { x: 3000, dy: -46, buried: true },
    { x: 3430, dy: -122 }, { x: 4120, dy: -80 }, { x: 5000, dy: -124 }],
  lines: [
    { x: 160, text: 'After the sea, the sand. It was quiet enough to hear the stars.' },
    { x: 1250, text: 'A caravan passed, unhurried, going somewhere older than maps.' },
    { x: 2080, text: 'Somebody had built this once, and then left it for the moon.' },
    { x: 3250, text: 'At the oasis they drank. The dog drank more.' },
    { x: 4300, text: 'A village slept with one eye open, the way villages do.' },
    { x: 5050, text: 'By morning the sand had turned the color of toast.' },
  ],
  init() {},
  dawn(G) { return smooth((G.cam / (this.worldW - VW) - .6) / .4); },
  paint(L) {
    const ch = this, T = x => ch.terrain(x), W = ch.worldW, night = [252, 34, 16];
    return [
      () => {
        const s = L.sky(), p = new Painter(s.g, 13);
        p.wash(0, 0, VW, VH, [[0, [236, 52, 12]], [.4, [244, 46, 22]], [.72, [266, 36, 34]], [1, [300, 30, 44]]], { n: 50, streaks: 20 });
        for (let i = 0; i < 460; i++) { const u = p.r(); p.dab(u * VW * 1.15 - 80, 440 - u * 450 + p.rr(-80, 80) * (.4 + u), p.rr(8, 44), p.rr(4, 14), -.6, [230 + p.rr(-20, 50), 40, 72], p.rr(.012, .05)); }
        for (let i = 0; i < 520; i++) { const r = p.rr(.4, 1.2); p.dab(p.rr(0, VW), p.rr(0, 540), r, r, 0, [50, 40, 95], p.rr(.25, .9)); }
        p.glow(330, 160, 250, [50, 60, 85], .3); p.dab(330, 160, 46, 46, 0, [48, 45, 90], 1);
        for (let i = 0; i < 9; i++) p.dab(330 + p.rr(-26, 26), 160 + p.rr(-26, 26), p.rr(4, 11), p.rr(3, 8), p.rr(0, 3), [44, 22, 80], .5);
        p.dab(318, 146, 30, 26, .4, [50, 60, 96], .25);
      },
      () => {
        const l = L.layer('far', .15), p = new Painter(l.g, 23);
        const mesa = x => { const m = fbm(x * .004, 4, 3); return 512 - 120 * smooth((m - .44) / .1) - 34 * fbm(x * .02, 9, 2); };
        p.ridge(mesa, 0, l.w, VH, [254, 30, 30], { mist: [[280, 34, 44], .75, .1], dabs: 120, dabSize: 30, dir: 1.5, dabA: .1, edge: .2 });
        p.ridge(x => 540 - 60 * fbm(x * .006, 15, 2), 0, l.w, VH, [262, 28, 34], { mist: [[285, 32, 42], .5, .2], edge: .1 });
      },
      () => {
        const l = L.layer('mid', .4), p = new Painter(l.g, 33), dune = x => 540 - 130 * fbm(x * .0019, 13, 2);
        p.ridge(dune, 0, l.w, VH, [22, 38, 38], { grad: [[32, 50, 50], [262, 30, 24], .85], dabs: 300, dabSize: 60, dabA: .09, dir: .25, edge: .25, edgeL: -22 });
        for (let i = 0; i < 90; i++) { const x = p.rr(0, l.w); p.dab(x + 30, dune(x) + p.rr(30, 120), p.rr(50, 130), p.rr(8, 22), .3, [258, 30, 22], .13); }
        const cx = l.at(1500);
        for (let i = 0; i < 5; i++) { const x = cx + i * 74; camel(p, x, dune(x) + 3, .52, night, [[8, 60, 40], [40, 60, 50], [200, 40, 40]][i % 3]); if (i) p.line(x - 40, dune(x) - 36, x - 74 + 28, dune(x - 74) - 42, 1, night, .8, 0); }
        p.line(cx + 4 * 74 + 46, dune(cx + 342) + 3, cx + 4 * 74 + 46, dune(cx + 342) - 34, 5, night); p.dab(cx + 342, dune(cx + 342) - 40, 5, 5, 0, night, 1);
        L.glow(cx + 352, dune(cx + 342) - 24, 34, [34, 100, 64], .7, .4);
      },
      () => {
        const l = L.layer('near', .7), p = new Painter(l.g, 39), dune = x => 566 - 62 * fbm(x * .003, 29, 2), sand = [26, 46, 44];
        for (let i = 0; i < 6; i++) { const x = l.at(2100) + i * 62; column(p, x, dune(x) + 8, i % 3 === 1 ? 110 : 170, [28, 36, 42], i % 3 === 1); }
        p.rect(l.at(2100) - 14, dune(l.at(2100)) - 180, 160, 16, [28, 36, 44], { j: 2 });
        for (let x = l.at(4280); x < l.at(4950);) { const w = p.rr(80, 140), h = p.rr(70, 130); adobe(p, x, dune(x + w / 2) + 6, w, h, p.jit([26, 36, 36], 4, 5, 5), { dome: p.r() < .45, L, f: .7 }); x += w + p.rr(-6, 20); }
        const mx = l.at(4640); p.rect(mx - 9, dune(mx) - 250, 18, 250, [26, 36, 40], { j: 1 }); p.rect(mx - 15, dune(mx) - 200, 30, 8, [26, 36, 46]); p.dab(mx, dune(mx) - 254, 11, 13, 0, [26, 36, 44], 1); p.line(mx, dune(mx) - 266, mx, dune(mx) - 284, 1.6, [45, 70, 60]);
        for (const X of [3120, 3200, 3330, 3560, 3650, 3760]) { const x = l.at(X); palm(p, x, dune(x) + 8, p.rr(150, 230), p.rr(-.14, .14), [130, 30, 22], [26, 30, 18]); }
        for (const X of [140, 420]) { const x = l.at(X); tent(p, x, dune(x) + 6, 70, L, .7); }
        p.ridge(dune, 0, l.w, VH, sand, { grad: [[30, 54, 54], [264, 30, 22], .85], dabs: 400, dabSize: 50, dabA: .1, dir: .2, edge: .3, edgeL: -24 });
        const ox = l.at(3440), oy = dune(ox) + 26;
        p.dab(ox, oy, 210, 15, 0, [224, 52, 30], 1); p.dab(ox, oy - 1, 200, 12, 0, [228, 50, 38], .8);
        for (let i = 0; i < 14; i++) p.dab(ox - 60 + p.rr(-24, 24), oy + p.rr(-9, 9), p.rr(8, 26), 1.5, 0, [50, 60, 88], p.rr(.3, .8));
        for (let i = 0; i < 14; i++) grassTuft(p, ox + p.rr(-220, 220), oy + p.rr(-14, -6), p.rr(10, 22), [120, 30, 26], 5);
      },
      () => {
        const l = L.layer('ground', 1), p = new Painter(l.g, 45), stone = [28, 40, 48];
        tent(p, 150, T(150) + 6, 135, L, 1);
        p.line(318, T(340) + 2, 362, T(340) - 2, 6, [20, 30, 16]); p.line(322, T(340) - 3, 358, T(340) + 3, 6, [20, 30, 18]);
        column(p, 2120, T(2120) + 8, 250, stone); column(p, 2320, T(2320) + 8, 190, stone, true); column(p, 2540, T(2540) + 8, 250, stone); column(p, 2680, T(2680) + 8, 110, stone, true);
        p.rect(2096, T(2120) - 270, 250, 22, shade(stone, 4), { dabs: 14, j: 2.5 });
        palm(p, 3120, T(3120) + 6, 340, .12, [128, 32, 24]); palm(p, 3270, T(3270) + 6, 280, -.1, [128, 32, 26]); palm(p, 3640, T(3640) + 6, 350, .08, [128, 32, 24]); palm(p, 3760, T(3760) + 6, 250, -.16, [128, 32, 26]);
        adobe(p, 4250, T(4360) + 4, 230, 170, [26, 40, 42], { dome: true, door: true, L, f: 1 });
        adobe(p, 4500, T(4570) + 4, 150, 250, [24, 38, 38], { L, f: 1 });
        adobe(p, 4670, T(4770) + 4, 220, 150, [28, 40, 44], { dome: true, door: true, L, f: 1 });
        p.curve([[4480, T(4480) - 160], [4580, T(4580) - 118], [4680, T(4680) - 146]], 1.2, [30, 20, 14]);
        for (let i = 0; i < 4; i++) { const x = 4510 + i * 46; paperLantern(p, x, T(x) - 118 - Math.abs(i - 1.5) * 9, L, 1, [38, 90, 58]); }
        for (const x of [4420, 4452, 4880]) { p.dab(x, T(x) - 12, 10, 14, 0, [18, 50, 38], 1); p.dab(x, T(x) - 27, 6, 3, 0, [18, 50, 30], 1); }
        ch.platforms.forEach(pl => block(p, pl, T, 'ruin'));
        signpost(p, 5480, T(5480), 'Autumn Falls →', [30, 40, 56]);
        p.ridge(T, -20, W + 20, VH, [28, 52, 50], { grad: [[32, 60, 58], [264, 30, 20], .9], dabs: 1500, dabSize: 40, dabA: .1, dir: .12, edge: 0, step: 14 });
        strip(p, T, -20, W + 20, -1, 7, [40, 62, 72], { a: .85, edge: 0 });
        scatter(p, T, 0, W, 10, 150, 900, (x, y) => p.dab(x, y, p.rr(14, 46), p.rr(.8, 2), p.rr(-.1, .2), [22, 44, 34], p.rr(.12, .3)));
        scatter(p, T, 0, W, 2, 60, 600, (x, y) => p.dab(x, y, 1, 1, 0, [48, 80, 88], p.rr(.3, .9)));
        scatter(p, T, 0, W, 2, 8, 40, (x, y) => grassTuft(p, x, y, p.rr(12, 26), [44, 34, 36], 6));
      },
      () => {
        for (const X of [800, 2800, 4000, 5200]) {
          const cx = L.fgx(X);
          L.sprite(cx - 400, 600, 800, 130, 1.3, g => { const p = new Painter(g, X); p.ridge(x => 700 - 80 * Math.pow(Math.sin(Math.PI * clamp((x - cx + 400) / 800, 0, 1)), 1.4), cx - 400, cx + 400, 740, [256, 32, 12], { edge: .5, edgeL: -30 }); for (let i = 0; i < 5; i++) grassTuft(p, cx + p.rr(-200, 200), 690, p.rr(40, 70), [256, 30, 10], 6); });
        }
      },
    ];
  },
  live(name, g, t, G, ox) {
    const dawn = this.dawn(G);
    if (name === 'sky') {
      for (let i = 0; i < 70; i++) {
        const x = hash(i * 1.3) * VW, y = hash(i * 2.9 + 5) * 500, tw = .5 + .5 * Math.sin(t * (1 + hash(i) * 3) + i), r = .8 + hash(i * 7) * 1.6;
        g.fillStyle = `rgba(255,248,220,${tw * .9 * (1 - dawn)})`; g.beginPath(); g.arc(x, y, r * (.6 + tw * .5), 0, TAU); g.fill();
      }
      const st = (t % 11) / 1.1;
      if (st < 1 && dawn < .5) { const k = Math.floor(t / 11), sx = 300 + hash(k) * 700, sy = 60 + hash(k + 3) * 160; g.strokeStyle = `rgba(255,250,220,${Math.sin(st * Math.PI) * .8})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx + st * 220, sy + st * 70); g.lineTo(sx + st * 220 - 60, sy + st * 70 - 19); g.stroke(); }
      if (dawn > 0) { const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, `hsla(250,50%,45%,${dawn * .35})`); gr.addColorStop(.6, `hsla(340,70%,62%,${dawn * .7})`); gr.addColorStop(1, `hsla(30,95%,66%,${dawn * .95})`); g.fillStyle = gr; g.fillRect(0, 0, VW, VH); }
    } else if (name === 'ground') {
      const fx = 340, fy = this.terrain(340) - 4, k = Math.floor(t * 11);
      g.save(); g.globalCompositeOperation = 'screen';
      const rg = g.createRadialGradient(fx, fy - 20, 0, fx, fy - 20, 190 + Math.sin(t * 9) * 12); rg.addColorStop(0, 'hsla(28,100%,60%,.5)'); rg.addColorStop(1, 'hsla(28,100%,60%,0)'); g.fillStyle = rg; g.fillRect(fx - 220, fy - 240, 440, 440);
      g.restore();
      for (let i = 0; i < 7; i++) { const h = 16 + hash(k + i * 3.3) * 30; g.fillStyle = hsl([18 + i * 5, 100, 55 + i * 5], .85); g.beginPath(); g.ellipse(fx + (hash(k * 1.7 + i) - .5) * 22, fy - h * .5, 5.5 - i * .5, h * .5, (hash(k + i) - .5) * .4, 0, TAU); g.fill(); }
    } else if (name === 'front') {
      for (let i = 0; i < 16; i++) {
        const x = 3080 + hash(i * 3.3) * 720 + Math.sin(t * .5 + i * 2) * 40, y = this.terrain(x) - 30 - hash(i * 5.1) * 130 + Math.sin(t * .8 + i) * 18, a = Math.max(0, Math.sin(t * 1.6 + i * 1.9));
        g.fillStyle = `hsla(68,100%,72%,${a * .9})`; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill();
        g.fillStyle = `hsla(68,100%,70%,${a * .18})`; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill();
      }
    } else if (name === 'grade' && dawn > 0) {
      g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = `hsla(28,90%,62%,${dawn * .55})`; g.fillRect(0, 0, VW, VH); g.restore();
    }
  },
});

/* ============================ AUTUMN FALLS ============================ */
function scarecrow(p, x, y) {
  p.line(x, y + 4, x, y - 120, 5, [26, 36, 30]); p.line(x - 46, y - 92, x + 46, y - 90, 4.5, [26, 36, 30]);
  p.shape([[x - 30, y - 102], [x + 30, y - 100], [x + 22, y - 44], [x - 24, y - 46]], [355, 52, 44], { j: 2, dabs: 10, dabSize: 8, dir: 1.57 });
  for (const dx of [-48, 48]) grassTuft(p, x + dx, y - 90, 14, [45, 75, 62], 5);
  p.dab(x, y - 118, 15, 16, 0, [40, 50, 78], 1); p.dab(x - 5, y - 121, 2, 2, 0, [20, 30, 20], 1); p.dab(x + 6, y - 121, 2, 2, 0, [20, 30, 20], 1);
  p.shape([[x - 26, y - 128], [x + 26, y - 128], [x + 12, y - 134], [x + 6, y - 156], [x - 10, y - 152], [x - 12, y - 134]], [34, 45, 40], { j: 1.5 });
}
CHAPTERS.push({
  id: 'autumn', num: 'Four', name: 'Autumn Falls', sub: 'the last mile', worldW: 5600, keep: 'leaf', final: true, endX: 5298,
  card: [[24, 88, 54], [44, 85, 60], [8, 60, 40]],
  mote: { kind: 'leaf', n: 42, vx: -30, vy: 48 }, amb: { wind: .02, birds: .7 },
  fallsX: 2400,
  terrain(x) { return 560 + (Math.sin(x * .0019) * 14 + Math.sin(x * .0061 + 2) * 5) * smooth((5050 - x) / 400) - arch(x, 1850, 2350, 42); },
  surface(x) { return (x > 1850 && x < 2350) ? 'wood' : 'leaves'; },
  gaps: [{ x0: 1925, x1: 2275 }], ferries: [],
  platforms: [{ x: 3300, w: 112, h: 60 }, { x: 3424, w: 112, h: 118 }],
  keeps: [{ x: 420, dy: -70 }, { x: 1000, dy: -122 }, { x: 1480, dy: -46, buried: true }, { x: 2100, dy: -112 }, { x: 2700, dy: -80 }, { x: 3356, dy: -142 },
    { x: 3480, dy: -202 }, { x: 4100, dy: -120 }, { x: 4800, dy: -76 }],
  lines: [
    { x: 160, text: 'And then the air smelled like chimneys and apples.' },
    { x: 900, text: 'The dog recognized a tree. Then another. Then all of them.' },
    { x: 1900, text: 'The falls were still falling. They had waited the whole time.' },
    { x: 3050, text: 'Mr. Okafor’s pumpkins had grown enormous while they were away.' },
    { x: 4450, text: 'The mailbox. The lane. The dog began to run.' },
  ],
  init(G) { const r = mulberry(8); for (let i = 0; i < 6; i++) { const x = 3900 + i * 46 + r() * 10; G.birds.push({ x, y: this.terrain(x) - 36, face: r() < .5 ? 1 : -1, hue: 0, c: [26, 36, 44 + r() * 10], seed: r() * 9, fly: false, vx: 0, vy: 0, a: 1 }); } },
  paint(L) {
    const ch = this, T = x => ch.terrain(x), W = ch.worldW;
    const aut = [[24, 88, 54], [38, 92, 58], [10, 74, 46], [46, 90, 60], [16, 82, 50]], wood = [26, 40, 34];
    return [
      () => {
        const s = L.sky(), p = new Painter(s.g, 14);
        p.wash(0, 0, VW, VH, [[0, [208, 44, 72]], [.45, [40, 70, 87]], [.75, [32, 90, 80]], [1, [24, 92, 76]]]);
        p.glow(300, 430, 460, [42, 100, 80], .6); p.glow(300, 430, 64, [50, 100, 96], 1);
        for (let i = 0; i < 9; i++) p.cloud(p.rr(0, VW), p.rr(60, 320), p.rr(160, 380), p.pick([[30, 80, 94], [350, 60, 90], [40, 90, 92]]), .24);
      },
      () => {
        const l = L.layer('far', .15), p = new Painter(l.g, 24), haze = [36, 80, 86], fx = l.at(ch.fallsX);
        p.ridge(x => 480 - 270 * fbm(x * .0026, 23, 4), 0, l.w, VH, [224, 26, 72], { mist: [haze, .9, .12], dabs: 120, dabSize: 40, dabA: .08, edge: .1 });
        p.ridge(x => 530 - 190 * fbm(x * .004, 27, 4), 0, l.w, VH, [216, 24, 62], { mist: [haze, .8, .2], dabs: 140, dabSize: 36, dabA: .08, edge: .12 });
        p.shape([[fx - 250, 600], [fx - 210, 340], [fx - 120, 272], [fx - 30, 254], [fx + 44, 258], [fx + 150, 292], [fx + 240, 384], [fx + 290, 600]], [214, 18, 46], { dabs: 170, dabSize: 26, dir: 1.4, dabA: .17, j: 3, mist: [haze, .7, .5] });
        for (let i = 0; i < 26; i++) { const dx = p.rr(-200, 230); if (Math.abs(dx) < 44) continue; p.foliage(fx + dx, 262 + Math.abs(dx) * (dx > 0 ? .34 : .3) + p.rr(-8, 4), p.rr(18, 30), p.rr(12, 18), p.pick(aut), { n: 12, s: 6 }); }
        p.rect(fx - 34, 256, 68, 262, [200, 30, 94], { a: .92, edge: 0, j: 3 });
        for (let i = 0; i < 60; i++) p.dab(fx + p.rr(-32, 32), p.rr(262, 510), p.rr(1.2, 3), p.rr(14, 40), 0, [206, 44, 82], p.rr(.3, .6));
        for (let i = 0; i < 4; i++) p.cloud(fx + p.rr(-40, 40), 516 + i * 6, 280, [200, 30, 97], .5);
        ch._fx = fx;
      },
      () => {
        const l = L.layer('mid', .4), p = new Painter(l.g, 34), hill = x => 520 - 130 * fbm(x * .002, 41, 3);
        p.ridge(hill, 0, l.w, VH, [36, 44, 46], { dabs: 300, dabSize: 30, dabA: .12, edge: 0 });
        for (let row = 0; row < 3; row++) for (let x = p.rr(0, 30); x < l.w; x += p.rr(22, 44)) {
          const y = hill(x) + row * 44 - p.rr(-6, 22);
          if (row === 0 && Math.abs(x - l.at(2150) - 60) < 250) continue;
          if (p.r() < .13) pine(p, x, y + 30, p.rr(70, 110), [160, 28, 28]); else p.foliage(x, y, p.rr(28, 50), p.rr(20, 34), p.pick(aut), { light: 8 });
        }
        hazePass(l, [38, 80, 84], .3);
      },
      () => {
        const l = L.layer('near', .7), p = new Painter(l.g, 38), hill = x => 562 - 44 * fbm(x * .003, 47, 3);
        for (let x = 30; x < l.w; x += p.rr(110, 200)) {
          const k = p.r(), y = hill(x) + 8;
          if ((x > l.at(5000) && x < l.at(5560)) || Math.abs(x - 1790) < 270) continue;
          if (k < .16) pine(p, x, y, p.rr(200, 280), [158, 30, 26]);
          else if (k < .36) { for (let i = 0; i < 3; i++) birch(p, x + i * 26 + p.rr(-6, 6), y, p.rr(220, 300), [[46, 92, 62], [40, 90, 56]]); }
          else tree(p, x, y, p.rr(230, 320), null, { cols: [p.pick(aut), p.pick(aut)], rx: .28, ry: .18, trunk: [20, 30, 20] });
        }
        p.ridge(hill, 0, l.w, VH, [58, 40, 40], { grad: [[52, 48, 46], [30, 36, 26], .8], dabs: 500, dabSize: 26, dabA: .13, edge: .1 });
        scatter(p, hill, 0, l.w, -2, 40, 900, (x, y) => p.dab(x, y, p.rr(2, 5), p.rr(1.2, 2.6), p.rr(0, 3), p.pick(aut), .85));
        hazePass(l, [38, 80, 82], .12);
      },
      () => {
        const l = L.layer('ground', 1), p = new Painter(l.g, 46);
        p.rect(1850, 584, 500, 150, [202, 36, 56], { grad: [[200, 40, 62], [208, 40, 36], .8], dabs: 70, dabSize: 30, dabA: .14, edge: 0 });
        for (let i = 0; i < 9; i++) p.dab(p.rr(1940, 2260), p.rr(600, 700), p.rr(10, 22), p.rr(5, 9), 0, [210, 10, p.rr(40, 60)], 1);
        for (const x of [2820, 3940]) pine(p, x, T(x) + 6, p.rr(330, 380), [156, 30, 24]);
        for (let i = 0; i < 6; i++) { const x = 760 + i * 58 + p.rr(-10, 10); birch(p, x, T(x) + 5, p.rr(300, 400), [[46, 92, 62], [40, 90, 56], [30, 90, 56]]); }
        for (const x of [450, 1190, 1660, 2600, 4180, 4930]) tree(p, x, T(x) + 6, p.rr(330, 400), null, { cols: [p.pick(aut), p.pick(aut), p.pick(aut)], rx: .3, ry: .19, tw: .062, trunk: [20, 30, 18] });
        p.line(4990, T(4990) - 250, 4988, T(4990) - 62, 1.6, [36, 40, 60]); p.line(5030, T(4990) - 246, 5030, T(4990) - 62, 1.6, [36, 40, 60]); p.rect(4980, T(4990) - 64, 58, 8, wood, { j: 1 });
        signpost(p, 230, T(230), 'Autumn Falls · 1 mi');
        bridgeRail(p, T, 1850, 2350, wood, -36, true);
        fence(p, T, 2900, 4320, [30, 30, 62]);
        for (let i = 0; i < 30; i++) { const x = p.rr(2960, 3800); pumpkin(p, x, T(x) + p.rr(2, 8), p.rr(8, 22)); }
        scarecrow(p, 3660, T(3660));
        ch.platforms.forEach(pl => block(p, pl, T, 'hay'));
        p.line(4730, T(4730) + 3, 4730, T(4730) - 58, 5, wood); p.shape([[4712, T(4730) - 80], [4750, T(4730) - 80], [4752, T(4730) - 58], [4710, T(4730) - 58]], [8, 66, 46], { smooth: false, j: 1.5 }); p.line(4750, T(4730) - 74, 4750, T(4730) - 94, 2.2, [45, 85, 60]); p.rect(4748, T(4730) - 96, 12, 8, [45, 85, 60], { j: .5 });
        for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) p.dab(5050 + i * 15 + r * 7.5, T(5060) - 6 - r * 12, 7, 6.5, 0, p.jit([26, 45, 46], 3, 5, 8), 1);
        veniceLamp(p, 5010, T(5010), L, 1);
        cabin(p, 5132, T(5300) + 2, L);
        for (const sp of spansOf(ch)) {
          const n = sp[1] - sp[0];
          p.ridge(T, sp[0], sp[1], VH, [62, 38, 38], { grad: [[56, 46, 44], [32, 34, 20], .9], dabs: Math.round(n * .5), dabSize: 22, dabA: .16, edge: 0, step: 14 });
          strip(p, T, sp[0], sp[1], -2, 18, [34, 38, 64], { dabs: Math.round(n * .14), dabSize: 14, dabA: .22, dabL: 7 });
          scatter(p, T, sp[0], sp[1], -1, 150, Math.round(n * .55), (x, y) => p.dab(x, y, p.rr(2.5, 6), p.rr(1.4, 3), p.rr(0, 3), p.pick(aut), .88));
          scatter(p, T, sp[0], sp[1], 26, 150, Math.round(n * .03), (x, y) => grassTuft(p, x, y, p.rr(10, 22), [50, 45, 40], 5));
        }
        bankRocks(p, 1925, 592, 1); bankRocks(p, 2275, 592, -1);
        strip(p, T, 1850, 2350, -3, 12, [28, 44, 40], { dabs: 40, dabSize: 16, dabA: .2 });
        for (let x = 1935; x <= 2270; x += 82) p.line(x, T(x) + 11, x, 640 + p.rr(0, 30), 8, [26, 38, 26]);
      },
      () => {
        L.sprite(1830, 440, 540, 190, 1, g => bridgeRail(new Painter(g, 47), T, 1850, 2350, [26, 42, 38], -26, false));
        for (const X of [300, 1400, 2700, 3900, 4700]) {
          const cx = L.fgx(X);
          L.sprite(cx - 300, -10, 600, 300, 1.3, g => {
            const p = new Painter(g, 70 + X), d = p.r() < .5 ? 1 : -1;
            p.curve([[cx - 290 * d, -10], [cx - 60 * d, 70], [cx + 190 * d, 60]], 13, [18, 30, 14]); p.curve([[cx - 40 * d, 60], [cx + 60 * d, 130], [cx + 120 * d, 180]], 6, [18, 30, 14]);
            for (let i = 0; i < 7; i++) p.foliage(cx + d * p.rr(-250, 220), p.rr(10, 150), p.rr(50, 90), p.rr(30, 50), p.pick([[16, 84, 44], [28, 90, 48], [8, 72, 38]]), { light: 10, dark: 14 });
          });
        }
        for (const X of [800, 2000, 3300, 5300]) {
          const cx = L.fgx(X);
          L.sprite(cx - 160, 610, 320, 120, 1.3, g => { const p = new Painter(g, X); for (let i = 0; i < 9; i++) grassTuft(p, cx + p.rr(-130, 130), 735, p.rr(50, 100), [40, 40, 24], 7); p.speckle(cx - 130, 660, 260, 50, [22, 88, 50], 16, 5, .9); });
        }
      },
    ];
  },
  live(name, g, t, G, ox) {
    if (name === 'far') {
      const fx = this._fx; g.save(); g.lineCap = 'round';
      for (let i = 0; i < 30; i++) {
        const x = fx - 31 + hash(i * 1.7) * 62, y = 258 + ((t * 130 * (.7 + hash(i + 9) * .6) + hash(i * 3.3) * 252) % 252), len = 12 + hash(i * 5) * 22;
        g.strokeStyle = `rgba(255,255,255,${.25 + hash(i * 2.1) * .5})`; g.lineWidth = 1.5 + hash(i) * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, Math.min(516, y + len)); g.stroke();
      }
      for (let i = 0; i < 6; i++) { const a = .5 + .5 * Math.sin(t * 1.3 + i * 1.4); g.fillStyle = `rgba(255,255,255,${.1 + a * .12})`; g.beginPath(); g.ellipse(fx + (i - 2.5) * 22, 516 - a * 8, 30 + a * 10, 14, 0, 0, TAU); g.fill(); }
      g.restore();
    } else if (name === 'ground') {
      drawWater(g, 1925, 2275, 592, 720, t, [195, 60, 94], 4, 1.3, ox, ox + VW);
      const sx = 5391, sy = this.terrain(5300) - 338;
      for (let i = 0; i < 8; i++) { const age = (t * .16 + i / 8) % 1; g.fillStyle = `hsla(30,25%,92%,${(1 - age) * .42 * Math.min(1, age * 8)})`; g.beginPath(); g.arc(sx + age * 70 + Math.sin(t * .8 + i * 2) * 8 * age, sy - age * 170, 9 + age * 30, 0, TAU); g.fill(); }
    } else if (name === 'sky') {
      const bx = ((t * 16) % (VW + 500)) - 250; g.strokeStyle = 'rgba(60,45,50,.55)'; g.lineWidth = 1.6; g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const k = Math.abs(i - 3), x = bx - k * 22, y = 150 + (i - 3) * 9 + k * 3, f = Math.sin(t * 6 + i) * 3; g.beginPath(); g.moveTo(x - 6, y - f); g.lineTo(x, y); g.lineTo(x + 6, y - f); g.stroke(); }
    }
  },
});
