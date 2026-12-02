'use strict';
/* ------------------------------------------------------------------
   audio.js — every sound is synthesised live with Web Audio.
   Plucked strings are Karplus–Strong, flutes are sine + breath noise,
   and each chapter has a tiny generative composer that never repeats.
   ------------------------------------------------------------------ */
const Sound = (() => {
  let ac = null, master, rev, musicG, sfxIn, ambIn, noise, meter, muted = false;
  let cur = null, amb = null, ambCfg = {}, nextBird = 0, nextCricket = 0;
  const ksCache = {};
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const deg = (sc, root, d) => { const n = sc.length, o = Math.floor(d / n), i = ((d % n) + n) % n; return root + 12 * o + sc[i]; };
  const FL = {
    koto:   { id: 'k', dur: 2.6, bright: .9,  pos: .12, decay: .998 },
    oud:    { id: 'o', dur: 1.9, bright: .42, pos: .22, decay: .9945 },
    mando:  { id: 'm', dur: .9,  bright: .75, pos: .16, decay: .992 },
    guitar: { id: 'g', dur: 2.4, bright: .38, pos: .27, decay: .997 },
  };

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = muted ? 0 : .9;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3;
    master.connect(comp); comp.connect(ac.destination);
    meter = ac.createAnalyser(); meter.fftSize = 2048; comp.connect(meter);
    rev = ac.createConvolver(); rev.buffer = impulse(3.4);
    const rg = ac.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(master);
    musicG = ac.createGain(); musicG.gain.value = .8; musicG.connect(master);
    sfxIn = ac.createGain(); sfxIn.gain.value = .85; sfxIn.connect(master); send(sfxIn, .22);
    ambIn = ac.createGain(); ambIn.gain.value = .7; ambIn.connect(master); send(ambIn, .15);
    const len = ac.sampleRate * 2; noise = ac.createBuffer(1, len, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    buildAmb();
  }
  function send(node, amt) { const s = ac.createGain(); s.gain.value = amt; node.connect(s); s.connect(rev); }
  function impulse(sec) {
    const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let lp = 0;
      for (let i = 0; i < n; i++) { const w = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); lp += (w - lp) * (.75 - .5 * i / n); d[i] = lp; }
    }
    return b;
  }
  function noiseSrc(t, dur) { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.start(t, Math.random() * 1.5); if (dur) s.stop(t + dur); return s; }

  /* ---------- instruments ---------- */
  function ksBuf(midi, fl) {
    const key = fl.id + midi; if (ksCache[key]) return ksCache[key];
    const sr = ac.sampleRate, N = Math.max(2, Math.round(sr / mtof(midi))), len = Math.floor(sr * fl.dur);
    const b = ac.createBuffer(1, len, sr), d = b.getChannelData(0), dl = new Float32Array(N), r = mulberry(midi * 7 + 3);
    let prev = 0, peak = 0;
    for (let i = 0; i < N; i++) { const w = r() * 2 - 1; prev += (w - prev) * fl.bright; dl[i] = prev; }
    const pp = Math.floor(N * fl.pos);
    if (pp > 0) { const tmp = dl.slice(); for (let i = 0; i < N; i++) dl[i] = tmp[i] - tmp[(i + pp) % N] * .9; }
    for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(dl[i]));
    for (let i = 0; i < N; i++) dl[i] /= peak || 1;
    let idx = 0; const fade = Math.floor(sr * .06);
    for (let i = 0; i < len; i++) {
      const nx = idx + 1 === N ? 0 : idx + 1, v = dl[idx];
      d[i] = v * Math.min(1, i / 40) * Math.min(1, (len - i) / fade);
      dl[idx] = fl.decay * .5 * (v + dl[nx]); idx = nx;
    }
    return ksCache[key] = b;
  }
  function pluck(dest, midi, t, vel, name, cents) {
    const s = ac.createBufferSource(); s.buffer = ksBuf(midi, FL[name] || FL.guitar);
    if (cents) s.detune.value = cents;
    const g = ac.createGain(); g.gain.value = vel; s.connect(g); g.connect(dest); s.start(t);
  }
  function flute(dest, midi, t, dur, vel, breathy) {
    const f = mtof(midi), end = t + dur;
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = .14;
    o.frequency.setValueAtTime(f * .965, t); o.frequency.exponentialRampToValueAtTime(f, t + .09);
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 4.8 + Math.random();
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .009, t + Math.min(.6, dur));
    lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .1); g.gain.setTargetAtTime(vel * .75, t + .12, .4); g.gain.setTargetAtTime(0, end, .14);
    o.connect(g); o2.connect(g2); g2.connect(g);
    const n = noiseSrc(t, dur + 1), bp = ac.createBiquadFilter(), ng = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 1.2; ng.gain.value = breathy || .35;
    n.connect(bp); bp.connect(ng); ng.connect(g); g.connect(dest);
    o.start(t); o2.start(t); lfo.start(t); o.stop(end + 1); o2.stop(end + 1); lfo.stop(end + 1);
  }
  function pad(dest, midis, t, dur, vel, bright) {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = bright || 700; lp.Q.value = .4;
    const g = ac.createGain(), a = Math.min(1.6, dur * .3);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + a); g.gain.setTargetAtTime(0, t + dur, .9);
    lp.connect(g); g.connect(dest);
    for (const m of midis) for (const det of [-7, 6]) {
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det;
      o.connect(lp); o.start(t); o.stop(t + dur + 5);
    }
  }
  function accordion(dest, midis, t, dur, vel) {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .18); g.gain.setTargetAtTime(vel * .7, t + .2, .5); g.gain.setTargetAtTime(0, t + dur, .2);
    const tr = ac.createOscillator(), tg = ac.createGain(); tr.frequency.value = 5.5; tg.gain.value = vel * .18; tr.connect(tg); tg.connect(g.gain);
    lp.connect(g); g.connect(dest); tr.start(t); tr.stop(t + dur + 2);
    for (const m of midis) for (const det of [-9, 9]) {
      const o = ac.createOscillator(); o.type = 'square'; o.frequency.value = mtof(m); o.detune.value = det;
      const og = ac.createGain(); og.gain.value = .5; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 2);
    }
  }
  function piano(dest, midi, t, vel, len) {
    const f = mtof(midi), g = ac.createGain(), dec = (len || 1.5) * (1.3 - Math.min(.8, (midi - 40) / 60));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .008); g.gain.setTargetAtTime(0, t + .01, dec * .35);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.setTargetAtTime(f * 2, t, .25);
    for (const [mul, amp, ty] of [[1, 1, 'triangle'], [2, .28, 'sine'], [3, .1, 'sine'], [4.02, .04, 'sine']]) {
      const o = ac.createOscillator(), og = ac.createGain(); o.type = ty; o.frequency.value = f * mul; og.gain.value = amp;
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + dec * 3 + .5);
    }
    lp.connect(g); g.connect(dest);
  }
  function bell(dest, midi, t, vel, dec) {
    const f = mtof(midi), g = ac.createGain(); dec = dec || 1.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .004); g.gain.setTargetAtTime(0, t + .005, dec * .3);
    for (const [mul, amp] of [[1, 1], [2.76, .32], [5.4, .12]]) {
      const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = f * mul; og.gain.value = amp;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dec * 2.5);
    }
    g.connect(dest);
  }
  function drum(dest, kind, t, vel) {
    const g = ac.createGain(); g.connect(dest);
    if (kind === 'dum') {
      const o = ac.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(52, t + .16);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .005); g.gain.setTargetAtTime(0, t + .02, .09);
      o.connect(g); o.start(t); o.stop(t + .7);
    } else {
      const n = noiseSrc(t, .2), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 1.5;
      g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0, t + .005, .025); n.connect(bp); bp.connect(g);
    }
  }
  function burst(t, dur, freq, q, vel, type, dest) {
    const n = noiseSrc(t, dur + .1), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + Math.min(.01, dur * .3)); g.gain.setTargetAtTime(0, t + dur * .3, dur * .3);
    n.connect(f); f.connect(g); g.connect(dest || sfxIn); return f;
  }

  /* ---------- the little composer ---------- */
  function motif(r, len, o) {
    o = o || {}; const m = new Array(len).fill(null); let d = o.start === undefined ? 2 + Math.floor(r() * 4) : o.start, i = 0;
    while (i < len) {
      if (r() < (o.rest === undefined ? .28 : o.rest)) { i += 1 + (r() < .4 ? 1 : 0); continue; }
      const n = r() < (o.long || .35) ? (r() < .5 ? 3 : 4) : (r() < .5 ? 2 : 1);
      d = clamp(d + [-2, -1, -1, 1, 1, 2, 0][Math.floor(r() * 7)], o.lo || 0, o.hi || 9);
      m[i] = { d, n: Math.min(n, len - i) }; i += m[i].n;
    }
    return m;
  }
  const M = {
    r: () => cur.rng(),
    h: v => v * (.85 + cur.rng() * .25),                        // humanise velocity
    j: t => t + cur.rng() * .014,                                // humanise time
    pluck: (m, t, v, fl, c) => pluck(cur.g, m, M.j(t), M.h(v), fl, c),
    flute: (m, t, d, v, b) => flute(cur.g, m, t, d, v, b),
    pad: (ms, t, d, v, b) => pad(cur.g, ms, t, d, v, b),
    acc: (ms, t, d, v) => accordion(cur.g, ms, t, d, v),
    piano: (m, t, v, l) => piano(cur.g, m, M.j(t), M.h(v), l),
    bell: (m, t, v, d) => bell(cur.g, m, M.j(t), M.h(v), d),
    drum: (k, t, v) => drum(cur.g, k, M.j(t), M.h(v)),
    motif: (len, o) => motif(cur.rng, len, o),
  };

  const MUSIC = {
    /* hirajoshi on D — koto, a patient shakuhachi, soft pad */
    kyoto: {
      sc: [0, 2, 3, 7, 8], root: 62, steps: 8, stepDur: .43, seed: 5,
      onStep(M, bar, s, t, st) {
        const D = d => deg(this.sc, this.root, d), ph = bar % 8, sd = this.stepDur;
        if (s === 0) {
          M.pluck(D([-5, -2, -5, -3][bar % 4]), t, .5, 'koto');
          if (bar % 2 === 0) M.pad([D(-10), D(-7), D(-5)], t, sd * 16, .055, 600);
          if (ph === 0 && bar > 0) for (let i = 0; i < 6; i++) M.pluck(D(i + 2), t + .5 + i * .075, .16 + i * .012, 'koto');
          if (bar % 16 === 0 || !st.m) st.m = M.motif(16, { rest: .3, long: .5, hi: 8 });
        }
        if (s % 2 === 1 ? M.r() < .42 : (s === 4 || M.r() < .18)) M.pluck(D(Math.floor(M.r() * 6)), t, .24, 'koto');
        if (ph === 2 || ph === 3 || ph === 6 || ph === 7) {
          const m = st.m[(ph % 2) * 8 + s]; if (m) M.flute(D(m.d + 5), t, m.n * sd * .95, .1, .5);
        }
      }
    },
    /* a barcarolle in G, 6/8 — guitar, accordion, tremolo mandolin */
    venice: {
      sc: [0, 2, 4, 5, 7, 9, 11], root: 55, steps: 6, stepDur: .4, seed: 8,
      prog: [[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8], [0, 2, 4], [1, 3, 5], [4, 6, 8], [0, 2, 4]],
      onStep(M, bar, s, t, st) {
        const D = d => deg(this.sc, this.root, d), ch = this.prog[bar % 8], ph = bar % 8, sd = this.stepDur;
        if (s === 0) {
          M.pluck(D(ch[0] - 7), t, .5, 'guitar');
          M.acc([D(ch[0]), D(ch[1]), D(ch[2])], t, sd * 5.6, .022);
          if (bar % 16 === 0 || !st.m) st.m = M.motif(12, { rest: .2, long: .55, lo: 2, hi: 11 });
        } else if (s === 3) M.pluck(D(ch[2] - 7), t, .36, 'guitar');
        else M.pluck(D(ch[s === 1 ? 1 : s === 2 ? 2 : s === 4 ? 2 : 1] + (s > 3 ? 7 : 0) - (s > 3 ? 7 : 0)), t, .2, 'guitar');
        if (ph >= 2) {
          const m = st.m[(ph % 2) * 6 + s];
          if (m) {
            const midi = D(m.d + 7), len = m.n * sd;
            if (m.n >= 2) { const k = Math.floor(len / .085); for (let i = 0; i < k; i++) M.pluck(midi, t + i * .085, .15 * (1 - .5 * i / k) + (i === 0 ? .07 : 0), 'mando'); }
            else M.pluck(midi, t, .22, 'mando');
          }
        }
      }
    },
    /* hijaz on D — oud calls, the ney answers, a frame drum walks along */
    desert: {
      sc: [0, 1, 4, 5, 7, 8, 10], root: 50, steps: 8, stepDur: .46, seed: 13,
      onStep(M, bar, s, t, st) {
        const D = d => deg(this.sc, this.root, d), ph = bar % 8, sd = this.stepDur;
        if (s === 0) {
          if (bar % 2 === 0) M.pad([38, 45, 50], t, sd * 17, .075, 480);
          if (bar % 8 === 0 || !st.m) { st.m = M.motif(16, { rest: .25, long: .3, lo: 3, hi: 12, start: 7 }); st.n = M.motif(16, { rest: .2, long: .8, lo: 7, hi: 14, start: 11 }); }
        }
        if (bar >= 2) {
          const v = ph === 7 ? .5 : 1;
          if (s === 0) M.drum('dum', t, .26 * v); else if (s === 3 || s === 6) M.drum('tek', t, .07 * v); else if (s === 5) M.drum('dum', t, .14 * v);
        }
        if (ph < 4) {
          const m = st.m[(ph % 2) * 8 + s];
          if (m) { if (M.r() < .3) M.pluck(D(m.d + 1), t - .07, .14, 'oud'); M.pluck(D(m.d), t, .42, 'oud'); M.pluck(D(m.d), t + .004, .25, 'oud', 9); }
          else if (s === 0) M.pluck(D(0), t, .34, 'oud');
        } else {
          const m = st.n[(ph % 2) * 8 + s]; if (m) M.flute(D(m.d), t, m.n * sd * .97, .085, .8);
          if (s === 0 || s === 4) M.pluck(D(s ? 4 : 0) - 12, t, .3, 'oud');
        }
      }
    },
    /* F major — felt piano arpeggios and a music-box tune: nearly home */
    autumn: {
      sc: [0, 2, 4, 5, 7, 9, 11], root: 53, steps: 8, stepDur: .47, seed: 21,
      prog: [[0, 2, 4], [4, 6, 8], [5, 7, 9], [3, 5, 7], [0, 2, 4], [2, 4, 6], [3, 5, 7], [4, 6, 8]],
      onStep(M, bar, s, t, st) {
        const D = d => deg(this.sc, this.root, d), ch = this.prog[bar % 8], ph = bar % 8, sd = this.stepDur;
        const pat = [ch[0] - 7, ch[2] - 7, ch[0], ch[1], ch[2], ch[1], ch[0], ch[2] - 7];
        if (s === 0) {
          M.pad([D(ch[0]), D(ch[1]), D(ch[2])], t, sd * 8, .035, 900);
          if (bar % 16 === 0 || !st.m) st.m = M.motif(16, { rest: .3, long: .45, lo: 2, hi: 10 });
        }
        if (s === 0 || M.r() > .14) M.piano(D(pat[s]), t, s === 0 ? .2 : .12, 1.6);
        if (ph >= 2) {
          const m = st.m[(ph % 2) * 8 + s];
          if (m) { M.piano(D(m.d + 7), t, .17, 1.2 + m.n * .4); M.bell(D(m.d + 14), t, .03, 1.4); }
        }
      }
    },
  };

  function setMusic(id) {
    if (!ac) return;
    const now = ac.currentTime;
    if (cur) { const og = cur.g; og.gain.cancelScheduledValues(now); og.gain.setTargetAtTime(0, now, .5); setTimeout(() => og.disconnect(), 5000); cur = null; }
    const cfg = MUSIC[id]; if (!cfg) return;
    const g = ac.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 2.5);
    g.connect(musicG); send(g, .5);
    cur = { cfg, g, next: now + .6, step: 0, rng: mulberry(cfg.seed + Math.floor(Math.random() * 1000)), st: {} };
  }

  /* ---------- ambience ---------- */
  function buildAmb() {
    const mk = (type, freq, q, lfoHz) => {
      const s = noiseSrc(ac.currentTime), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(ambIn);
      let lg = null;
      if (lfoHz) { const l = ac.createOscillator(); lg = ac.createGain(); l.frequency.value = lfoHz; lg.gain.value = 0; l.connect(lg); lg.connect(g.gain); l.start(); }
      return { g, lg, f };
    };
    amb = { wind: mk('bandpass', 380, .5, .11), water: mk('lowpass', 650, .3, .31), falls: mk('bandpass', 900, .25, 0) };
  }
  function setAmb(cfg) {
    ambCfg = cfg || {}; if (!ac) return;
    const now = ac.currentTime;
    for (const k of ['wind', 'water']) { const v = ambCfg[k] || 0; amb[k].g.gain.setTargetAtTime(v, now, 1.2); amb[k].lg.gain.setTargetAtTime(v * .55, now, 1.2); }
    amb.falls.g.gain.setTargetAtTime(0, now, .5);
  }
  function falls(v) { if (ac) amb.falls.g.gain.setTargetAtTime(v, ac.currentTime, .3); }
  function chirp(t) {
    const n = 2 + Math.floor(Math.random() * 4), f0 = 2500 + Math.random() * 1900;
    for (let i = 0; i < n; i++) {
      const tt = t + i * (.1 + Math.random() * .05), o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(f0 * (1 + Math.random() * .2), tt); o.frequency.exponentialRampToValueAtTime(f0 * (.8 + Math.random() * .5), tt + .07);
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.022, tt + .012); g.gain.setTargetAtTime(0, tt + .03, .02);
      o.connect(g); g.connect(ambIn); o.start(tt); o.stop(tt + .25);
    }
  }
  function cricket(t) {
    const n = 3 + Math.floor(Math.random() * 5), f = 4100 + Math.random() * 500;
    for (let i = 0; i < n; i++) {
      const tt = t + i * .07, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f;
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.007, tt + .008); g.gain.setTargetAtTime(0, tt + .03, .008);
      o.connect(g); g.connect(ambIn); o.start(tt); o.stop(tt + .1);
    }
  }

  function tick() {
    if (!ac) return; const now = ac.currentTime;
    if (cur) {
      if (cur.next < now - .4) cur.next = now + .05;
      while (cur.next < now + .3) {
        const c = cur.cfg; c.onStep(M, Math.floor(cur.step / c.steps), cur.step % c.steps, cur.next, cur.st);
        cur.next += c.stepDur; cur.step++;
      }
    }
    if (ambCfg.birds && now > nextBird) { chirp(now + .05); nextBird = now + (1.5 + Math.random() * 6) / ambCfg.birds; }
    if (ambCfg.crickets && now > nextCricket) { cricket(now + .05); nextCricket = now + (.6 + Math.random() * 2.2) / ambCfg.crickets; }
  }

  /* ---------- small sounds ---------- */
  const SURF = { stone: [1700, 1.2, .05, .05], grass: [900, .8, .07, .045], sand: [520, .6, .1, .06], wood: [420, 2, .05, .07], leaves: [2600, .7, .09, .04] };
  const sfx = {
    step(kind) { if (!ac) return; const s = SURF[kind] || SURF.grass, t = ac.currentTime; burst(t, s[2], s[0] * (.85 + Math.random() * .3), s[1], s[3]); },
    jump() {
      if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(560, t + .12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .02); g.gain.setTargetAtTime(0, t + .06, .05);
      o.connect(g); g.connect(sfxIn); o.start(t); o.stop(t + .4);
    },
    land() { if (ac) burst(ac.currentTime, .09, 240, .7, .09, 'lowpass'); },
    collect(i) {
      if (!ac) return; const c = cur ? cur.cfg : MUSIC.kyoto, t = ac.currentTime;
      for (let k = 0; k < 4; k++) bell(sfxIn, deg(c.sc, c.root + 12, i + k * 2), t + k * .085, .1 - k * .012, 1.5);
    },
    bark() {
      if (!ac) return; const t0 = ac.currentTime, p = .9 + Math.random() * .25;
      for (let k = 0; k < 2; k++) {
        const t = t0 + k * .17, o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o2.type = 'triangle';
        for (const [osc, m] of [[o, 1], [o2, 2]]) { osc.frequency.setValueAtTime(360 * p * m, t); osc.frequency.exponentialRampToValueAtTime(520 * p * m, t + .03); osc.frequency.exponentialRampToValueAtTime(250 * p * m, t + .13); }
        f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 1.6;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k ? .09 : .12, t + .012); g.gain.setTargetAtTime(0, t + .05, .03);
        o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxIn); o.start(t); o2.start(t); o.stop(t + .3); o2.stop(t + .3);
        burst(t, .06, 1800, .8, .025);
      }
    },
    pet() {
      if (!ac) return; const c = cur ? cur.cfg : MUSIC.kyoto, t = ac.currentTime;
      bell(sfxIn, deg(c.sc, c.root + 24, 0), t, .05, 1.8); bell(sfxIn, deg(c.sc, c.root + 24, 2), t + .12, .05, 1.8);
      for (let i = 0; i < 4; i++) burst(t + .1 + i * .13, .06, 1300, 1, .02);
    },
    page() {
      if (!ac) return; const t = ac.currentTime, f = burst(t, .5, 700, .7, .07);
      f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(3200, t + .35);
    },
    flutter() { if (!ac) return; const t = ac.currentTime; for (let i = 0; i < 7; i++) burst(t + i * .055, .04, 1400 + i * 120, 1, .035); },
    dig() { if (!ac) return; burst(ac.currentTime, .07, 700 + Math.random() * 500, .8, .05); },
    splash() { if (!ac) return; const t = ac.currentTime, f = burst(t, .6, 500, .6, .05); f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(350, t + .5); },
    chime(i) { if (!ac) return; const c = cur ? cur.cfg : MUSIC.kyoto; bell(sfxIn, deg(c.sc, c.root + 24, i), ac.currentTime, .05, 2.2); },
  };

  return {
    init, tick, setMusic, setAmb, falls, sfx,
    get ready() { return !!ac; },
    toggleMute() { muted = !muted; if (ac) master.gain.setTargetAtTime(muted ? 0 : .9, ac.currentTime, .05); return muted; },
    get muted() { return muted; },
    get state() { return ac ? ac.state : 'off'; },
    peak() { if (!ac) return 0; const b = new Float32Array(2048); meter.getFloatTimeDomainData(b); let m = 0; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); return m; },
  };
})();
