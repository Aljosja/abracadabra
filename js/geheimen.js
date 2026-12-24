// Dingen die je vindt door eraan te zitten: schapen, boten, torens, bergen, binnenzeeën.
import { LETTERTYPE } from './land.js';
import { hoofd } from './taal.js';

export class Kudde {
  constructor() { this.s = []; this.spoor = null; this.tikken = 0; }
  zet(lijst) { const oud = this.s; this.s = []; for (let i = 0; i < lijst.length; i += 8) { const o = oud.find(q => q.hx === lijst[i] && q.hy === lijst[i + 1]); this.s.push(o || { x: lijst[i], y: lijst[i + 1], hx: lijst[i], hy: lijst[i + 1], g: lijst[i + 2], r: lijst[i + 3], t: Math.random() * 9, hop: 0, doel: null }); } }
  dichtst(x, y, max) { let b = null, bd = max; for (const s of this.s) { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; b = s; } } return b; }
  volg(x, y) { const sp = this.spoor, l = sp[sp.length - 1]; if (!l || Math.hypot(l[0] - x, l[1] - y) > 1.2) sp.push([x, y]); if (sp.length < 2) return; let tot = 0; const c = [0]; for (let i = 1; i < sp.length; i++) c.push(tot += Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1])); const n = this.groep.length; this.groep.forEach((s, i) => { const w = tot * (1 - i / Math.max(1, n - 1)); let k = 1; while (k < c.length - 1 && c[k] < w) k++; const a = Math.min(1, Math.max(0, (w - c[k - 1]) / Math.max(.001, c[k] - c[k - 1]))); s.doel = [sp[k - 1][0] * (1 - a) + sp[k][0] * a, sp[k - 1][1] * (1 - a) + sp[k][1] * a]; }); }
  begin(s) { this.scherm = []; this.spoor = [[s.x, s.y]]; this.groep = this.s.slice().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)).slice(0, 26); }
  klaar() { const sp = this.spoor; this.spoor = null; return sp; }
  vrij() { for (const s of this.s) s.doel = null; }
  data(tijd, dt, hoogte) {
    const u = new Float32Array(this.s.length * 8); this.s.forEach((s, i) => {
      const w = Math.sin(tijd * .13 + s.t * 7), X = s.doel ? s.doel[0] : s.hx + w * 1.4, Y = s.doel ? s.doel[1] : s.hy + Math.cos(tijd * .11 + s.t * 5) * 1.4, dx = X - s.x, dy = Y - s.y, d = Math.hypot(dx, dy), v = Math.min(d, dt * (s.doel ? 9 : .5)); if (d > .05) { const nx = s.x + dx / d * v, ny = s.y + dy / d * v; if (hoogte(nx, ny) > .1) { s.x = nx; s.y = ny; } let a = Math.atan2(dy, dx) - s.r; while (a > 3.14) a -= 6.28; while (a < -3.14) a += 6.28; s.r += a * Math.min(1, dt * 4); }
      s.hop = Math.max(0, s.hop - dt * 1.6); s.dik = (s.dik || 1) + ((s.doel ? 1.7 : 1) - (s.dik || 1)) * Math.min(1, dt * 3); u.set([s.x, s.y, s.g * s.dik, s.r, 1, 1, 1, Math.min(.9, Math.sin(s.hop * 3.14159) * .9 + (s.doel && d > .4 ? Math.abs(Math.sin(tijd * 9 + s.t)) * .12 : 0))], i * 8);
    }); return u;
  }
}

// Welke letter lopen de schapen? Vergelijkt het spoor met de vormen van het alfabet.
const N = 22; let vormen = null;
function norm(p) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), s = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) || 1, dx = (s - (Math.max(...xs) - x0)) / 2, dy = (s - (Math.max(...ys) - y0)) / 2; return p.map(q => [(q[0] - x0 + dx) / s * (N - 1), (q[1] - y0 + dy) / s * (N - 1)]); }
function maakVormen() {
  const c = document.createElement('canvas'); c.width = c.height = 60; const g = c.getContext('2d', { willReadFrequently: true }); vormen = [];
  for (const l of 'abcdefghijklmnopqrstuvwxyz') for (const [t, f] of [[l, `400 44px ${LETTERTYPE}`], [l, '300 44px sans-serif'], [l.toUpperCase(), '300 40px sans-serif']]) { g.clearRect(0, 0, 60, 60); g.font = f; g.textAlign = 'center'; g.fillText(t, 30, 42); const d = g.getImageData(0, 0, 60, 60).data, p = []; for (let y = 0; y < 60; y += 2) for (let x = 0; x < 60; x += 2) if (d[(y * 60 + x) * 4 + 3] > 110) p.push([x, y]); if (p.length > 4) vormen.push({ l, p: norm(p) }); }
}
export function leesSpoor(ruw) {
  const sp = []; ruw.forEach((p, i) => { const o = ruw[i - 1] || p, n = Math.max(1, Math.min(12, Math.hypot(p[0] - o[0], p[1] - o[1]) / 6 | 0)); for (let k = 1; k <= n; k++) sp.push([o[0] + (p[0] - o[0]) * k / n, o[1] + (p[1] - o[1]) * k / n]); });
  if (sp.length < 6) return null; if (!vormen) maakVormen(); const q = norm(sp), af = (a, b) => { let s = 0; for (const p of a) { let m = 1e9; for (const r of b) { const d = (p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2; if (d < m) m = d; } s += Math.sqrt(m); } return s / a.length; };
  let b = null, bs = 9; for (const v of vormen) { const s = af(q, v.p) + af(v.p, q); if (s < bs) { bs = s; b = v.l; } } return bs < 4.6 ? b : null;
}

const SCHAAP = ['Het schaap kijkt op. Verder niets.', 'Het schaap springt, uit beleefdheid.', 'Hetzelfde schaap. Het kent u nu.', 'Het schaap doet of het kauwt.', 'Een schaap heeft geen mening, maar wel een gezicht erbij.', 'Het schaap wacht even of er nog iets komt.', 'Het schaap heeft u gezien. Het zegt niets.'];
export function vind(p, { volk, beeld, bouw, kudde, klank, boten }) { // p = landpunt, geeft { tekst } of null
  const h = volk.land.haal, ruim = h * .22, s = kudde.dichtst(p[0], p[1], ruim);
  if (s) { s.hop = 1; klank.blaat(volk.taal.V[0] || 'e'); return { tekst: SCHAAP[Math.min(kudde.tikken++, SCHAAP.length - 1) % SCHAAP.length] }; }
  for (let i = 0; i < boten.length; i += 8) if (Math.hypot(boten[i] - p[0], boten[i + 1] - p[1]) < ruim * 1.3) { bouw.keer = (bouw.keer || new Map()); const k = i / 8; bouw.keer.set(k, !bouw.keer.get(k)); klank.tik(1); return { tekst: ['De boot keert om. Iemand was iets vergeten.', 'De schipper kijkt omhoog en vaart, zonder te weten waarom, de andere kant op.', 'De boot draait. De passagiers doen of dat de bedoeling was.'][k % 3] }; }
  const st = volk.familie.steen; if (st && Math.hypot(st.x - p[0], st.y - p[1]) < h * .12) { klank.los(volk.familie.stam, 2.6, 140, .8); return { tekst: volk.jaar < 107 ? 'Een steen met een stok erin. Er zitten twee mensen op. Ze schuiven niet op, maar ze zouden het doen.' : volk.jaar < 873 ? `Een steen${st.stok ? ' met een stok erin' : ' met een gat, en daarin een rondje lucht'}. Aan de ene kant is hij iets meer uitgesleten dan aan de andere.` : volk.jaar < 1000 ? `Een steen met een stok erin. Er zit iemand. De andere helft is vrijgehouden.` : 'De steen is warm.' }; }
  for (const d of volk.leef) if (d.toren && Math.hypot(d.x - p[0], d.y - p[1]) < ruim) return null;
  for (const t of volk.toppen) if (Math.hypot(t.x - p[0], t.y - p[1]) < h * .4) { const n = t.naam.toLowerCase(), e = [...n].map((_, i) => n.slice(i)).slice(0, 5); klank.echo(n); return { tekst: hoofd(e.join('... ')) + '.' }; }
  for (const z of volk.zeeen) if (Math.hypot(z.x - p[0], z.y - p[1]) < Math.sqrt(z.opp) * .6) { klank.tik(1); beeld.plons = [p[0], p[1], 0]; return { tekst: `U gooit een steentje in de ${z.naam}. Even later komt er een steentje terug.` }; }
  return null;
}
