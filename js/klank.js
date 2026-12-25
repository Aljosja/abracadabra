// Het eiland spreekt zijn eigen woord uit. Van ver weg duizenden keren vertraagd, van dichtbij hoor je de mensen.
import { hash } from './toeval.js';
import { kaal } from './taal.js';

// Nederlandse klanken als formanten: [F1,F2,F3], eventueel glijdend naar een tweede stand
const V = { aa: [[760, 1320, 2550]], a: [[700, 1080, 2500]], ee: [[420, 2080, 2650], [330, 2250, 2800]], e: [[560, 1800, 2520]], '@': [[480, 1480, 2450]], ie: [[280, 2260, 2950]], i: [[390, 2020, 2600]], oo: [[460, 860, 2400], [350, 740, 2300]], o: [[510, 860, 2500]], oe: [[310, 760, 2250]], uu: [[280, 1780, 2200]], u: [[430, 1460, 2350]], eu: [[410, 1560, 2300], [320, 1650, 2250]], ui: [[620, 1480, 2400], [340, 1820, 2300]], ij: [[590, 1800, 2520], [330, 2200, 2800]], ou: [[660, 1060, 2400], [340, 780, 2250]] };
const M = { m: ['n', [250, 1000, 2200]], n: ['n', [250, 1500, 2500]], ng: ['n', [250, 2000, 2700]], l: ['n', [350, 1100, 2700]], r: ['r', [450, 1300, 1700]], j: ['n', [280, 2250, 3000]], w: ['n', [300, 700, 2200]],
  s: ['s', 6500, 3, .9], z: ['s', 5600, 3, .5, 1], f: ['s', 4200, .8, .5], v: ['s', 3600, .8, .35, 1], x: ['s', 1700, 2.2, .8], h: ['s', 1300, 1, .4], p: ['p', 700, 1.2, .8], b: ['p', 500, 1.2, .5, 1], t: ['p', 4300, 1.4, .7], d: ['p', 3300, 1.4, .4, 1], k: ['p', 1900, 2.5, .8] };
const KL = 'aeiouy', TWEE = { ij: 'ij', ei: 'ij', ou: 'ou', au: 'ou', ui: 'ui', eu: 'eu', ie: 'ie', oe: 'oe', aa: 'aa', ee: 'ee', oo: 'oo', uu: 'uu' };
export function fonemen(tekst) { tekst = tekst.replace(/ı/g, 'i').replace(/ȷ/g, 'j');
  const u = []; const duw = (o, i) => { o.i0 = i; u.push(o); };
  for (const w0 of tekst.toLowerCase().split(/\s+/)) {
    const w = kaal(w0), laatste = [...w].reduce((s, c, i) => KL.includes(c) ? i : s, -1); let eerder = 0;
    for (let i = 0; i < w.length; i++) {
      const c = w[i], d = w.slice(i, i + 2);
      if (TWEE[d]) { duw({ v: V[TWEE[d]], lang: 1.5, l: d }, i); eerder++; i++; continue; }
      if (d === 'ch') { duw({ m: M.x, l: d }, i); i++; continue; } if (d === 'ng') { duw({ m: M.ng, l: d }, i); i++; continue; }
      if (KL.includes(c)) { const open = w[i + 1] === undefined || (!KL.includes(w[i + 1]) && KL.includes(w[i + 2] || '')); let k = c === 'y' ? 'ie' : c; if (c === 'e' && eerder && i === laatste) k = '@'; else if (open && c !== 'y') k = c === 'i' ? 'ie' : c + c; duw({ v: V[k] || V[c], lang: k === '@' ? .8 : k.length > 1 ? 1.4 : 1, l: c }, i); eerder++; }
      else { const q = { c: 'k', q: 'k', x: 'k', g: 'x' }[c] || c; if (w[i - 1] === c) continue; duw({ m: M[q] || M.h, l: c }, i); if (c === 'x') u.push({ m: M.s, l: 's' }); }
    } u.push({ stil: 1 });
  } return u;
}

// Duizend jaar is één uitspraak. Elke klank is een tijdperk; zij weten niet beter dan dat het weer zo is.
export function tijdperken(woord, adem) {
  const f = fonemen(woord).filter(p => !p.stil), m = f.map(p => p.v ? 1.5 + (p.lang > 1.2 ? .4 : 0) : p.m[0] === 'p' ? .8 : 1), som = m.reduce((a, b) => a + b, 0); let t = 0;
  if (adem) { const T = tijdperken(woord), a = T.findIndex(e => adem.j < e.tot); if (a >= 0) { const rest = m.map((x, i) => i < a ? 0 : i === a ? x * (1 + adem.s * .8) : x), s2 = rest.reduce((p, q) => p + q, 0); let q = T[a].van; const lengte = 1000 - q; for (let i = a; i < T.length; i++) { T[i].van = Math.round(q); q += rest[i] / s2 * lengte; T[i].tot = Math.round(q); } T[a].tot = Math.max(T[a].tot, Math.min(996, adem.j + 6)); if (T[a + 1]) T[a + 1].van = T[a].tot; } return T; }
  return f.map((p, i) => { const van = Math.round(t); t += m[i] / som * 1000; return { p, i0: p.i0 ?? (f[i - 1] || {}).i0 ?? 0, l: p.l, soort: p.v ? 'open' : p.m[0], van, tot: Math.round(t) }; });
}
// Hoe hard klinkt een klinker bij deze toonhoogte? Zo is "oorlog" niet zes keer zo luid als "zee".
const luid = (F, toon) => { let s = 0; for (let h = 1; h < 30; h++) { const f = toon * h; for (let j = 0; j < 3; j++) { const q = [6, 11, 13][j], x = f / F[j]; s += ([1, .65, .3][j] / h) ** 2 / (1 + (q * (x - 1 / x)) ** 2); } } return Math.sqrt(s); };

export class Klank {
  constructor() { this.aan = false; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* oud */ } this.stand = { zoom: 0, nacht: 0, jaar: 0, namen: [] }; }
  get loopt() { return this.aan && this.ac && this.ac.state === 'running'; }
  start() {
    this.aan = true; if (this.ac) { this.ac.resume(); this.m.gain.cancelScheduledValues(0); this.m.gain.setTargetAtTime(.9, this.ac.currentTime, .6); return; }
    const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.bouw(ac); this.mompel(); ac.onstatechange = () => { if (this.aan && ac.state !== 'running' && !document.hidden) setTimeout(() => this.aan && !document.hidden && ac.resume().catch(() => {}), 400); };
  }
  bouw(ac) {
    this.ac = ac; const m = this.m = ac.createGain(); m.gain.value = 0; m.gain.setTargetAtTime(.9, ac.currentTime, 1.2); const comp = ac.createDynamicsCompressor(); m.connect(comp).connect(ac.destination);
    const n = this.ruis = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, ac.sampleRate * 3.5, ac.sampleRate); for (let k = 0; k < 2; k++) { const c = ir.getChannelData(k); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / c.length, 2.8); }
    this.galm = ac.createConvolver(); this.galm.buffer = ir; const gg = ac.createGain(); gg.gain.value = .55; this.galm.connect(gg).connect(m);
    const bron = (f, type, q) => { const s = ac.createBufferSource(); s.buffer = n; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(m); s.start(0, Math.random() * 3); return { b, g }; };
    this.zee = bron(380, 'lowpass', .3); this.zee.g.gain.value = .02; const lfo = ac.createOscillator(), lg = this.golf = ac.createGain(); lfo.frequency.value = .09; lg.gain.value = .012; lfo.connect(lg).connect(this.zee.g.gain); lfo.start(); this.regen = bron(3200, 'highpass', .4);
    this.krekel = ac.createGain(); this.krekel.gain.value = 0; const ko = ac.createOscillator(), kt = ac.createOscillator(), kg = ac.createGain(); ko.frequency.value = 4300; kt.type = 'square'; kt.frequency.value = 17; kg.gain.value = 0; kt.connect(kg.gain); ko.connect(kg).connect(this.krekel).connect(this.galm); ko.start(); kt.start();
    this.koor = this.stem([1, 1.004, .5, 1.498], [.16, .14, .22, .06], .5); this.koor.uit.gain.value = 5;
  }
  // Eén keel: stembanden, ruis en drie formanten
  stem(ver, sterk, droog = .7, pan = 0) {
    const ac = this.ac, uit = ac.createGain(), v = ac.createGain(), s = ac.createGain(), sf = ac.createBiquadFilter(); v.gain.value = s.gain.value = 0; sf.type = 'bandpass';
    const F = [0, 1, 2].map(i => { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = [6, 11, 13][i]; const g = ac.createGain(); g.gain.value = [1, .65, .3][i]; f.connect(g).connect(v); return f; });
    const O = ver.map((k, i) => { const o = ac.createOscillator(); o.type = 'sawtooth'; const g = ac.createGain(); g.gain.value = sterk[i]; const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 4.2 + i * .37; vg.gain.value = 9; vib.connect(vg).connect(o.detune); vib.start(); o.connect(g); F.forEach(f => g.connect(f)); o.start(); return { o, k, vib }; });
    const rn = ac.createBufferSource(); rn.buffer = this.ruis; rn.loop = true; rn.connect(sf).connect(s); rn.start(0, Math.random() * 3); v.connect(uit); s.connect(uit); const p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (p.pan) p.pan.value = pan; const dr = ac.createGain(); dr.gain.value = droog; uit.connect(p); p.connect(dr).connect(this.m); p.connect(this.galm);
    return { uit, v, s, sf, F, O, eind: t => { O.forEach(q => { q.o.stop(t); q.vib.stop(t); }); rn.stop(t); setTimeout(() => uit.disconnect(), Math.max(0, (t - ac.currentTime) * 1000 + 200)); } };
  }
  // Zet klanken uit op een keel. rek 1 = gewone spraak. Geeft het eindtijdstip.
  spreek(k, f, t, rek, toon, vol = 1, wijs = null) {
    const g = Math.min(1.4, .018 * Math.sqrt(rek) * 2); let i = 0;
    for (const p of f) {
      if (p.stil) { k.v.gain.setTargetAtTime(0, t, g); k.s.gain.setTargetAtTime(0, t, g); t += .09 * rek; continue; }
      if (wijs) k.O.forEach(o => o.o.frequency.setTargetAtTime(toon * o.k * Math.pow(2, wijs(i) / 12), t, g * 1.5)); else k.O.forEach(o => o.o.frequency.setTargetAtTime(toon * o.k * (1.12 - .2 * i / f.length), t, .05)); i++;
      const zet = F => k.F.forEach((b, j) => b.frequency.setTargetAtTime(F[j], t, g)); let d;
      if (p.v) { d = .15 * p.lang * rek; zet(p.v[0]); k.v.gain.setTargetAtTime(vol * Math.max(.4, Math.min(2.6, .2 / luid(p.v[0], toon))), t, g); k.s.gain.setTargetAtTime(0, t, g * .5); if (p.v[1]) k.F.forEach((b, j) => b.frequency.setTargetAtTime(p.v[1][j], t + d * .45, d * .2)); }
      else if (p.m[0] === 'n' || p.m[0] === 'r') { d = .085 * (1 + (rek - 1) * .6); zet(p.m[1]); k.v.gain.setTargetAtTime(vol * .5, t, g * .7); k.s.gain.setTargetAtTime(0, t, g * .5); if (p.m[0] === 'r') for (let q = 0; q < 3 * Math.min(6, Math.sqrt(rek)); q++) { k.v.gain.setTargetAtTime(vol * .1, t + q * .04, .006); k.v.gain.setTargetAtTime(vol * .55, t + q * .04 + .02, .006); } }
      else if (p.m[0] === 's') { d = .1 * (1 + (rek - 1) * .3); k.sf.frequency.setValueAtTime(p.m[1], t); k.sf.Q.setValueAtTime(p.m[2], t); k.s.gain.setTargetAtTime(vol * p.m[3] * (rek > 3 ? .1 : .3), t, g * .8); k.v.gain.setTargetAtTime(p.m[4] ? vol * .18 : 0, t, g * .5); }
      else { const st = .055 + Math.min(.5, .03 * rek); d = st + .05; k.v.gain.setTargetAtTime(p.m[4] ? vol * .05 : 0, t, .012); k.s.gain.setTargetAtTime(0, t, .008); k.sf.frequency.setValueAtTime(p.m[1], t + st - .01); k.sf.Q.setValueAtTime(p.m[2], t + st - .01); k.s.gain.setTargetAtTime(vol * p.m[3] * .5, t + st, .002); k.s.gain.setTargetAtTime(0, t + st + .012, .018); }
      t += d;
    } k.v.gain.setTargetAtTime(0, t, g); k.s.gain.setTargetAtTime(0, t, g); return t;
  }
  stop() { this.aan = false; if (this.ac) { this.m.gain.setTargetAtTime(0, this.ac.currentTime, .3); setTimeout(() => { if (!this.aan) this.ac.suspend(); }, 1500); } }
  grond(w) { return 98 * Math.pow(2, [0, 2, 3, 5, 7, 8, 10][hash(kaal(w) || 'a') % 7] / 12); }
  // Hun toonladder is jouw woord: elke letter heeft één toon, en andere tonen bestaan niet.
  ladder() {
    const w = kaal(this.woord || 'a'); if (this.lw === w) return this.ld; this.lw = w; const L = [...new Set(w)], T = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22].slice(0, Math.max(3, L.length)), D = {}; if (L.length < 3) T.splice(1, 1); let k = hash(w); for (const l of L) { D[l] = T.length ? T.splice(k % T.length, 1)[0] : (k % 5) * 3; k = hash(w + l); } return this.ld = D;
  }
  halve(l) { const D = this.ladder(), q = kaal(l || '')[0]; if (q in D) return D[q]; const L = Object.values(D); return L[hash(q || 'a') % L.length]; }
  // Eén toon op het instrument van die eeuw: eerst neuriën, dan een snaar, dan een orgel.
  noot(hz, t, g = 1, duur = .5, pan = 0) {
    const ac = this.ac, j = this.stand.jaar, e = ac.createGain(), P = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), f = ac.createBiquadFilter(), O = [], osc = (m, a, type = 'sine') => { const o = ac.createOscillator(), q = ac.createGain(); o.type = type; o.frequency.value = hz * m; q.gain.value = a; o.connect(q).connect(f); O.push(o); return o; }; if (P.pan) P.pan.value = pan; f.type = 'lowpass'; f.connect(e).connect(P); P.connect(this.m); P.connect(this.galm); let eind;
    e.gain.setValueAtTime(0, t);
    if (j < 330) { f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .8; const o = osc(1, .55, 'sawtooth'), v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 4.6; vg.gain.value = 11; v.connect(vg).connect(o.detune); O.push(v); o.detune.setValueAtTime(-60, t); o.detune.linearRampToValueAtTime(0, t + .1); e.gain.linearRampToValueAtTime(.13 * g, t + .09); e.gain.setTargetAtTime(0, t + duur * .8, .12); eind = t + duur + .8; }
    else if (j < 720) { f.frequency.setValueAtTime(hz * 9, t); f.frequency.exponentialRampToValueAtTime(hz * 1.6, t + .5); osc(1, .6, 'sawtooth'); osc(2.003, .3, 'triangle'); e.gain.linearRampToValueAtTime(.13 * g, t + .004); e.gain.exponentialRampToValueAtTime(1e-4, t + 1.5); const b = ac.createBufferSource(), bf = ac.createBiquadFilter(), bg = ac.createGain(); b.buffer = this.ruis; bf.type = 'bandpass'; bf.frequency.value = 2400; bg.gain.setValueAtTime(.09 * g, t); bg.gain.exponentialRampToValueAtTime(1e-4, t + .03); b.connect(bf).connect(bg).connect(P); b.start(t, Math.random() * 3, .05); eind = t + 1.6; }
    else { f.frequency.value = 3400; for (const [m, a] of [[1, .5], [2, .34], [3, .16], [4, .16], [6, .05], [8, .05]]) osc(m, a).detune.value = Math.random() * 6 - 3; e.gain.linearRampToValueAtTime(.085 * g, t + .05); e.gain.setValueAtTime(.085 * g, t + duur); e.gain.setTargetAtTime(0, t + duur, .07); eind = t + duur + .6; }
    for (const o of O) { o.start(t); o.stop(eind); } O[0].onended = () => P.disconnect();
  }
  // Speelt een woord zoals het gespeld wordt. Een verdronken letter blijft een rust; zij houden dat voor ritme.
  speel(tekst, g = 1, tel = .34, pan = 0) {
    if (!this.loopt || this.stilte) return; const L = [...tekst.toLowerCase()].slice(0, 14); g *= 1.6; const j = this.stand.jaar, b = this.grond(this.woord || 'a') * 2, t = this.ac.currentTime + .03, wl = kaal(this.woord || ''), wg = this.weg >= 0 ? wl[this.weg] : '', weg = wg && wl.split(wg).length === 2 ? wg : ''; let q = 0;
    const st = j < 400 ? [[0, 1, 0]] : j < 800 ? [[0, 1, 0], [2, .5, 12]] : [[0, 1, 0], [2, .55, 12], [4, .5, -12]]; L.forEach((l, i) => { const k = kaal(l); if (!k) { q += tel; return; } const d = tel * ('aeiou'.includes(k) ? 1.5 : .85); if (k !== weg) for (const [na, v, o] of st) this.noot(b * Math.pow(2, (this.halve(k) + o) / 12), t + q + na * tel * 1.2, g * v, d * .95, pan + (na ? (na === 2 ? .4 : -.4) : 0)); q += d; });
  }
  plop() { if (!this.loopt) return; const t = this.ac.currentTime, o = this.ac.createOscillator(), e = this.ac.createGain(); o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(190, t + .09); e.gain.setValueAtTime(.2, t); e.gain.exponentialRampToValueAtTime(1e-4, t + .13); o.connect(e).connect(this.m); o.start(t); o.stop(t + .15); }
  zing(woord) { // het land zegt zijn woord één keer, in duizend jaar; het water rimpelt ook zonder geluid mee
    this.woord = woord; clearTimeout(this.t); this.weg = -1; this.T = tijdperken(woord); const toon = this.grond(woord); let nu = -1, adem = 0, uit = false;
    const volg = () => {
      this.t = setTimeout(volg, 90); const T = this.T, j = this.stand.jaar, k = this.koor, ac = this.ac; if (this.stilte || document.hidden || j < 0) { nu = -1; return; }
      const i = j >= 1000 ? -1 : T.findIndex(e => j < e.tot), e = T[i]; if (i < 0) { if (this.loopt && !uit) { uit = true; k.v.gain.setTargetAtTime(0, ac.currentTime, .4); k.s.gain.setTargetAtTime(0, ac.currentTime, .4); } return; } uit = false;
      const nieuw = i !== nu, snel = this.stand.snel, stom = e.i0 === this.weg; if (nieuw && nu >= 0 && T[nu].soort === 'p' && this.loopt && T[nu].i0 !== this.weg) this.plof(T[nu].p, ac.currentTime + .02); if (nieuw) { nu = i; adem = 0; }
      if ((adem -= .09) > 0) return; adem = snel ? .6 : 13; if (this.opLetter && !stom) this.opLetter(e.i0, snel ? 1.2 : 6); if (!this.loopt) return;
      const t = ac.currentTime + .02, p = e.p, vol = .42 * (1 - this.stand.zoom * .75), g = snel ? .05 : 1.1, hz = toon * Math.pow(2, this.halve(e.l) / 12); for (const x of [k.v.gain, k.s.gain]) x.cancelScheduledValues(t); k.O.forEach(o => o.o.frequency.setTargetAtTime(hz * o.k, t, g));
      if (stom || e.soort === 'p') { k.v.gain.setTargetAtTime(0, t, g * .5); k.s.gain.setTargetAtTime(0, t, g * .5); return; }
      const F = p.v ? p.v[0] : e.soort === 's' ? null : p.m[1]; if (F) { const d = (j - e.van) / (e.tot - e.van), Z = p.v && p.v[1] ? F.map((x, q) => x + (p.v[1][q] - x) * d) : F; k.F.forEach((b, q) => b.frequency.setTargetAtTime(Z[q], t, g)); k.v.gain.setTargetAtTime(vol * Math.max(.4, Math.min(2.6, .2 / luid(Z, hz))) * (p.v ? 1 : .6), t, g); k.s.gain.setTargetAtTime(0, t, g); if (e.soort === 'r' && !snel) for (let q = 0; q < 60; q++) k.v.gain.setTargetAtTime(vol * (q % 2 ? .75 : .2), t + 1 + q * .11, .03); }
      else { k.sf.frequency.setTargetAtTime(p.m[1], t, .05); k.sf.Q.setTargetAtTime(p.m[2], t, .05); k.s.gain.setTargetAtTime(vol * p.m[3] * .16, t, g); k.v.gain.setTargetAtTime(p.m[4] ? vol * .18 : 0, t, g); }
      if (!snel) { k.v.gain.setTargetAtTime(vol * .04, t + 8.5, 1.2); k.s.gain.setTargetAtTime(0, t + 8.5, 1.4); } // adem, en laat ook eens een poos met rust
    }; volg();
  }
  adem(aan) { const k = this.koor; if (!this.loopt || !k) return; const t = this.ac.currentTime; k.uit.gain.cancelScheduledValues(t); k.uit.gain.setTargetAtTime(aan ? 13 : 5, t, aan ? .5 : .9); if (aan) for (const x of [k.v.gain, k.s.gain]) { const w = x.value; x.cancelScheduledValues(t); x.setValueAtTime(w, t); } const e = this.T && this.T.find(e => this.stand.jaar < e.tot); if (aan && e) { if (e.soort === 's') k.s.gain.setTargetAtTime(.07, t, .3); else if (e.soort !== 'p') k.v.gain.setTargetAtTime(.32, t, .3); } }
  plof(p, t) { const k = this.stem([1], [.4], .9), sn = this.stand.snel; k.uit.gain.value = sn ? .7 : 1.1; k.sf.frequency.value = p.m[1]; k.sf.Q.value = p.m[2]; k.s.gain.setTargetAtTime(p.m[3] * .5, t, .003); k.s.gain.setTargetAtTime(0, t + .016, sn ? .02 : .06); k.eind(t + 1); if (!sn) this.dreun(.5); }
  tast(hoog) { // de kust onder je vinger: land bromt, zee zwijgt
    if (!this.ac || !this.aan) return; if (!this.tb) { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = 'triangle'; g.gain.value = 0; o.connect(g); g.connect(this.m); g.connect(this.galm); o.start(); this.tb = { o, g }; } const t = this.ac.currentTime; if (hoog > 0) this.tb.o.frequency.setTargetAtTime(150 * Math.pow(2, Math.min(2, hoog)), t, .03); this.tb.g.gain.setTargetAtTime(hoog > 0 ? .12 : 0, t, .02);
  }
  mompel() { // dichtbij: mensen die plaatsnamen noemen
    clearTimeout(this.mt); const s = this.stand; let w = 900; if (this.aan && this.ac && !this.stilte && s.zoom > .55 && s.namen.length && !document.hidden) { const r = Math.random; if (s.namen.length && r() < (s.nacht ? .55 : .14)) { this.speel(s.namen[r() * s.namen.length | 0], s.nacht ? .5 : .32, .46, r() - .5); this.mt = setTimeout(() => this.mompel(), 5200 + r() * 5000); return; } const k = this.stem([1], [.5], .8, r() * 1.4 - .7), t = this.ac.currentTime + .05; k.uit.gain.value = (s.zoom - .5) * 2.6 * (s.nacht ? .5 : 1); const z = s.namen[Math.floor(r() * s.namen.length)]; k.eind(this.spreek(k, fonemen(r() < .3 && s.woorden ? s.woorden[Math.floor(r() * s.woorden.length)] : z), t, 1.15 + r() * .5, 105 + r() * 150, .6) + .4); w = 900 + r() * 3200; } this.mt = setTimeout(() => this.mompel(), w);
  }
  zet(st) { Object.assign(this.stand, st); if (!this.ac) return; const t = this.ac.currentTime, z = this.stand.zoom, q = this.stilte ? 0 : 1; this.zee.g.gain.setTargetAtTime((.012 + z * .03) * q, t, .8); this.golf.gain.setTargetAtTime((.006 + z * .02) * q, t, .8); this.krekel.gain.setTargetAtTime(this.stand.nacht && z > .45 ? .006 * z * q : 0, t, 1); }
  bui(v) { if (this.ac) this.regen.g.gain.setTargetAtTime(v * .11, this.ac.currentTime, .15); }
  // De lezing: heel het land zegt één keer, verstaanbaar, het woord. Daarna is zelfs de zee stil.
  lezing(woord, lang) {
    if (!this.ac || !this.aan) return; this.stilte = true; this.zet({}); const t = this.ac.currentTime; this.koor.v.gain.cancelScheduledValues(t); this.koor.v.gain.setTargetAtTime(0, t, .5); this.koor.s.gain.setTargetAtTime(0, t, .2);
    const f = fonemen(woord).map(p => lang && p.i0 === lang.i0 ? { ...p, lang: (p.lang || 1) * (1 + lang.s) } : p); for (let i = 0; i < 11; i++) { const k = this.stem([1, 1.007], [.3, .25], .7, (i / 10 - .5) * 1.6); k.uit.gain.value = 1.5; k.eind(this.spreek(k, f, t + 2.2 + (i ? .02 + Math.random() * .09 : 0), 2.1, [98, 110, 131, 147, 165, 196, 208, 220, 247, 262, 123][i], .8) + .6); }
    setTimeout(() => { this.stilte = false; }, 13000);
  }
  antwoord(tekst) { // de vloot zingt terug
    clearTimeout(this.t); clearTimeout(this.at); if (!this.loopt) { this.at = setTimeout(() => this.antwoord(tekst), 1200); return; } const f = fonemen(tekst), t = this.ac.currentTime; this.koor.v.gain.cancelScheduledValues(t); this.koor.v.gain.setTargetAtTime(0, t, 1.2); const g = this.grond(this.woord || tekst) * 2; let e = 0;
    const L = f.filter(p => !p.stil).map(p => this.halve(p.l)); [0, 12, -12, 0, 12].forEach((n, i) => { const k = this.stem([1, 1.005, .997], [.16, .13, .13], .5, (i - 2) * .35); k.uit.gain.value = i > 2 ? 1.3 : 2.4; e = this.spreek(k, f, t + .4 + (i > 2 ? (i - 2) * 2.4 : i * .2), 5.5, g * Math.pow(2, n / 12), .7, q => L[q] || 0); k.eind(e + 2.5); }); this.at = setTimeout(() => this.antwoord(tekst), (e - t + 9) * 1000);
  }
  los(tekst, rek, toon, vol = .7, na = 0, pan = 0) { if (!this.loopt) return; const k = this.stem([1], [.5], .8, pan), t = this.ac.currentTime + .03 + na; k.uit.gain.value = vol * 3; k.eind(this.spreek(k, fonemen(tekst), t, rek, toon, .8) + .5); }
  blaat(v) { if (!this.loopt) return; const k = this.stem([1], [.5], .8, 0), t = this.ac.currentTime + .03; k.uit.gain.value = 1.1; k.O[0].vib.frequency.value = 9; const e = this.spreek(k, [{ m: M.b }, { v: v === 'a' || v === 'e' ? V.e : V[v] || V.e, lang: 3.4 }], t, 1.2, 300, .8); for (let i = 0; i < 6; i++) k.uit.gain.setValueAtTime(i % 2 ? .6 : 1.2, t + .16 + i * .07); k.eind(e + .4); }
  echo(n) { [...n].slice(0, 5).forEach((_, i) => this.los(n.slice(i), 1.7, 190 - i * 6, 1.4 * Math.pow(.55, i), i * .85, (i % 2 ? .6 : -.6) * (i ? 1 : 0))); }
  dreun(hard = 1) { if (!this.loopt) return; { const t = this.ac.currentTime, b = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), e = this.ac.createGain(); b.buffer = this.ruis; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(420, t + .9); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.3 * hard, t + .02); for (let i = 1; i < 9; i++) e.gain.setTargetAtTime(.3 * hard * Math.pow(.66, i) * (i % 2 ? .5 : 1), t + i * .11, .03); e.gain.setTargetAtTime(0, t + 1, .1); b.connect(f).connect(e); e.connect(this.m); e.connect(this.galm); b.start(t, Math.random() * 2, 1.8); } { const t = this.ac.currentTime; for (const [f, a, d] of [[210, .1, .5], [330, .05, .3], [147, .14, .8]]) { const o = this.ac.createOscillator(), e = this.ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * hard, t + .02); e.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(e); e.connect(this.m); e.connect(this.galm); o.start(t); o.stop(t + d + .1); } } const t = this.ac.currentTime, o = this.ac.createOscillator(), e = this.ac.createGain(); o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(31, t + 1.2); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.5 * hard, t + .03); e.gain.exponentialRampToValueAtTime(1e-4, t + 1.6); o.connect(e); e.connect(this.m); o.start(t); o.stop(t + 1.7); }
  klok(i) { if (!this.loopt) return; const t = this.ac.currentTime, f = 2 * this.grond(this.woord || 'a') * Math.pow(2, this.halve(kaal(this.woord || 'a')[i]) / 12); for (const s of [0, 1.1]) for (const [m, a, d] of [[1, .08, 3], [2, .045, 2], [2.38, .035, 1.6], [3, .04, 1.2], [.5, .06, 3.4]]) { const o = this.ac.createOscillator(), e = this.ac.createGain(); o.frequency.value = f * m; e.gain.setValueAtTime(0, t + s); e.gain.linearRampToValueAtTime(a, t + s + .005); e.gain.exponentialRampToValueAtTime(1e-4, t + s + d); o.connect(e); e.connect(this.m); e.connect(this.galm); o.start(t + s); o.stop(t + s + d); } }
  klop(v = 1) { // knokkels op hout
    if (!this.ac || !this.aan) return; const t = this.ac.currentTime; for (const [f, a, d] of [[210, .32, .09], [390, .16, .05], [940, .05, .025]]) { const o = this.ac.createOscillator(), e = this.ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.25, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); e.gain.setValueAtTime(a * v, t); e.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(e); e.connect(this.m); e.connect(this.galm); o.start(t); o.stop(t + d + .02); }
  }
  zwijg() { clearTimeout(this.at); clearTimeout(this.t); }
  tik(g = 1) { // elke gebeurtenis speelt een stukje verder in het woord
    if (!this.ac || !this.aan || this.stilte) return; const w = kaal(this.woord || 'a'), n = Math.max(1, Math.min(5, g * 2 - 1)); this.n = (this.n ?? -1) + 1; const i = this.n % w.length; this.n += n - 1; this.speel((w + w + w + w).slice(i, i + n), .55 + g * .12, .26);
  }
}
