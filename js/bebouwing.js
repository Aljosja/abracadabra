// Huizen, wegen, akkers, bossen, boten: alles wat het volk op het land achterlaat.
import { toeval } from './toeval.js';
const DAK = [[.76, .33, .24], [.70, .42, .28], [.55, .32, .36], [.80, .50, .30], [.42, .40, .52]];

import { ruines } from './eerder.js';
export class Bebouwing {
  constructor(volk) {
    this.v = volk; this.L = volk.land; this.paden = new Map(); const { W, H } = this.L; this.st = 4; this.gw = Math.ceil(W / 4); this.gh = Math.ceil(H / 4);
    this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H; this.g = this.c.getContext('2d', { willReadFrequently: true });
    this.c2 = document.createElement('canvas'); this.c2.width = W; this.c2.height = H; this.g2 = this.c2.getContext('2d', { willReadFrequently: true });
    this.plek = new Map(); this.boten = [];
  }
  h(x, y) { const { W, H, tex } = this.L; if (x < 0 || y < 0 || x >= W || y >= H) return -9; return tex[((y | 0) * W + (x | 0)) * 4]; }
  // goedkoopste weg over land; water kost veel en wordt een veerdienst
  pad(a, b) {
    const k = a.id + '-' + b.id; if (this.paden.has(k)) return this.paden.get(k); const { gw, gh, st } = this, N = gw * gh, d = new Float64Array(N).fill(1e9), van = new Int32Array(N).fill(-1), s = ((a.y / st) | 0) * gw + ((a.x / st) | 0), e = ((b.y / st) | 0) * gw + ((b.x / st) | 0);
    const hoop = [[0, s]]; d[s] = 0; const op = v => { let i = hoop.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (hoop[p][0] <= v[0]) break; hoop[i] = hoop[p]; i = p; } hoop[i] = v; }, af = () => { const t = hoop[0], l = hoop.pop(); if (hoop.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hoop.length) break; if (c + 1 < hoop.length && hoop[c + 1][0] < hoop[c][0]) c++; if (hoop[c][0] >= l[0]) break; hoop[i] = hoop[c]; i = c; } hoop[i] = l; } return t; };
    while (hoop.length) { const [c, i] = af(); if (i === e) break; if (c > d[i]) continue; const x = i % gw, y = (i / gw) | 0, hi = this.h(x * st, y * st); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + p, Y = y + q; if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue; const hj = this.h(X * st, Y * st), j = Y * gw + X, nd = c + Math.hypot(p, q) * (hj <= 0 ? 3.2 : 1 + Math.max(0, hj) * .12) + (hj > 0 && hi > 0 ? Math.abs(hj - hi) * 1.6 : 0) + ((hj > 0) !== (hi > 0) ? 6 : 0); if (nd < d[j]) { d[j] = nd; van[j] = i; op([nd, j]); } } }
    let p = [], i = e; while (i >= 0 && i !== s) { p.push([(i % gw + .5) * st, ((i / gw | 0) + .5) * st]); i = van[i]; } p.push([a.x, a.y]); p[0] = [b.x, b.y]; p.reverse();
    for (let k = 0; k < 2; k++) p = p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4] : q);
    this.paden.set(k, p); return p;
  }
  plekken(d) { // vaste bouwvolgorde per dorp
    if (this.plek.has(d.id)) return this.plek.get(d.id); const r = toeval('huis' + this.v.woord + d.id), u = [], s = this.L.haal * .062;
    for (let i = 0; i < 400 && u.length < 64; i++) { const a = i * 2.39996 + r() * .5, q = Math.sqrt(i) * s * 1.02 + r() * s * .4, x = d.x + Math.cos(a) * q * 1.25, y = d.y + Math.sin(a) * q; const h = this.h(x, y); if (h < .25 || this.L.tex[((y | 0) * this.L.W + (x | 0)) * 4 + 2] > .4) continue; if (Math.hypot(this.h(x + 2, y) - h, this.h(x, y + 2) - h) > 1.7) continue; u.push([x, y, s * (.85 + r() * .35), Math.round(r() * 2) * .8 + d.id, r.int(3)]); }
    this.plek.set(d.id, u); return u;
  }
  werkBij(beeld) {
    const v = this.v, { W, H, haal } = this.L, huis = [], toren = [], schaap = [], g = this.g, g2 = this.g2; this.boten = [];
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g2.fillStyle = '#000'; g2.fillRect(0, 0, W, H); g.globalCompositeOperation = g2.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
    const bol = (c, x, y, r, k, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${k},${a})`); q.addColorStop(.5, `rgba(${k},${a * .45})`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const n of v.nat) { const a = 1 - (v.jaar - n.jaar) / 160; if (a > 0) bol(g, n.x, n.y, haal * 1.3, '0,0,255', a * .9); }
    const S = v.familie.steen; for (const d of v.jaar < 1 ? [] : v.leef) {
      const n = Math.max(3, Math.min(64, Math.round(3 + d.inw / 34))), P = this.plekken(d), r = toeval('dorp' + d.id + v.woord), dk = DAK[(d.letter + r.int(2)) % DAK.length];
      P.slice(0, n).forEach((p, i) => { if (S && Math.hypot(p[0] - S.x, p[1] - S.y) < haal * .16) return; const f = .85 + (i * 37 % 10) / 33; huis.push(p[0], p[1], p[2], p[3], dk[0] * f, dk[1] * f, dk[2] * f, 0); });
      if (v.jaar > 170 && (d.id % 3 === 0 || d.inw > 900)) toren.push(d.x, d.y, haal * .06, d.id, dk[0], dk[1], dk[2], 0);
      const opp = Math.min(1, d.inw / 900), R = haal * (.32 + .5 * opp);
      for (let i = 0; i < 5 + opp * 9; i++) { const a = r() * 6.28, q = R * (.35 + r() * .75), x = d.x + Math.cos(a) * q, y = d.y + Math.sin(a) * q, h = this.h(x, y), s = haal * (.1 + r() * .1), t = r() * 3; if (h < .5 || h > haal * .3) continue; g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = `rgb(0,${150 + r.int(100)},0)`; g.fillRect(-s, -s * .55, s * 2, s * 1.1); g.restore(); if (r.kans(.6) && !(d.kaal > v.jaar)) schaap.push(x, y, haal * .034, a * 3, 1, 1, 1, 0), schaap.push(x + 1.1, y + .7, haal * .032, a * 5, 1, 1, 1, 0); }
      if (!(d.dut > v.jaar)) bol(g2, d.x, d.y, haal * (d.wakker > v.jaar ? 1.5 : 1) * (.3 + .55 * opp), '255,255,255', .4 + .5 * opp);
    }
    if (v.jaar > 24) for (const [a, b] of v.wegen) {
      const p = this.pad(v.dorpen[a], v.dorpen[b]); g.strokeStyle = 'rgb(255,0,0)'; g.lineWidth = Math.min(1.5, .7 + v.jaar / 900); g.beginPath(); let nat = true, over = [];
      p.forEach(([x, y]) => { const l = this.h(x, y) > 0; if (l) { nat ? g.moveTo(x, y) : g.lineTo(x, y); if (over.length > 2) this.boten.push(over); over = []; } else over.push([x, y]); nat = !l; }); g.stroke();
    }
    const A = g.getImageData(0, 0, W, H), B = g2.getImageData(0, 0, W, H).data; for (let i = 0; i < W * H; i++) A.data[i * 4 + 3] = B[i * 4];
    // land dat onder akkers ligt is geen bos meer
    const boom = [], oer = Math.max(.3, 1 - Math.max(0, v.jaar - 60) / 560); for (const [x, y, s] of this.L.bomen) { if ((x * 7.13 + y * 3.77) % 1 > oer) continue; const k = ((y | 0) * W + (x | 0)) * 4; if (S && Math.hypot(x - S.x, y - S.y) < haal * .13 ||A.data[k + 1] > 40 || A.data[k] > 60 || A.data[k + 3] > 120) continue; const f = .8 + s * .5; boom.push(x, y, haal * (.05 + s * .035), s * 6, .30 * f, .46 * f, .36 * f, 1); }
    if (v.jaar > 610) for (const d of v.leef) { const r = toeval('aanplant' + v.woord + d.id), a = r() * 6.28, q = haal * (.45 + r() * .25), t = r() * 3, n = Math.min(6, 2 + (v.jaar - 610) / 50 | 0); for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const u = (i - n / 2) * haal * .07, w = (j - 3) * haal * .055, x = d.x + Math.cos(a) * q + u * Math.cos(t) - w * Math.sin(t), y = d.y + Math.sin(a) * q + u * Math.sin(t) + w * Math.cos(t), h = this.h(x, y); if (h > .4 && h < haal * .4 && A.data[((y | 0) * W + (x | 0)) * 4] < 60) boom.push(x, y, haal * .042, i, .36, .52, .34, 1); } } // aanplant, in rijen
    beeld.cultuur({ W, H, data: new Uint8Array(A.data.buffer) }); beeld.zet('huis', huis); beeld.zet('ruine', ruines(v)); beeld.zet('toren', toren); this.schapen = schaap; beeld.zet('boom', boom);
  }
  // veerboten pendelen, elke route een eigen tempo
  varen(tijd, beeld) {
    const u = [], v = [], h = this.L.haal; this.boten.slice(0, 40).forEach((p, i) => { const l = p.length - 1, t = (tijd * .035 * 26 / Math.max(8, l) + i * .37) % 2, om = this.keer && this.keer.get(i), f = om ? 1 - (t > 1 ? 2 - t : t) : (t > 1 ? 2 - t : t), q = f * l, k = Math.min(l - 1, q | 0), a = q - k, x = p[k][0] * (1 - a) + p[k + 1][0] * a, y = p[k][1] * (1 - a) + p[k + 1][1] * a, dx = (p[k + 1][0] - p[k][0]) * ((t > 1) !== !!om ? -1 : 1), dy = (p[k + 1][1] - p[k][1]) * ((t > 1) !== !!om ? -1 : 1); u.push(x, y, h * .075, Math.atan2(dy, dx), 1, 1, 1, 2); v.push(x, h * .1, y, h * .35, 1, .65, .3, .8); });
    const V = this.v.vlek; if (V && V.dorp == null && this.v.jaar > V.jaar + 130 && this.v.jaar < 957) { u.push(V.x, V.y, h * .1, .6 + Math.sin(tijd * .3) * .12, .9, .4, .3, 2); for (let i = 0; i < 2; i++) v.push(V.x, h * .2, V.y, h * (.3 + .25 * Math.max(0, Math.sin(tijd * 1.3))), 1, .8, .45, .9); }
    return { boten: u, lichten: v };
  }
}

// Het antwoord, in lantaarns op het water.
export function vloot(land, volk, tekst, zet, maat = .94) {
  const m = zet(tekst, 512, .02), { W, H } = land, br = W * maat, s = br / m.W, hoog = m.H * s, y0 = H - land.haal * .3, x0 = (W - br) / 2, p = [], r = toeval('vloot' + tekst);
  let opp = 0; for (let i = 0; i < m.masker.length; i++) if (m.masker[i] > .5) opp++; const stap = Math.max(3, Math.sqrt(opp / (maat > .6 ? 420 : 130)));
  for (let y = stap / 2; y < m.H; y += stap) for (let x = stap / 2 + ((y / stap | 0) % 2) * stap / 2; x < m.W; x += stap) if (m.masker[(y | 0) * m.W + (x | 0)] > .5) p.push([x0 + (x + r() * 1.5) * s, y0 + (y + r() * 1.5) * s]);
  const D = volk.leef; return { hoog, y0, x0, br, boten: r.schud(p).map((q, i) => { const d = r.kies(D); return { x: d.x, y: d.y, X: q[0], Y: q[1], t: r() * 5 + i / p.length * 2.5, d: 4 + r() * 3, k: (r() - .5) * land.haal * 3, f: r() * 6 }; }) };
}
