'use strict';
/* ------------------------------------------------------------------
   game.js — the page-turner: input, the gentle physics, the dog's
   small brain, the camera, and the order things are painted in.
   ------------------------------------------------------------------ */
(() => {
  const cv = document.getElementById('c'), g = cv.getContext('2d');
  const RS = (window.devicePixelRatio || 1) >= 1.5 ? 1.5 : 1;       // resolution of the pre-painted layers
  let SC = 1, last = 0;
  const paperPat = g.createPattern(makePaper(), 'repeat'), frameC = makeFrame(RS);
  const CREAM = [42, 46, 91], INK = [24, 32, 20];
  const G = {
    state: 'title', t: 0, st: 0, chIdx: 0, ch: null, L: null, cam: 0, kid: null, dog: null, keeps: [], plats: [], ferries: [],
    sparks: [], motes: [], birds: [], flies: [], say: null, sayQ: [], lineIdx: 0, fade: 0, steps: [], stepI: 0,
    keys: {}, ending: 0, found: {}, card: null, hintT: 0, flutterT: 0,
  };
  window.G = G;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = innerWidth * .985, h = w * 9 / 16;
    if (h > innerHeight * .985) { h = innerHeight * .985; w = h * 16 / 9; }
    cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(h) + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); SC = cv.width / VW;
  }
  addEventListener('resize', resize); resize();

  /* ---------- layers for one chapter ---------- */
  function makeL(ch) {
    const L = { layers: [], sprites: [], glows: [], skyC: null };
    L.sky = () => { const c = makeCanvas(VW, VH, RS); L.skyC = c; return { g: c.getContext('2d'), w: VW }; };
    L.layer = (name, f) => { const w = VW + (ch.worldW - VW) * f, c = makeCanvas(w, VH, RS), o = { name, f, c, g: c.getContext('2d'), w, at: X => VW / 2 + (X - VW / 2) * f }; L.layers.push(o); return o; };
    L.sprite = (x, y, w, h, f, fn) => { const c = makeCanvas(w, h, RS), sg = c.getContext('2d'); if (f > 1) sg.filter = 'blur(1.2px)'; sg.translate(-x, -y); fn(sg); L.sprites.push({ c, x, y, w, h, f }); };
    L.glow = (x, y, r, c, a, f) => L.glows.push({ x, y, r, c, a, f: f || 1 });
    L.fgx = X => VW / 2 + (X - VW / 2) * 1.3;
    return L;
  }
  function freeL(L) { if (!L) return; for (const l of L.layers) l.c.width = l.c.height = 0; for (const s of L.sprites) s.c.width = s.c.height = 0; if (L.skyC) L.skyC.width = 0; }

  function makeCard(ch) {
    const c = makeCanvas(620, 170, RS), p = new Painter(c.getContext('2d'), ch.name.length * 7);
    ch.card.forEach((col, i) => { for (let k = 0; k < 26; k++) p.dab(310 + p.rr(-150, 150) + (i - 1) * 70, 85 + p.rr(-34, 34) + (i - 1) * 12, p.rr(50, 120), p.rr(5, 16), p.rr(-.12, .08), p.jit(col, 6, 8, 8), p.rr(.12, .4)); });
    return c;
  }
  function makeTitle() {
    const c = makeCanvas(VW, VH, RS), g2 = c.getContext('2d'), p = new Painter(g2, 5);
    p.wash(0, 0, VW, VH, [[0, [214, 40, 74]], [.4, [36, 72, 86]], [.7, [20, 82, 80]], [1, [350, 60, 84]]]);
    p.glow(820, 420, 440, [44, 100, 84], .6); p.dab(820, 420, 70, 70, 0, [48, 100, 95], .95);
    for (let i = 0; i < 9; i++) p.cloud(p.rr(0, VW), p.rr(60, 300), p.rr(160, 360), p.pick([[30, 80, 94], [350, 70, 88]]), .22);
    p.ridge(x => 480 - 170 * fbm(x * .003, 3, 3), 0, VW, VH, [250, 24, 72], { mist: [[24, 70, 88], .85, .15] });
    p.ridge(x => 550 - 120 * fbm(x * .004, 8, 3), 0, VW, VH, [165, 22, 54], { mist: [[30, 60, 82], .5, .3], dabs: 200, dabSize: 30 });
    const hill = x => 640 - 90 * Math.sin(clamp((x + 100) / 1300, 0, 1) * Math.PI) + Math.sin(x * .01) * 4;
    p.rect(1010, 468, 44, 30, [22, 42, 36]); p.shape([[1002, 470], [1032, 446], [1062, 470]], [10, 42, 30]); p.dab(1026, 486, 5, 6, 0, [42, 96, 72], 1); p.glow(1026, 486, 46, [40, 100, 66], .6);
    tree(p, 1130, hill(1130) + 8, 330, null, { cols: [[24, 88, 54], [38, 92, 58], [10, 74, 46]], rx: .3, ry: .19 });
    tree(p, 140, hill(140) + 8, 300, null, { cols: [[346, 72, 85], [340, 65, 81]], rx: .3, ry: .19 });
    p.ridge(hill, 0, VW, VH, [108, 30, 38], { grad: [[92, 38, 46], [130, 28, 22], .9], dabs: 400, dabSize: 26, dabA: .14 });
    const path = [[420, 740], [560, 660], [470, 610], [640, 575], [760, 556]];
    for (let i = 0; i < path.length - 1; i++) p.line(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], 46 - i * 11, [38, 36, 76], .8, 4);
    scatter(p, hill, 0, VW, 4, 120, 260, (x, y) => p.dab(x, y, p.rr(2, 5), p.rr(1, 2.4), p.rr(0, 3), p.pick([[346, 72, 85], [44, 90, 62], [24, 88, 56]]), .8));
    drawShadow(g2, 566, hill(566), 26, .2); drawShadow(g2, 650, hill(650), 30, .2);
    drawDog(g2, { x: 650, y: hill(650), vx: 0, face: 1, phase: 0, onGround: true, sit: 1, nose: 0, happy: 0 }, 0);
    drawKid(g2, { x: 566, y: hill(566), vx: 0, vy: 0, face: 1, phase: 0, onGround: true, pet: 0, scale: 1.15, blinkOff: 1 }, 0);
    return c;
  }
  const titleC = makeTitle();

  /* ---------- chapter lifecycle ---------- */
  function startChapter(i) {
    freeL(G.L);
    const ch = CHAPTERS[i], T = x => ch.terrain(x);
    Object.assign(G, { chIdx: i, ch, L: makeL(ch), state: 'card', st: 0, stepI: 0, birds: [], flies: [], sparks: [], cam: 0, lineIdx: 0, say: null, sayQ: [], ending: 0, fade: 0, hintT: 0 });
    G.steps = null; Art.on = false; G.card = makeCard(ch); ch.init(G); G.found[ch.id] = 0;
    G.keeps = ch.keeps.map((k, j) => ({ x: k.x, dy: k.dy, hidden: !!k.buried, got: false, pop: 0, seed: j * 1.7 }));
    G.plats = ch.platforms.map(p => ({ x: p.x, w: p.w, y: T(p.x + p.w / 2) - p.h }));
    G.ferries = ch.ferries.map(f => ({ x0: f.x0, x1: f.x1, gx: f.x0 + 54, y: T(f.x0 - 10) - 3, v: 0, side: -1, aboard: false, moving: false }));
    G.kid = { scale: 1.2, x: 130, y: T(130), vx: 0, vy: 0, face: 1, phase: 0, onGround: true, plat: null, pet: 0, lastStep: 0 };
    G.dog = { scale: 1.2, x: 60, y: T(60), vx: 0, vy: 0, face: 1, phase: 0, onGround: true, sit: 0, nose: 0, happy: 0, state: 'follow', digT: 0, digK: null, digging: false, ahead: 0, nextAhead: 6, idleT: 0 };
    const r = mulberry(i + 3); G.motes = [];
    for (let k = 0; k < ch.mote.n; k++) G.motes.push({ x: r() * VW, y: r() * VH, rot: r() * 6, vr: (r() - .5) * 4, s: 3 + r() * 4, v: r(), a: .5 + r() * .5, depth: .5 + r() * .9, seed: r() * 9 });
    Sound.setMusic(ch.id); Sound.setAmb(ch.amb); Sound.sfx.page();
  }
  function say(text) { G.sayQ.push(text); }
  function spark(x, y, n, c, kind, sp) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (sp || 90) * (.3 + Math.random()); G.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === 'heart' ? 50 : 30), life: 0, max: .7 + Math.random() * .7, c, kind: kind || 'dot', s: 2 + Math.random() * 3 }); }
  }

  /* ---------- update ---------- */
  function ferryClamp(x, nx, pad0, pad1) {
    for (const f of G.ferries) {
      const fl = f.gx - 60 + pad0, fr = f.gx + 72 + pad1, inside = x > f.x0 && x < f.x1;
      if (inside) nx = clamp(nx, fl <= f.x0 + 2 ? -1e9 : fl, fr >= f.x1 - 2 ? 1e9 : fr);
      else if (nx > f.x0 && nx < f.x1 && (nx < fl || nx > fr)) nx = x <= f.x0 ? f.x0 : f.x1;
    }
    return nx;
  }
  function update(dt) {
    const ch = G.ch, k = G.kid, d = G.dog, K = G.keys, T = x => ch.terrain(x);
    let dir = 0;
    if (G.state === 'play' && !G.ending) { if (K.left) dir -= 1; if (K.right) dir += 1; }
    if (G.state === 'out' && !ch.final) dir = 1;
    k.vx += (dir * 215 - k.vx) * Math.min(1, dt * (dir ? 7 : 10)); if (Math.abs(k.vx) < 2) k.vx = 0;
    if (dir) k.face = dir;
    if (K.jump && k.onGround && G.state === 'play' && !G.ending) {
      k.vy = -565; k.onGround = false; k.plat = null; Sound.sfx.jump();
      if (d.onGround && d.state === 'follow' && Math.random() < .6) { d.vy = -360; d.onGround = false; }
    }
    K.jump = false;
    let nx = clamp(ferryClamp(k.x, k.x + k.vx * dt, 0, 0), 40, ch.worldW - 40);
    // the gondola
    for (const f of G.ferries) {
      const mid = (f.x0 + f.x1) / 2, on = nx > f.x0 && nx < f.x1, dogOn = d.x > f.x0 && d.x < f.x1;
      if (on && !f.aboard) f.side = nx < mid ? 1 : -1;
      f.aboard = on;
      if (!on) f.side = nx < mid ? -1 : 1;
      const dock = f.side < 0 ? f.x0 + 54 : f.x1 - 66, wait = on && !dogOn;
      const want = wait ? 0 : clamp((dock - f.gx) * 1.4, -105, 105);
      f.v += (want - f.v) * Math.min(1, dt * 1.8);
      let dx = f.v * dt; if (Math.abs(dock - f.gx) < Math.abs(dx) + .3 && !wait) { dx = dock - f.gx; f.v = 0; }
      f.moving = Math.abs(f.v) > 6; f.gx += dx;
      if (on) nx += dx; if (dogOn) d.x += dx;
      if (f.moving && !f.wasMoving) Sound.sfx.splash(); f.wasMoving = f.moving;
    }
    k.x = nx;
    const gy = T(k.x);
    if (k.onGround) {
      if (k.plat && (k.x < k.plat.x - 6 || k.x > k.plat.x + k.plat.w + 6)) { k.plat = null; k.onGround = false; k.vy = 0; }
      else k.y = k.plat ? k.plat.y : gy;
    }
    if (!k.onGround) {
      k.vy += 1250 * dt; const ny = k.y + k.vy * dt; let landed = false;
      if (k.vy > 0) for (const pl of G.plats) if (k.y <= pl.y + 2 && ny >= pl.y && k.x > pl.x - 4 && k.x < pl.x + pl.w + 4) { k.y = pl.y; k.plat = pl; landed = true; }
      if (!landed && ny >= gy) { k.y = gy; landed = true; }
      if (landed) { k.onGround = true; if (k.vy > 200) Sound.sfx.land(); k.vy = 0; } else k.y = ny;
    }
    k.phase += Math.abs(k.vx) * dt * .044;
    if (k.onGround && Math.abs(k.vx) > 40 && Math.floor(k.phase / Math.PI) !== k.lastStep) { k.lastStep = Math.floor(k.phase / Math.PI); Sound.sfx.step(k.plat ? 'wood' : G.ferries.some(f => f.aboard) ? 'wood' : ch.surface(k.x)); }
    k.pet = Math.max(0, k.pet - dt);

    // keepsakes
    for (const ks of G.keeps) {
      if (ks.pop > 0) ks.pop = Math.max(0, ks.pop - dt * 1.6);
      if (ks.got || ks.hidden) continue;
      const ky = T(ks.x) + ks.dy;
      if (Math.abs(k.x - ks.x) < 36 && Math.abs(k.y - 54 - ky) < 62) {
        ks.got = true; G.found[ch.id]++; Sound.sfx.collect(G.found[ch.id]); spark(ks.x, ky, 16, [48, 100, 80], 'dot', 150);
      }
    }
    if (G.lineIdx < ch.lines.length && k.x > ch.lines[G.lineIdx].x) say(ch.lines[G.lineIdx++].text);
    if (!G.say && G.sayQ.length) { const text = G.sayQ.shift(); G.say = { text, t: 0, dur: 3.4 + text.length * .06 }; }
    if (G.say) { G.say.t += dt; if (G.sayQ.length && G.say.t < G.say.dur - .6) G.say.t = G.say.dur - .6; if (G.say.t > G.say.dur) G.say = null; }

    if (K.pet) {
      K.pet = false;
      if (G.state === 'play' && Math.abs(k.x - d.x) < 96 && d.state !== 'dig') {
        k.pet = 1.2; d.happy = 2.4; k.face = d.x > k.x ? 1 : -1; Sound.sfx.pet(); spark(d.x, d.y - 62, 5, [350, 80, 66], 'heart', 40);
      } else if (G.state === 'play') { Sound.sfx.bark(); d.happy = 1; d.ahead = 0; }
    }
    updateDog(dt);

    // birds scatter when you come close
    G.flutterT -= dt;
    for (const b of G.birds) {
      if (!b.fly && (Math.abs(b.x - k.x) < 120 || Math.abs(b.x - d.x) < 90)) {
        b.fly = true; b.vx = (b.x > k.x ? 1 : -1) * (120 + Math.random() * 140); b.vy = -(150 + Math.random() * 130); b.face = b.vx > 0 ? 1 : -1;
        if (G.flutterT < 0) { Sound.sfx.flutter(); G.flutterT = .25; }
      }
      if (b.fly) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 30 * dt; }
    }
    G.birds = G.birds.filter(b => b.y > -60);
    for (const s of G.sparks) { s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += (s.kind === 'heart' ? -20 : 160) * dt; s.vx *= 1 - dt * 2; }
    G.sparks = G.sparks.filter(s => s.life < s.max);

    const camT = clamp(k.x - VW * .42 + k.face * 70, 0, ch.worldW - VW), oc = G.cam;
    G.cam += (camT - G.cam) * Math.min(1, dt * 2.6);
    const dc = G.cam - oc, mo = ch.mote;
    for (const m of G.motes) {
      m.x += mo.vx * (.5 + m.v) * dt - dc * m.depth + Math.sin(G.t * .9 + m.seed) * 14 * dt; m.y += mo.vy * (.5 + m.v) * dt + Math.cos(G.t * 1.3 + m.seed) * 10 * dt; m.rot += m.vr * dt;
      if (m.x < -30) m.x += VW + 60; if (m.x > VW + 30) m.x -= VW + 60; if (m.y > VH + 20) m.y -= VH + 40; if (m.y < -20) m.y += VH + 40;
    }
    if (ch.fallsX) Sound.falls(.11 * clamp(1 - Math.abs(k.x - 2100) / 1700, 0, 1));

    if (G.state === 'play') {
      G.hintT += dt;
      if (!ch.final && k.x > ch.worldW - 120) { G.state = 'out'; G.st = 0; }
      if (ch.final && !G.ending && k.x >= ch.endX) { G.ending = .001; G.sayQ.length = 0; G.say = null; }
      if (G.ending) {
        G.ending += dt;
        if (G.ending > 1.4 && G.ending - dt <= 1.4) { Sound.sfx.bark(); d.happy = 6; spark(d.x, d.y - 52, 8, [350, 80, 66], 'heart', 50); Sound.sfx.collect(3); }
        if (G.ending > 7.5) { G.state = 'out'; G.st = 0; }
      }
    }
  }
  function updateDog(dt) {
    const d = G.dog, k = G.kid, ch = G.ch, T = x => ch.terrain(x);
    d.happy = Math.max(0, d.happy - dt);
    if (d.state === 'follow' && !G.ending) for (const ks of G.keeps) if (ks.hidden && Math.abs(ks.x - k.x) < 300) { d.state = 'dig'; d.digK = ks; d.digT = 0; Sound.sfx.bark(); }
    let tx;
    if (d.state === 'dig') {
      tx = d.digK.x - 16;
      if (Math.abs(tx - d.x) < 12) {
        d.digging = true; d.face = 1; d.digT += dt;
        if (Math.random() < dt * 10) { Sound.sfx.dig(); spark(d.x + 26, d.y - 4, 2, [28, 40, 40], 'dirt', 110); }
        if (d.digT > 1.9) { d.digK.hidden = false; d.digK.pop = 1; d.state = 'follow'; d.digging = false; d.happy = 1.6; Sound.sfx.bark(); spark(d.digK.x, T(d.digK.x) - 10, 10, [48, 100, 80], 'dot', 120); }
      } else d.digging = false;
    } else {
      if (Math.abs(k.vx) > 60) d.nextAhead -= dt; d.ahead -= dt;
      if (d.nextAhead < 0) { d.ahead = 1.7; d.nextAhead = 5 + Math.random() * 7; }
      tx = k.x + (d.ahead > 0 && Math.abs(k.vx) > 60 ? k.face * 130 : -k.face * 74);
      if (G.ending) tx = ch.endX + 52;
      if (G.ferries.some(f => f.aboard)) tx = k.x - 34;
    }
    const dx = tx - d.x; let tv = Math.abs(dx) > 14 ? clamp(dx * 3.2, -320, 320) : 0; if (d.digging) tv = 0;
    d.vx += (tv - d.vx) * Math.min(1, dt * 8);
    if (Math.abs(d.vx) > 10) d.face = d.vx > 0 ? 1 : -1; else if (d.state !== 'dig') d.face = k.x >= d.x ? 1 : -1;
    d.x = ferryClamp(d.x, d.x + d.vx * dt, 6, -8);
    if (Math.abs(d.vx) > 10 && Math.abs(tx - d.x) > 20 && Math.abs(d.x - (d.px || 0)) < .01) d.vx = 0;     // waiting at the water's edge
    d.px = d.x; d.phase += Math.abs(d.vx) * dt * .06;
    const gy = T(d.x);
    if (d.onGround) d.y = gy; else { d.vy += 1250 * dt; d.y += d.vy * dt; if (d.y >= gy) { d.y = gy; d.onGround = true; } }
    const idle = Math.abs(d.vx) < 6 && Math.abs(k.vx) < 6 && d.state === 'follow';
    d.idleT = idle ? d.idleT + dt : 0;
    d.sit += (((d.idleT > 1 || (d.happy > 0 && idle)) ? 1 : 0) - d.sit) * Math.min(1, dt * 7);
    d.nose += ((d.digging ? 1 : 0) - d.nose) * Math.min(1, dt * 8);
  }

  /* ---------- draw ---------- */
  function pill(x, y, w, h, a) {
    g.fillStyle = hsl(CREAM, a); g.beginPath();
    g.moveTo(x + h / 2, y); g.lineTo(x + w - h / 2, y); g.arc(x + w - h / 2, y + h / 2, h / 2, -Math.PI / 2, Math.PI / 2); g.lineTo(x + h / 2, y + h); g.arc(x + h / 2, y + h / 2, h / 2, Math.PI / 2, Math.PI * 1.5); g.fill();
  }
  function paperOver() { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = paperPat; g.fillRect(0, 0, VW, VH); g.restore(); }
  function drawScene() {
    const ch = G.ch, L = G.L, t = G.t, cam = G.cam, k = G.kid, d = G.dog, T = x => ch.terrain(x);
    g.drawImage(L.skyC, 0, 0, VW, VH);
    ch.live('sky', g, t, G, 0);
    for (const l of L.layers) {
      const ox = cam * l.f;
      g.drawImage(l.c, ox * RS, 0, VW * RS, VH * RS, 0, 0, VW, VH);
      g.save(); g.translate(-ox, 0);
      ch.live(l.name, g, t, G, ox);
      g.globalCompositeOperation = 'screen';
      L.glows.forEach((gl, i) => {
        if (Math.abs(gl.f - l.f) > .01 || gl.x < ox - gl.r || gl.x > ox + VW + gl.r) return;
        const fl = .82 + .18 * Math.sin(t * 5.3 + i * 2.1) * Math.sin(t * 3.1 + i), rg = g.createRadialGradient(gl.x, gl.y, 0, gl.x, gl.y, gl.r);
        rg.addColorStop(0, hsl(gl.c, gl.a * fl)); rg.addColorStop(1, hsl(gl.c, 0)); g.fillStyle = rg; g.fillRect(gl.x - gl.r, gl.y - gl.r, gl.r * 2, gl.r * 2);
      });
      g.restore();
    }
    g.save(); g.translate(-cam, 0);
    for (const f of G.ferries) drawGondola(g, f, t);
    for (const ks of G.keeps) {
      if (ks.got || ks.hidden) continue;
      const x = ks.x, y = T(ks.x) + ks.dy + Math.sin(t * 1.7 + ks.seed) * 6 - ks.pop * ks.pop * 30;
      if (x < cam - 60 || x > cam + VW + 60) continue;
      g.save(); g.globalCompositeOperation = 'screen';
      const r = 44 + Math.sin(t * 2.3 + ks.seed) * 6, rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'hsla(46,100%,78%,.6)'); rg.addColorStop(1, 'hsla(46,100%,78%,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
      g.restore();
      drawKeep(g, ch.keep, x, y, 1.05, t + ks.seed);
    }
    for (const b of G.birds) drawPigeon(g, b, t);
    const fb = G.ferries.some(f => f.aboard) ? Math.sin(t * 1.4) * 1.5 : 0;
    const under = k.plat ? k.plat.y : T(k.x), hgt = clamp((under - k.y) / 160, 0, 1);
    drawShadow(g, d.x, T(d.x) + fb, 29, .2); drawShadow(g, k.x, under + fb, 24 * (1 - hgt * .5), .22 * (1 - hgt * .6));
    const kd = Object.assign({}, k, { y: k.y + fb }), dd = Object.assign({}, d, { y: d.y + fb });
    if (d.x < k.x) { drawDog(g, dd, t); drawKid(g, kd, t); } else { drawKid(g, kd, t); drawDog(g, dd, t); }
    for (const s of G.sparks) {
      const a = 1 - s.life / s.max;
      if (s.kind === 'heart') {
        g.fillStyle = hsl(s.c, a); const z = s.s * 1.5; g.beginPath(); g.moveTo(s.x, s.y + z); g.bezierCurveTo(s.x - z * 2, s.y - z * .4, s.x - z * .8, s.y - z * 1.6, s.x, s.y - z * .5); g.bezierCurveTo(s.x + z * .8, s.y - z * 1.6, s.x + z * 2, s.y - z * .4, s.x, s.y + z); g.fill();
      } else { g.fillStyle = hsl(s.c, a); g.beginPath(); g.arc(s.x, s.y, s.s * (s.kind === 'dirt' ? 1 : a), 0, TAU); g.fill(); }
    }
    for (const s of L.sprites) if (s.f === 1 && s.x < cam + VW && s.x + s.w > cam) g.drawImage(s.c, s.x, s.y, s.w, s.h);
    ch.live('front', g, t, G, cam);
    for (const f of G.flies) drawButterfly(g, f.x + Math.sin(t * .7 + f.seed) * 60 + Math.sin(t * 2.3 + f.seed) * 14, T(f.x) - 60 + Math.sin(t * 1.1 + f.seed * 2) * 34, t, f.seed);
    g.restore();
    for (const s of L.sprites) if (s.f !== 1) { const sx = s.x - cam * s.f; if (sx < VW && sx + s.w > 0) g.drawImage(s.c, sx, s.y, s.w, s.h); }
    for (const m of G.motes) drawMote(g, ch.mote.kind, ch.mote.kind === 'mote' ? Object.assign({}, m, { a: m.a * (.5 + .5 * Math.sin(t * 2 + m.seed * 5)) }) : m, t);
    ch.live('grade', g, t, G, 0);
  }
  function drawHud() {
    const ch = G.ch, t = G.t, n = G.keeps.length;
    pill(26, 26, n * 30 + 22, 40, .62);
    G.keeps.forEach((ks, j) => {
      const x = 52 + j * 30, y = 46;
      if (ks.got) drawKeep(g, ch.keep, x, y, .62, t * .4 + j);
      else { g.strokeStyle = 'rgba(90,65,35,.35)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 6.5, 0, TAU); g.stroke(); }
    });
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (G.chIdx === 0 && G.hintT < 11 && G.state === 'play') {
      const a = Math.min(1, G.hintT / .8) * Math.min(1, (11 - G.hintT) / 1);
      g.globalAlpha = a; pill(VW / 2 - 300, 92, 600, 44, .8);
      g.fillStyle = hsl(INK); g.font = `italic 19px ${SERIF}`; g.fillText('← →  to walk      space  to hop      E  to pet the dog', VW / 2, 115); g.globalAlpha = 1;
    }
    if (G.say) {
      const s = G.say, a = Math.min(1, s.t / .7) * Math.min(1, (s.dur - s.t) / .6);
      g.font = `italic 25px ${SERIF}`; const lines = wrapText(g, s.text, 860), w = Math.max(...lines.map(l => g.measureText(l).width)) + 76, h = lines.length * 34 + 26, y = 628 - h / 2;
      g.globalAlpha = a; pill(VW / 2 - w / 2, y, w, h, .88);
      g.fillStyle = hsl(INK); lines.forEach((l, i) => g.fillText(l, VW / 2, y + 13 + 17 + i * 34)); g.globalAlpha = 1;
    }
    if (G.ending > 2.4) {
      const a = clamp((G.ending - 2.4) / 1.5, 0, 1); g.globalAlpha = a; pill(VW / 2 - 150, 150, 300, 110, .8);
      g.fillStyle = hsl(INK); g.font = `italic 68px ${SERIF}`; g.fillText('Home.', VW / 2, 208); g.globalAlpha = 1;
    }
    g.textBaseline = 'alphabetic';
  }
  function centerText(text, y, font, a, c) { g.font = font; g.textAlign = 'center'; g.fillStyle = hsl(c || INK, a === undefined ? 1 : a); g.fillText(text, VW / 2, y); }
  function drawCard() {
    const ch = G.ch, a = smooth(G.st / .9), done = G.steps && G.stepI >= G.steps.length;
    g.fillStyle = hsl(CREAM); g.fillRect(0, 0, VW, VH);
    g.globalAlpha = a; g.drawImage(G.card, VW / 2 - 310, 400, 620, 170); g.globalAlpha = 1;
    centerText('CHAPTER ' + ch.num.toUpperCase(), 232, `500 19px ${SERIF}`, a * .7);
    centerText(ch.name, 322, `76px ${SERIF}`, a);
    centerText(ch.sub, 372, `italic 25px ${SERIF}`, a * .8);
    drawKeep(g, ch.keep, VW / 2, 485, 1.7, G.t, a);
    centerText(done ? '' : 'painting the scenery…', 640, `italic 17px ${SERIF}`, a * .5);
  }
  function drawTitle() {
    g.drawImage(titleC, 0, 0, VW, VH);
    for (let i = 0; i < 26; i++) {                                   // a few petals, even here
      const x = (hash(i) * VW + G.t * (18 + hash(i + 5) * 22)) % (VW + 40) - 20, y = (hash(i * 3.1) * VH + G.t * (20 + hash(i * 1.7) * 26)) % (VH + 40) - 20;
      drawMote(g, i % 2 ? 'petal' : 'leaf', { x, y, rot: G.t * (1 + hash(i)) + i, s: 4 + hash(i * 9) * 4, v: hash(i * 2.2), a: .85 }, G.t);
    }
    pill(VW / 2 - 330, 96, 660, 178, .78);
    centerText('The Long Way Home', 178, `82px ${SERIF}`);
    centerText('a small storybook about a kid, a dog, and four places on the way', 232, `italic 22px ${SERIF}`, .8);
    const a = .55 + .35 * Math.sin(G.t * 2.4);
    pill(VW / 2 - 150, 652, 300, 38, .7); centerText('press any key to begin', 678, `italic 20px ${SERIF}`, a);
  }
  function drawEnd() {
    g.fillStyle = hsl(CREAM); g.fillRect(0, 0, VW, VH);
    const a = smooth(G.st / 1.2); let tot = 0, got = 0;
    CHAPTERS.forEach((ch, i) => {
      const n = ch.keeps.length, f = G.found[ch.id] || 0; tot += n; got += f;
      for (let j = 0; j < n; j++) { const x = VW / 2 - (n - 1) * 17 + j * 34, y = 392 + i * 46; if (j < f) drawKeep(g, ch.keep, x, y, .7, G.t * .5 + j, a); else { g.strokeStyle = `rgba(90,65,35,${.3 * a})`; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 6.5, 0, TAU); g.stroke(); } }
    });
    centerText('The End', 232, `86px ${SERIF}`, a);
    centerText(`They carried home ${got} of ${tot} small bright things,`, 292, `italic 25px ${SERIF}`, a * .85);
    centerText('and the dog slept for two whole days.', 326, `italic 25px ${SERIF}`, a * .85);
    centerText('press Enter to walk it again', 646, `italic 19px ${SERIF}`, a * (.45 + .3 * Math.sin(G.t * 2.4)));
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.034, (now - last) / 1000 || 0); last = now; G.t += dt; G.st += dt;
    Sound.tick();
    g.setTransform(SC, 0, 0, SC, 0, 0); g.globalAlpha = 1;
    if (G.state === 'title') drawTitle();
    else if (G.state === 'end') drawEnd();
    else if (G.state === 'card') {
      drawCard();
      if (!G.steps) { if (Art.settled()) G.steps = G.ch.paint(G.L); }                 // wait for art/ to load or fail
      else if (G.st > .25 && G.stepI < G.steps.length) G.steps[G.stepI++]();
      else if (G.stepI >= G.steps.length && (G.st > 3.6 || G.skip)) { G.state = 'play'; G.st = 0; G.fade = 1; G.skip = false; }
    } else {
      update(dt); drawScene();
      if (G.state === 'play') G.fade = Math.max(0, G.fade - dt / 1.3);
      else {
        G.fade = Math.min(1, G.fade + dt / 1.3);
        if (G.fade >= 1) { if (G.ch.final) { G.state = 'end'; G.st = 0; Sound.setAmb({}); } else startChapter(G.chIdx + 1); }
      }
      if (G.state !== 'card' && G.state !== 'end') {
        if (G.fade > 0) { g.fillStyle = hsl(CREAM, smooth(G.fade)); g.fillRect(0, 0, VW, VH); }
        paperOver(); g.drawImage(frameC, 0, 0, VW, VH); drawHud(); return;
      }
    }
    paperOver(); g.drawImage(frameC, 0, 0, VW, VH);
  }

  /* ---------- input ---------- */
  function begin() { Sound.init(); if (G.state === 'title') { G.found = {}; startChapter(0); } }
  const MAP = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(key)) e.preventDefault();
    if (G.state === 'title') { begin(); return; }
    Sound.init();
    if (G.state === 'card') G.skip = true;
    if (G.state === 'end') { if (key === 'Enter') { G.state = 'title'; Sound.setMusic(null); } return; }
    if (MAP[key]) G.keys[MAP[key]] = true;
    if (!e.repeat && (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W')) G.keys.jump = true;
    if (!e.repeat && (key === 'e' || key === 'E' || key === 'ArrowDown' || key === 's' || key === 'S')) G.keys.pet = true;
    if (key === 'm' || key === 'M') Sound.toggleMute();
    if (key >= '1' && key <= '4') startChapter(+key - 1);
  });
  addEventListener('keyup', e => { if (MAP[e.key]) G.keys[MAP[e.key]] = false; });
  addEventListener('blur', () => { G.keys.left = G.keys.right = false; });
  let lastTap = 0;
  cv.addEventListener('pointerdown', e => {
    cv.focus(); if (G.state === 'title') { begin(); return; }
    Sound.init(); if (G.state === 'card') G.skip = true;
    const r = cv.getBoundingClientRect(), u = (e.clientX - r.left) / r.width;
    if (u < .33) G.keys.left = true; else if (u > .67) G.keys.right = true;
    else { if (e.timeStamp - lastTap < 320) G.keys.pet = true; else G.keys.jump = true; lastTap = e.timeStamp; }
  });
  addEventListener('pointerup', () => { G.keys.left = G.keys.right = false; });
  G.goto = startChapter;
  requestAnimationFrame(frame);
})();
