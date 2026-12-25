// Belletje trekken bij mensen die niet weten dat jij er bent. En eeuwen later kloppen zij terug.
import { toeval } from './toeval.js';
const tel = r => { let t = 'tik'; const k = Math.min(...r); for (const g of r) t += (g > k * 1.6 ? ', ' : '-') + 'tik'; return t; };
const EEN = [
  (n, p) => `Klop klop. In ${n} gaat een deur open. ${p} kijkt links, kijkt rechts. Niemand.`,
  (n, p) => `Klop klop. Weer niemand. "Heel grappig," zegt ${p} tegen de lege straat.`,
  (n, p) => `De buurman krijgt de schuld. De buurman sliep. Nu niet meer.`,
  (n, p) => `${p} staat al achter de deur te wachten, met de hand op de klink. Klop klop. Open! Niemand.`,
  (n, p) => `Men doet in ${n} niet meer open, maar zet wel een koekje op de drempel.`,
];
const ROD = [
  p => `${p} heeft het brood niet zelf gebakken.`, p => `Niet kijken. Links van je. Dat is hem.`, (p, n) => `Ik verhuis. Niemand in ${n} weet het nog.`, p => `Mijn moeder denkt dat dit een dans is.`, p => `${p} praat de hele dag. Kijk naar zijn handen: daar staat niets in.`, p => `Jij bent aan de beurt om te doen alsof je het niet weet.`, p => `Hij zong gisteren vals. Zie je hoe trots hij is? Laten we het zo houden.`, (p, n) => `Je hebt weer koude handen. Je mompelt.`, p => `Ik kan met jou praten terwijl zij praten. Dat is het mooiste.`, p => `${p} lacht met zijn mond en niet met zijn schouders.`, p => `Zeg dat nog eens. Je maakte van "schip" een "schoonzus".`, (p, n) => `Als het stormt verstaan wij elkaar als enigen in ${n}.`, p => `De raad fluistert. Ik zit op de eerste rij en lees alles mee.`, p => `Volgens mij luistert er niemand mee. Dat voelt altijd zo.`,
];
export class Klop {
  constructor(o) { this.o = o; this.wis(); }
  wis() { if (this.gb) { this.gb.el.remove(); this.gb = null; } this.t = []; this.d = null; this.licht = []; this.echo = []; this.n = 0; this.terug = null; }
  // welk dak ligt er onder je vinger?
  dak(x, y) {
    const { beeld, bouw, volk } = this.o, v = volk(), b = bouw(), h = v.land.haal; if (this.t.length && this.vorig && Math.hypot(this.vorig.x - x, this.vorig.y - y) < 46) return this.vorig.u; if (beeld.cam.zoom < .5 || v.jaar < 5) return null; let u = null, bd = 17;
    for (const d of v.leef) { if (Math.hypot(d.x - beeld.cam.x, d.y - beeld.cam.z) > h * 5) continue; for (const p of b.plekken(d).slice(0, Math.max(3, Math.min(64, Math.round(3 + d.inw / 34))))) { const q = beeld.projecteer(p[0], beeld.hoogte(p[0], p[1]) + p[2] * .5, p[1]); if (!q) continue; const a = Math.hypot(q[0] - x, q[1] - y); if (a < bd) { bd = a; u = { d, p, a }; } } } if (u) this.vorig = { x, y, u: { ...u, a: 0 } }; return u;
  }
  klop(dak, tijd) { // één tik op een dak
    const { klank } = this.o; klank.klop(); navigator.vibrate && navigator.vibrate(14); if (this.d !== dak.d) { this.t = []; this.d = dak.d; } this.t.push(tijd); if (this.t.length > 9) this.t.shift(); this.aan(dak.p, tijd, 5); this.eerste = this.t.length === 1 ? dak.p : this.eerste || dak.p; this.wacht = tijd + 1.25;
  }
  aan(p, t, d) { this.licht = this.licht.filter(l => l.p !== p); this.licht.push({ p, t, d }); }
  loop(tijd, vk, mens) {
    const { beeld, volk, bouw, klank, zeg, ingreep } = this.o, v = volk(), h = v.land.haal; this.licht = this.licht.filter(l => tijd - l.t < l.d);
    for (const l of this.licht) if (tijd > l.t) vk.push(l.p[0], beeld.hoogte(l.p[0], l.p[1]) + h * .035, l.p[1], h * .2, 1, .72, .32, .9 * Math.min(1, (l.d - tijd + l.t) * 1.5));
    if (this.wie) { const q = tijd - this.wie.t; if (q > 5.5) this.wie = null; else if (q > .9) { const u = Math.min(1, (q - .9) * 2.2), a = beeld.cam.draai, [x, y, s] = this.wie.p; mens.push(x + Math.sin(a) * s * .95 * u, y + Math.cos(a) * s * .95 * u, h * .036, a + Math.sin((q - 1.4) * 2.3) * 1.3, .85, .32, .24, q > 1.2 && q < 1.5 ? .12 : 0); } }
    while (this.echo.length && this.echo[0].t <= tijd) { const e = this.echo.shift(); klank.klop(e.v); this.aan(e.p, tijd, 1.6); }
    this.gebaar(tijd); if (!this.t.length || tijd < this.wacht) return; const d = this.d, t = this.t; this.t = [];
    if (t.length < 3) { this.wie = { p: this.eerste, t: tijd - .5 }; const p = v.taal.persoon(toeval('t' + Math.random())); zeg(EEN[Math.min(this.n++, 99) % EEN.length](v.naam(d), p)); return; }
    // een ritme: het dorp klopt het terug, huis na huis
    const r = t.slice(1).map((x, i) => x - t[i]), P = bouw().plekken(d).slice(0, Math.max(3, Math.min(12, Math.round(3 + d.inw / 34)))); let q = tijd + .5; for (let k = 0; k < Math.min(4, P.length); k++) { const p = P[(k * 5 + 1) % P.length]; let z = q; this.echo.push({ t: z, p, v: .9 - k * .17 }); for (const g of r) this.echo.push({ t: z += g, p, v: .9 - k * .17 }); q = z + .45; }
    if (v.jaar < 940 && !(v.klop && v.jaar - v.klop.jaar < 40)) ingreep({ type: 'klop', x: Math.round(d.x), y: Math.round(d.y), r: r.map(g => +g.toFixed(2)) }); else zeg(`${v.naam(d)} klopt terug: ${tel(r)}.`);
  }
  // Staat het geluid uit, dan praten ze met hun handen. Over dingen die niemand hardop zegt.
  gebaar(tijd) {
    const { beeld, volk, mensen, stil } = this.o, v = volk(), M = mensen(), h = v.land.haal, G = this.gb; if (G) { const p = M.plek(G.m), q = beeld.projecteer(p[0], beeld.hoogte(p[0], p[1]) + h * .06, p[1]), t = tijd - G.t; if (!q || t > 7 || !stil() || beeld.cam.zoom < .5) { G.el.remove(); this.gb = null; this.gv = tijd + 9 + Math.random() * 9; return; } G.el.style.transform = `translate(${Math.max(8, Math.min(innerWidth - 228, q[0] - 110))}px,${q[1]}px) translateY(-100%)`; G.m.hop = t % 1.1 < .5 ? tijd - .15 : 0; return; }
    if (!stil() || beeld.cam.zoom < .55 || v.jaar < 20 || v.jaar > 955 || tijd < (this.gv || 0) || document.body.dataset.stok === '1') return; this.gv = tijd + 3; const L = []; for (const d of v.leef) if (Math.hypot(d.x - beeld.cam.x, d.y - beeld.cam.z) < h * 1.6) for (const m of M.groep(d).slice(0, Math.min(24, 5 + d.inw / 90 | 0))) if (m.met && !m.in) { const p = M.plek(m), q = beeld.projecteer(p[0], beeld.hoogte(p[0], p[1]) + h * .06, p[1]); if (q && q[0] > 40 && q[0] < innerWidth - 40 && q[1] > 150 && q[1] < innerHeight * .55) L.push([m, d]); }
    if (!L.length) return; const [m, d] = L[Math.random() * L.length | 0], z = ROD[(this.gn = (this.gn ?? Math.random() * 99 | 0) + 5) % ROD.length](v.taal.persoon(toeval('g' + Math.random())).split(' ')[0], v.naam(d)), e = document.createElement('p'); e.className = 'gebaar'; e.setAttribute('role', 'status'); e.textContent = z; document.body.append(e); this.gb = { m, t: tijd, el: e };
  }
  // Na al die eeuwen: van binnenuit, op jouw glas.
  bons(tijd) { const r = (this.o.volk().klop || { r: [.42, .42] }).r; this.terug = { t: tijd, stoot: [0, 1].flatMap(k => { let z = tijd + 1.2 + k * (r.reduce((a, b) => a + b, 0) + 1.6), u = [z]; for (const g of r) u.push(z += g); return u; }), n: 0 }; }
  stoot(tijd) { const T = this.terug; if (!T) return 0; while (T.stoot[T.n] <= tijd) { T.n++; this.o.klank.klop(1.5); navigator.vibrate && navigator.vibrate(35); T.l = tijd; } if (T.n >= T.stoot.length && tijd - T.l > 9) { this.terug = null; this.o.zeg('Niemand thuis, denkt men. Men doet beleefd een stap achteruit.'); } return T.l ? Math.max(0, 1 - (tijd - T.l) * 5) : 0; }
}
export function klopverhaal(v, i, d) { v.klop = { r: i.r, jaar: v.jaar }; v.meld('klop', `Op een dak in ${v.naam(d)} wordt geklopt: ${tel(i.r)}. Er zit niemand op het dak. Na een korte stilte klopt het hele dorp het terug, huis na huis, want dat is wel zo beleefd.`, 3, d, { kant: 'Leuk gedaan.' }); }
export function klopstap(v, j) {
  const k = v.klop; if (k && j === k.jaar + 90 && j < 940) v.meld('klop', `Aankloppen gaat op de eilanden zo: ${tel(k.r)}. Wie het anders doet, komt van elders, of heeft haast.`, 2);
  if (k && j === k.jaar + 260 && j < 940) v.meld('klop', `Een pasgeborene wordt begroet met ${tel(k.r)}, zachtjes, op het hout van de wieg. "Dan weet die dat er iemand is."`, 2);
  if (!k && j === 72) { const d = v.leef[0]; v.meld('gebaar', `Een kind in ${v.naam(d)} klopt op een deur en rent weg. De deur gaat open. Niemand. "Nog eens," zegt een ander kind.`, 3, d, { w: 'klop' }); }
  if (j === 947) v.meld('aanklop', k ? `Op een avond gaan ze met zijn allen op het hoogste punt staan en kloppen op de lucht, zoals zij dat geleerd hebben: ${tel(k.r)}.` : `Op een avond gaan ze met zijn allen op het hoogste punt staan en kloppen op de lucht. Drie keer, want ze weten niet hoe het hoort.`, 4);
}
