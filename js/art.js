'use strict';
/* ------------------------------------------------------------------
   art.js — optional painted sprites (v2).
   If art/<chapter>/manifest.json loads (needs http://, not file://),
   a chapter may build its layers from those sprites and the kid and
   dog become cut-out puppets. If it does not load, nothing changes:
   everything is painted in code as before.
     ?art=off        force the code-painted look
     ?art=some/dir   read sprites from another folder (used for tests)
   ------------------------------------------------------------------ */
const Art = (() => {
  const q = new URLSearchParams(location.search);
  const A = { base: q.get('art') || 'art', sets: {}, pending: 0, on: false, t0: performance.now() };

  A.load = id => {
    if (A.base === 'off' || location.protocol === 'file:') return;
    A.pending++;
    const dir = `${A.base}/${id}/`, set = {};
    fetch(dir + 'manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(m => Promise.all(Object.keys(m.sprites).map(name => new Promise(done => {
      const img = new Image(), e = m.sprites[name];
      img.onload = () => { set[name] = { name, img, w: e.w, h: e.h }; done(); };
      img.onerror = () => { console.warn('art: missing', e.file); done(); };
      img.src = dir + e.file + (m.stamp ? '?v=' + m.stamp : '');           // a re-cut sheet is never served from cache
    })))).then(() => { A.sets[id] = set; }, () => { /* no art: stay procedural */ }).then(() => { A.pending--; });
  };
  A.settled = () => A.pending === 0 || performance.now() - A.t0 > 8000;
  A.get = (id, name) => (A.sets[id] && A.sets[id][name]) || null;
  // a darker copy, for the limbs on the far side of a puppet
  A.dark = s => {
    if (!s.dark) { const c = s.dark = document.createElement('canvas'); c.width = s.img.naturalWidth; c.height = s.img.naturalHeight; const g = c.getContext('2d'); g.drawImage(s.img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(70,42,36,.24)'; g.fillRect(0, 0, c.width, c.height); }
    return s.dark;
  };

  /* ---------- puppets: same states as drawKid / drawDog, built from part sprites ---------- */
  // len: size of the part in body units (its height, or its width when `wide`)
  // px, py: the pivot inside the sprite (0..1)   j: where the next bone hangs   rot: correction if the art is tilted
  A.RIG = {
    kid: {
      hip: 27, shoulder: [1, -27], neck: [1, -31], packAt: [-14, -18], scarfAt: [-5, -30],
      head: { len: 39, px: .46, py: .94 }, torso: { len: 39, px: .5, py: .92 }, pack: { len: 27, px: .5, py: .5 },
      arm_u: { len: 12.5, px: .5, py: .1, j: [.5, .9] }, arm_l: { len: 13.5, px: .5, py: .08 },
      thigh: { len: 16, px: .5, py: .1, j: [.5, .9] }, shin: { len: 15.5, px: .36, py: .08 },
      scarf: { len: 24, wide: true, px: .9, py: .5 }, full: { len: 71 },
    },
    dog: {
      hipF: [19, -19], hipH: [-17, -22], far: [-4, 0], tailAt: [-23, -27], headAt: [25, -38],
      head: { len: 31, wide: true, px: .42, py: .55 }, body: { len: 54, wide: true, px: .5, py: .5, at: [0, -25] },
      tail: { len: 23, px: .5, py: .94 }, leg_f: { len: 27, px: .5, py: .3 },
      thigh: { len: 20, px: .5, py: .25, j: [.45, .86] }, shin: { len: 14.5, px: .4, py: .1 }, full: { len: 52 },
    },
  };
  function bone(g, s, r, x, y, a, dark, child) {
    const k = r.len / (r.wide ? s.w : s.h), w = s.w * k, h = s.h * k;
    g.save(); g.translate(x, y); g.rotate(a + (r.rot || 0));
    g.drawImage(dark ? A.dark(s) : s.img, -w * r.px, -h * r.py, w, h);
    if (child) { g.rotate(-(r.rot || 0)); g.translate(w * (r.j[0] - r.px), h * (r.j[1] - r.py)); child(); }
    g.restore();
  }
  function parts(id, pre, names) { const o = {}; for (const n of names) { o[n] = A.get(id, pre + n); if (!o[n]) return null; } return o; }
  // a whole-figure cut-out that hops along, when the separate parts are not usable
  function whole(g, s, len, m, t, sp, phase) {
    const k = len / s.h;
    g.save(); g.translate(m.x, m.y - Math.abs(Math.sin(phase)) * 3 * sp); g.scale(m.face * (m.scale || 1), m.scale || 1); g.rotate(Math.sin(phase * 2) * .05 * sp + Math.sin(t * 2.2) * .008);
    g.drawImage(s.img, -s.w * k / 2, -s.h * k, s.w * k, s.h * k); g.restore();
  }

  A.kid = (g, k, t) => {
    if (!A.on) return false;
    const R = A.RIG.kid, sp = clamp(Math.abs(k.vx) / 220, 0, 1), air = !k.onGround, ph = k.phase;
    const P = parts(A.on, 'kid_', ['head', 'torso', 'pack', 'arm_u', 'arm_l', 'thigh', 'shin', 'scarf']);
    if (!P) { const f = A.get(A.on, 'kid_full'); if (!f) return false; whole(g, f, R.full.len, k, t, sp, ph); return true; }
    const Lt = R.thigh.len * (R.thigh.j[1] - R.thigh.py), Ls = R.shin.len * (1 - R.shin.py), petting = k.pet > 0;
    const pose = o => air ? { th: o ? -.5 : .6, kn: o ? .5 : .9 } : { th: Math.sin(ph + o) * .58 * sp, kn: Math.max(0, Math.cos(ph + o)) * 1.0 * sp };
    const la = pose(Math.PI), lb = pose(0), reach = l => Lt * Math.cos(l.th) + Ls * Math.cos(l.th - l.kn);
    const hipY = -(air ? R.hip : Math.max(reach(la), reach(lb))) + Math.sin(t * 2.2) * .5;      // the planted foot stays on the ground
    const leg = (l, dark) => bone(g, P.thigh, R.thigh, 0, hipY, -l.th, dark, () => bone(g, P.shin, R.shin, 0, 0, l.kn, dark));
    const arm = (a, bend, dark) => bone(g, P.arm_u, R.arm_u, R.shoulder[0], R.shoulder[1], -a, dark, () => bone(g, P.arm_l, R.arm_l, 0, 0, -bend, dark));
    const sw = air ? .55 : Math.sin(ph) * .62 * sp, sc = k.scale || 1;
    g.save(); g.translate(k.x, k.y); g.scale(k.face * sc, sc);
    leg(la, true);
    g.save(); g.translate(0, hipY); g.rotate(sp * .07 + (petting ? .3 : 0) + (air ? -.06 : 0));
    arm(petting ? .9 : sw * 1.1, .25 + .35 * sp, true);
    g.restore();
    leg(lb, false);
    g.translate(0, hipY); g.rotate(sp * .07 + (petting ? .3 : 0) + (air ? -.06 : 0));
    bone(g, P.pack, R.pack, R.packAt[0], R.packAt[1], Math.sin(ph * 2) * .04 * sp);
    bone(g, P.torso, R.torso, 0, 0, 0);
    bone(g, P.scarf, R.scarf, R.scarfAt[0], R.scarfAt[1], lerp(-1.05, -.06, Math.max(sp, air ? .8 : 0)) + Math.sin(t * 6.5) * (.05 + .1 * sp));
    bone(g, P.head, R.head, R.neck[0], R.neck[1], -sp * .04 + Math.sin(t * 2.2) * .02 + (petting ? .12 : 0));
    arm(petting ? 1.25 + Math.sin(t * 9) * .18 : -sw * 1.1, petting ? .5 : .25 + .35 * sp, false);
    g.restore();
    return true;
  };

  A.dog = (g, d, t) => {
    if (!A.on) return false;
    const R = A.RIG.dog, sp = clamp(Math.abs(d.vx) / 240, 0, 1), ph = d.phase, sit = d.sit || 0, nose = d.nose || 0, happy = d.happy > 0, air = !d.onGround;
    const P = parts(A.on, 'dog_', ['head', 'body', 'tail', 'leg_f', 'thigh', 'shin']);
    if (!P) { const f = A.get(A.on, 'dog_full'); if (!f) return false; whole(g, f, R.full.len, d, t, sp, ph); return true; }
    const bob = Math.abs(Math.sin(ph)) * 2 * sp, sc = d.scale || 1;
    g.save(); g.translate(d.x, d.y); g.scale(d.face * sc, sc);
    const legs = far => {
      const o = far ? Math.PI : 0, ox = far ? R.far[0] : 0;
      let a = air ? -.7 : Math.sin(ph + o) * .7 * sp;                                            // hind
      bone(g, P.thigh, R.thigh, R.hipH[0] + ox, R.hipH[1] + sit * 9, -(lerp(.38 + a, 1.35, sit)), far, () => bone(g, P.shin, R.shin, 0, 0, lerp(.76 + Math.max(0, -a) * .5, 2.5, sit), far));
      a = air ? .7 : Math.sin(ph + o + Math.PI) * .7 * sp;                                       // front
      if (d.digging) a = Math.sin(t * 34 + (far ? 2 : 0)) * .7 + .35;
      bone(g, P.leg_f, R.leg_f, R.hipF[0] + ox, R.hipF[1] - sit * 2 + nose * 5, -a, far);
    };
    legs(true);
    g.save();
    g.translate(0, -22 - bob); g.rotate(nose * .2); g.translate(0, 22);
    g.translate(18, -24); g.rotate(-.42 * sit); g.translate(-18, 24);
    const wag = Math.sin(t * (happy ? 24 : 8 + sp * 6)) * (happy ? .6 : .28);
    bone(g, P.tail, R.tail, R.tailAt[0], R.tailAt[1], -.6 + wag + sit * .5);
    bone(g, P.body, R.body, R.body.at[0], R.body.at[1], 0);
    g.restore();
    legs(false);
    bone(g, P.head, R.head, lerp(R.headAt[0], R.headAt[0] + 3, nose), lerp(R.headAt[1], -19, nose) - bob - sit * 2, nose * .55 + Math.sin(ph * 2) * .05 * sp - (happy ? .12 : 0));
    g.restore();
    return true;
  };

  A.load('kyoto');
  return A;
})();

/* ---------- drawing sprites into the pre-painted layers ---------- */
// bottom-centre of the sprite at (x, y), drawn `h` tall. o: { flip, ax, ay, crop: [u0, v0, u1, v1], dark, a }
function sprPut(g, s, x, y, h, o) {
  o = o || {};
  const w = h * s.w / s.h, c = o.crop || [0, 0, 1, 1], iw = s.img.naturalWidth, ih = s.img.naturalHeight;
  g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1); if (o.a !== undefined) g.globalAlpha = o.a;
  const x0 = -w * (o.ax === undefined ? .5 : o.ax), y0 = -h * (o.ay === undefined ? 1 : o.ay);
  g.drawImage(o.dark ? Art.dark(s) : s.img, c[0] * iw, c[1] * ih, (c[2] - c[0]) * iw, (c[3] - c[1]) * ih, x0 + c[0] * w, y0 + c[1] * h, (c[2] - c[0]) * w, (c[3] - c[1]) * h);
  g.restore();
}
// fit inside a box, keeping proportions. o: { flip, alignY: 0 top .. 1 bottom }
function sprFit(g, s, x, y, w, h, o) {
  o = o || {};
  const k = Math.min(w / s.w, h / s.h), dh = s.h * k;
  sprPut(g, s, x + w / 2, y + (h - dh) * (o.alignY === undefined ? 1 : o.alignY) + dh, dh, o);
}
// a panorama strip repeated across a whole layer, every second copy mirrored so the joins always match;
// whatever is below the strip is filled with its bottom row
function sprBand(g, s, w, top, tile) {
  const h = tile * s.h / s.w, ih = s.img.naturalHeight, iw = s.img.naturalWidth;
  for (let i = 0; i * tile < w; i++) {
    g.save(); g.translate(i * tile, 0);
    if (i % 2) { g.translate(tile, 0); g.scale(-1, 1); }
    g.drawImage(s.img, -.5, top, tile + 1, h);
    if (top + h < VH) g.drawImage(s.img, 0, ih - 3, iw, 2, -.5, top + h - 1, tile + 1, VH - top - h + 1);
    g.restore();
  }
}
// bend a flat sprite along the terrain line, column by column.
// The sprite's top edge sits at T(x) + top and it is `h` tall. o: { tile: mirror-repeat every `tile` px instead of stretching over x0..x1, fill: extend down to the page bottom, dark }
function sprWarp(g, s, T, x0, x1, top, h, o) {
  o = o || {};
  const iw = s.img.naturalWidth, ih = s.img.naturalHeight, span = o.tile || (x1 - x0), cw = 2, sw = Math.max(1, iw * cw / span), img = o.dark ? Art.dark(s) : s.img;
  for (let x = x0; x < x1; x += cw) {
    const u = (x - (o.tile ? 0 : x0)) / span, k = Math.floor(u), f = k % 2 && o.tile ? 1 - (u - k) : u - k;
    const sx = clamp(f * iw - (k % 2 && o.tile ? sw : 0), 0, iw - sw), y = T(x + cw / 2) + top;
    g.drawImage(img, sx, 0, sw, ih, x, y, cw + .6, h);
    if (o.fill && y + h < VH) g.drawImage(img, sx, ih - 3, sw, 2, x, y + h - 1, cw + .6, VH - y - h + 1);
  }
}
