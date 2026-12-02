'use strict';
/* ------------------------------------------------------------------
   kyoto_art.js — Kyoto built from painted sprites (art/kyoto).
   Same world as the code-painted chapter: same terrain line, parallax
   factors, platforms, keepsakes and prop positions. Each paint step
   uses sprites when they exist and falls back to the v1 step (or the
   v1 prop) when they do not.
   Every number that places a sprite is in KyotoArt.C.
   ------------------------------------------------------------------ */
const KyotoArt = {
  C: {
    // bands: tile = width of one repeat on the page, top = y of the strip's top edge, haze = warm veil over the layer
    far: { tile: 1100, top: 205, haze: 0 },
    mid: { tile: 1000, top: 300, haze: .1, pagoda: { X: 2380, base: 425, h: 270 } },
    near: { tile: 860, top: 372, haze: .04, houseH: 185, houseBase: 578, bambooBase: 584 },
    ground: { tile: 760, surf: .05 },                      // surf: the walking line, as a share of the strip's height below its top edge
    trees: { xs: [240, 1630, 2560, 3830, 5180], h: [350, 410], sink: 10 },
    torii: { h: 240, dx: 6, sink: 30, front: [.55, .42, .88, 1] },   // front: the part of the gate (near pillar) redrawn over the characters
    toro: { h: 96, sink: 3, glow: .7 },
    post: { h: 168, ax: .2, sink: 2, glow: [.62, .8] },   // glow: where the lantern is inside the sprite (from its left, from its bottom)
    rail: { h: 44, back: -40, front: -30 },
    deck: { top: -5 },
    block: { over: 5 },
    sign: { h: 104, sink: 4, text: [.5, .83] },
    fg: { branch: [360, 1500, 2950, 3700, 5050], bamboo: [4350, 4700], grass: [900, 2300] },
  },

  steps(ch, L, v1) {
    const S = n => Art.get('kyoto', n);
    if (!S('ground') && !S('sky')) return v1;
    Art.on = 'kyoto';
    const C = this.C, T = x => ch.terrain(x), haze = (l, a) => a && hazePass(l, [25, 60, 88], a);
    const sky = () => {
      const s = L.sky(), im = S('sky'), k = Math.max(VW / im.w, VH / im.h);
      s.g.drawImage(im.img, (VW - im.w * k) / 2, (VH - im.h * k) / 2, im.w * k, im.h * k);
    };
    const far = () => { const l = L.layer('far', .15); sprBand(l.g, S('far'), l.w, C.far.top, C.far.tile); haze(l, C.far.haze); };
    const mid = () => {
      const l = L.layer('mid', .4), pg = C.mid.pagoda;
      if (S('pagoda')) sprPut(l.g, S('pagoda'), l.at(pg.X), pg.base, pg.h);
      sprBand(l.g, S('mid'), l.w, C.mid.top, C.mid.tile); haze(l, C.mid.haze);
    };
    const near = () => {
      const l = L.layer('near', .7), r = mulberry(37), N = C.near, rr = (a, b) => a + r() * (b - a);
      sprBand(l.g, S('near'), l.w, N.top, N.tile);
      const houses = ['machiya_1', 'machiya_2', 'machiya_3'].map(S).filter(Boolean);
      if (houses.length) for (let x = l.at(2650), i = 0; x < l.at(3780) - 120; i++) { const s = houses[i % houses.length], h = N.houseH * rr(.9, 1.08), w = h * s.w / s.h; sprPut(l.g, s, x + w / 2, N.houseBase, h); x += w + rr(-6, 14); }
      if (S('bamboo')) for (let x = l.at(3880); x < l.at(4980); x += rr(46, 86)) sprPut(l.g, S('bamboo'), x, N.bambooBase, rr(330, 470), { flip: r() < .5 });
      haze(l, N.haze);
    };
    const ground = () => {
      const l = L.layer('ground', 1), g = l.g, p = new Painter(g, 41), r = mulberry(41), red = [8, 78, 50];
      // the pond under the bridge stays painted in code, like the live water and the koi on top of it
      p.rect(1900, 582, 520, 150, [178, 32, 58], { dabs: 70, dabSize: 30, dabA: .14, edge: 0 });
      for (let i = 0; i < 12; i++) { const x = p.rr(1990, 2330), y = p.rr(610, 705); p.dab(x, y, p.rr(9, 15), p.rr(3.4, 5), 0, p.jit([125, 40, 44]), .92); if (i % 3 === 0) p.dab(x + 3, y - 3, 3.4, 3, 0, [340, 80, 86], 1); }
      const cherry = [S('cherry_1'), S('cherry_2')].filter(Boolean);
      C.trees.xs.forEach((x, i) => {
        if (cherry.length) sprPut(g, cherry[i % cherry.length], x, T(x) + C.trees.sink, lerp(C.trees.h[0], C.trees.h[1], r()), { flip: r() < .5 });
        else tree(p, x, T(x) + 6, p.rr(310, 370), null, { cols: [[346, 72, 85], [340, 65, 81], [352, 75, 89]], rx: .3, ry: .19, tw: .06 });
      });
      for (let x = 700; x <= 1390; x += 115) { if (S('torii')) sprPut(g, S('torii'), x + C.torii.dx, T(x) + C.torii.sink, C.torii.h); else torii(p, x, T(x), 215, 'back'); }
      for (const x of [430, 1740, 2640, 3990, 4900]) {
        if (S('toro')) sprPut(g, S('toro'), x, T(x) + C.toro.sink, C.toro.h); else toro(p, x, T(x) + 3, 78);
        L.glow(x, T(x) - C.toro.h * C.toro.glow, 52, [40, 100, 72], .42, 1);
      }
      for (let x = 2790; x <= 3720; x += 232) {
        const s = S('lantern_post'), P = C.post;
        if (s) { const w = P.h * s.w / s.h; sprPut(g, s, x, T(x) + P.sink, P.h, { ax: P.ax }); L.glow(x + w * (P.glow[0] - P.ax), T(x) + P.sink - P.h * P.glow[1], 72, [28, 100, 68], .4, 1); }
        else { p.line(x, T(x) + 2, x, T(x) - 152, 4.5, [20, 25, 18]); p.line(x - 2, T(x) - 150, x + 26, T(x) - 150, 3.4, [20, 25, 18]); paperLantern(p, x + 24, T(x) - 126, L, 1); }
      }
      if (S('rail')) sprWarp(g, S('rail'), T, 1900, 2420, C.rail.back, C.rail.h, { dark: true }); else bridgeRail(p, T, 1900, 2420, red, -36, true);
      for (const pl of ch.platforms) {
        const s = S('stone_block'), y = T(pl.x + pl.w / 2);
        if (s) g.drawImage(s.img, pl.x - 3, y - pl.h - C.block.over, pl.w + 6, pl.h + 10 + C.block.over); else block(p, pl, T, 'stone');
      }
      if (S('signpost')) {
        const s = S('signpost'), G2 = C.sign, w = G2.h * s.w / s.h, y = T(5480) + G2.sink;
        sprPut(g, s, 5480, y, G2.h); g.fillStyle = hsl([24, 40, 22]); g.font = 'italic 15px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('Venice  →', 5480 + w * (G2.text[0] - .5) - 4, y - G2.h * G2.text[1]); g.textBaseline = 'alphabetic';
      } else signpost(p, 5480, T(5480), 'Venice  →');
      const gs = S('ground');
      for (const sp of spansOf(ch)) {
        if (gs) { const h = C.ground.tile * gs.h / gs.w; sprWarp(g, gs, T, sp[0], sp[1], -h * C.ground.surf, h, { tile: C.ground.tile, fill: true }); }
        else p.ridge(T, sp[0], sp[1], VH, [112, 28, 40], { grad: [[98, 34, 46], [135, 26, 24], .9], dabs: Math.round((sp[1] - sp[0]) * .5), dabSize: 22, dabA: .16, edge: 0, step: 14 });
      }
      bankRocks(p, 1975, 590, 1); bankRocks(p, 2345, 590, -1);
      if (S('deck')) { const s = S('deck'); sprWarp(g, s, T, 1900, 2420, C.deck.top, 520 * s.h / s.w); }
      else { strip(p, T, 1900, 2420, -3, 12, [10, 55, 36], { dabs: 40, dabSize: 16, dabA: .2 }); for (let x = 1990; x <= 2340; x += 86) p.line(x, T(x) + 11, x, 640 + p.rr(0, 30), 8, [10, 48, 28]); }
    };
    const front = () => {
      if (!['torii', 'rail', 'fg_branch', 'fg_bamboo', 'fg_grass'].some(S)) return v1[5]();
      L.sprite(620, 200, 900, 440, 1, g => {
        for (let x = 700; x <= 1390; x += 115) { if (S('torii')) sprPut(g, S('torii'), x + C.torii.dx, T(x) + C.torii.sink, C.torii.h, { crop: C.torii.front }); else torii(new Painter(g, 43 + x), x, T(x), 215, 'front'); }
      });
      L.sprite(1880, 400, 560, 230, 1, g => { if (S('rail')) sprWarp(g, S('rail'), T, 1900, 2420, C.rail.front, C.rail.h + 4); else bridgeRail(new Painter(g, 44), T, 1900, 2420, [8, 78, 50], -26, false); });
      const fb = S('fg_branch'), fbam = S('fg_bamboo'), fgr = S('fg_grass');
      // the branch is turned so that its sawn-off end is above the top of the page
      if (fb) C.fg.branch.forEach((X, i) => { const cx = L.fgx(X), d = i % 2 ? -1 : 1; L.sprite(cx - 320, -10, 640, 450, 1.3, g => { g.translate(cx, 105); g.scale(d, 1); g.rotate(.6); sprPut(g, fb, 0, 0, 370, { ay: .5 }); }); });
      if (fbam) for (const X of C.fg.bamboo) { const cx = L.fgx(X); L.sprite(cx - 100, -20, 200, 780, 1.3, g => sprPut(g, fbam, cx, 770, 800)); }
      if (fgr) for (const X of C.fg.grass) { const cx = L.fgx(X); L.sprite(cx - 190, 590, 380, 140, 1.3, g => sprFit(g, fgr, cx - 190, 590, 380, 150)); }
    };
    const need = ['sky', 'far', 'mid', 'near'], mine = [sky, far, mid, near, ground, front];
    return mine.map((f, i) => (i < 4 && !S(need[i])) ? v1[i] : f);
  },
};
