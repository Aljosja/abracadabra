// De mensen zelf. Eenenveertig om te beginnen. Ze kijken nooit omhoog, op één keer na.
import { toeval } from './toeval.js';
const JAS = [[.70, .28, .24], [.24, .34, .52], [.86, .70, .40], [.42, .52, .40], [.55, .36, .50], [.90, .86, .78], [.32, .28, .38]];
const glad = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export class Mensen {
  constructor(volk, bouw) { this.v = volk; this.b = bouw; this.dorp = new Map(); this.klok = 0; this.aan = null; this.op = 0; this.stip = null; }
  groep(d) {
    if (this.dorp.has(d.id)) return this.dorp.get(d.id); const r = toeval('mensen' + this.v.woord + d.id), h = this.v.land.haal, P = this.b.plekken(d).map(p => [p[0], p[1]]), b = this.b; while (P.length < 5) P.push([d.x + (r() - .5) * h * .12, d.y + (r() - .5) * h * .12]);
    const vrij = (a, c) => { for (let i = 1; i < 6; i++) if (b.h(a[0] + (c[0] - a[0]) * i / 6, a[1] + (c[1] - a[1]) * i / 6) < .12) return false; return true; };
    const g = Array.from({ length: 41 }, (_, i) => { let p = P[r.int(Math.min(P.length, 14))]; const route = [p]; for (let q = 0; q < 5; q++) { const n = P[r.int(Math.min(P.length, 14))]; if (n !== p && vrij(p, n)) { route.push(n); p = n; } } if (route.length > 1 && !vrij(p, route[0])) route.push(...route.slice(1, -1).reverse()); return { route, f: r() * 40, v: 5 + r() * 6, zij: [(r() - .5) * h * .05, (r() - .5) * h * .05], jas: JAS[r.int(7)], klein: r.kans(.25) ? .68 : .92 + r() * .16, i }; });
    this.dorp.set(d.id, g); return g;
  }
  plek(m) { const n = m.route.length, q = (this.klok + m.f) / m.v, k = Math.floor(q), a = m.route[k % n], b = m.route[(k + 1) % n], t = Math.min(1, (q - k) * 1.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t + m.zij[0], a[1] + (b[1] - a[1]) * t + m.zij[1], Math.atan2(b[1] - a[1], b[0] - a[0]), t < 1 && l > .1 ? 1 : 0]; }
  // jaar 0: leeg land, één boot
  begin(tijd) {
    const d = this.v.dorpen[0], h = this.v.land.haal; if (!d) return null; let best = null, bl = -1;
    for (let a = 0; a < 24; a++) { const c = Math.cos(a * .2618), s = Math.sin(a * .2618); let kust = 0, l = 0; for (let q = 1; q < h * 7; q++) { const w = this.b.h(d.x + c * q, d.y + s * q) <= 0; if (!kust) { if (w) kust = q; else if (q > h * 1.2) break; } else if (w) l++; else break; } const pun = Math.min(l, h * 3.4) - kust * 1.6; if (kust && pun > bl) { bl = pun; best = { c, s, kust, l: Math.min(l, h * 3.4) }; } }
    if (!best) return null; const { c, s, kust, l } = best; this.aan = { t: tijd, d, wal: [d.x + c * (kust - 1), d.y + s * (kust - 1)], boot: [d.x + c * (kust + h * .07), d.y + s * (kust + h * .07)], ver: [d.x + c * (kust + l), d.y + s * (kust + l)], hoek: Math.atan2(-s, -c) }; return this.aan;
  }
  raak(x, y, beeld, tijd) { let b = null, bd = 15; const c = beeld.cam, h = this.v.land.haal; if (c.zoom < .5 || this.v.jaar > 957) return null; for (const d of this.v.leef) { if (Math.hypot(d.x - c.x, d.y - c.z) > h * 3.2) continue; const n = this.v.jaar < 20 ? 41 : Math.min(24, 5 + d.inw / 90 | 0); for (const m of this.groep(d).slice(0, n)) { const p = this.plek(m), q = beeld.projecteer(p[0], beeld.hoogte(p[0], p[1]) + h * .02, p[1]); if (!q) continue; const a = Math.hypot(q[0] - x, q[1] - y); if (a < bd) { bd = a; b = m; } } } return b && { m: b, a: bd }; }
  bezig(tijd) { return !!this.aan && tijd - this.aan.t < 16.5; }
  toon(tijd, dt, beeld, stil) {
    if (!stil) this.klok += dt; const v = this.v, h = v.land.haal, mens = [], kop = [], boot = [], z = beeld.cam.zoom, c = beeld.cam;
    if (z > .38 && v.jaar < 958) for (const d of v.leef) {
      if (Math.hypot(d.x - c.x, d.y - c.z) > h * 3.2) continue; const a = this.aan && this.aan.d === d ? this.aan : null, n = v.jaar < 20 ? 41 : Math.min(24, 5 + d.inw / 90 | 0), g = this.groep(d);
      for (let i = 0; i < n; i++) {
        const m = g[i], s = h * .034 * m.klein; let [x, y, hoek, loopt] = this.plek(m); const B = this.bang; if (B && d.letter === B.k) { const l = Math.hypot(x - B.p[0], y - B.p[1]) || 1, w = Math.min(h * .5, B.t * h * .05) * (.6 + (i % 5) * .12), X = x + (x - B.p[0]) / l * w, Y = y + (y - B.p[1]) / l * w; if (this.b.h(X, Y) > .1) { hoek = Math.atan2(Y - y, X - x); x = X; y = Y; } loopt = 1; } const hop = m.hop && tijd - m.hop < .7 ? Math.sin((tijd - m.hop) * 4.5) * .5 : 0;
        if (a) { const t = tijd - a.t - 9 - i * .13; if (t < 0) continue; const f = glad(t / 2.6); if (f < 1) { hoek = Math.atan2(y - a.wal[1], x - a.wal[0]); loopt = 1; x = a.wal[0] + (x - a.wal[0]) * f; y = a.wal[1] + (y - a.wal[1]) * f; } }
        if (stil) loopt = 0; mens.push(x, y, s, -hoek, ...m.jas, hop > 0 ? hop : loopt ? .02 + .035 * Math.abs(Math.sin(this.klok * 8 + m.f)) : 0);
        if (this.op) { const f = glad((tijd - this.op - (m.f % 7) * .09) / .35) * (1 - glad((tijd - this.op - 13) / .5)); if (f > .02) kop.push(x, y, h * .0125 * f * (.8 + m.klein * .3), 0, 1, 1, 1, -1); }
      }
    }
    if (this.aan) { const a = this.aan, t = tijd - a.t, f = 1 - Math.pow(1 - Math.min(1, t / 8.6), 2.2), weg = glad((v.jaar - 6) / 12); if (weg < 1) boot.push(a.ver[0] + (a.boot[0] - a.ver[0]) * f, a.ver[1] + (a.boot[1] - a.ver[1]) * f, h * .13 * (1 - weg), -a.hoek, 1, 1, 1, 2); else this.aan = null; }
    const S = v.familie.steen; beeld.zet('steen', S ? [S.x, S.y, h * .055, 1, 1, 1, 1, 0] : []); beeld.zet('staf', S && S.stok ? [S.x, S.y, h * .055, 0, 1, 1, 1, 0] : []);
    if (S && z > .38 && (v.jaar < 107 || v.jaar >= 873)) for (const q of v.jaar < 107 ? [-1, 1] : [1]) mens.push(S.x + q * h * .018, S.y + h * .008, h * .031, 0, ...(q < 0 ? JAS[1] : JAS[2]), .16);
    if (this.erbij) this.erbij(mens); beeld.zet('mens', mens); beeld.zet('gezicht', kop); return boot;
  }
  // Alle gezichten, van heel hoog: lichtpuntjes op de halen van de letter.
  punten(beeld, k, uit) {
    if (!this.stip) { const L = this.v.land, r = toeval('stip' + this.v.woord), p = []; for (let q = 0; q < 60000 && p.length < 110 * Math.min(8, L.letters.length); q++) { const x = r.int(L.W), y = r.int(L.H), i = y * L.W + x; if (L.gewest[i] >= 0 && this.b.h(x, y) > L.haal * .05) p.push([x, y, r()]); } this.stip = p; }
    const h = this.v.land.haal; for (const [x, y, r] of this.stip) { const a = Math.max(0, Math.min(1, k * 1.8 - r * .8)); if (a) uit.push(x, Math.max(0, beeld.hoogte(x, y)) + h * .05, y, h * .15, 1, .86, .66, a * .95); }
  }
}
