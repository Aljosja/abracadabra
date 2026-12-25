// De vorm van een letter is het lot van wie erop woont.
import { kaal } from './taal.js';

const AARD = { o: 'ring', a: 'ring', e: 'ring', b: 'ring', d: 'ring', p: 'ring', q: 'ring', g: 'ring', i: 'punt', j: 'punt', x: 'kruis', k: 'kruis', t: 'kruis', f: 'kruis', y: 'kruis', u: 'baai', v: 'baai', w: 'baai', n: 'baai', m: 'baai', h: 'baai', c: 'baai', l: 'lang', r: 'lang', s: 'lang', z: 'lang' };
export const aard = l => AARD[kaal(l)[0]] || 'lang';
// Per vorm: wat het met mensen doet. n = eiland, d = dorp, p = persoon.
const LOT = {
  ring: [
    [168, (n, d, p) => `Op ${n} loopt een weg helemaal rond. ${p} gaat brood halen, vergeet af te slaan en is vier dagen later terug, met brood.`],
    [348, n => `De rechtbank van ${n} schaft het laatste woord af. Op een rond eiland komt elke ruzie toch weer langs.`],
    [566, (n, d, p) => `${p} uit ${d} vertrekt linksom om iemand te vermijden. Die iemand vertrok rechtsom. Ze zijn nu getrouwd.`],
    [752, n => `Op ${n} bestaat geen woord voor "verderop". Wel zeven woorden voor "alweer".`],
  ],
  punt: [[352, (n, d, p) => `Tussen ${n} en zijn eigen stip ligt een halve dag varen. ${p} woont op het ene deel en slaapt op het andere, uit principe.`]],
  kruis: [
    [182, n => `Alle wegen op ${n} komen op één punt samen. Daar ontstaat vanzelf een markt, en daarna vanzelf een file van één kar.`],
    [402, (n, d, p) => `Op het kruispunt van ${n} geeft iedereen elkaar beleefd voorrang. ${p} staat er sinds dinsdag.`],
    [604, n => `Wie van ${n} komt, geeft nooit antwoord met ja of nee, maar met een richting.`],
  ],
  baai: [
    [204, n => `De baai van ${n} ligt zo beschut dat het nieuws er een week later aankomt. Men is er opvallend gelukkig.`],
    [436, (n, d, p) => `In de baai van ${n} kun je de overkant horen praten. ${p} geeft al jaren antwoord. De overkant verhuist.`],
    [676, n => `Op ${n} bouwen twee oevers elk een halve brug. Ze missen elkaar op een armlengte. Er wordt over gesprongen, dat is nu de sport.`],
  ],
  lang: [
    [222, n => `De twee uiteinden van ${n} hebben elkaar nog nooit gezien. Ze sturen elkaar elk jaar een kaas en een klacht.`],
    [468, (n, d, p) => `${p} loopt ${n} van het ene eind naar het andere en meldt: "Het houdt op." Men had zoiets al vermoed.`],
    [712, n => `Op ${n} krijgt men ruzie over welk uiteinde het begin is. Er vallen geen gewonden, wel twee burgemeesters.`],
  ],
};
export const TREK = { ring: 'Op een rond eiland kom je iedereen twee keer tegen. Dat maakt voorzichtig.', punt: 'Een stuk van dit eiland ligt los. Daar wordt niet over gepraat.', kruis: 'Hier kruisen de wegen. Mensen komen langs, en soms aan.', baai: 'Gebouwd rond een baai. Men praat er zacht, want water draagt.', lang: 'Een lang eiland. Het andere eind is hier vooral een gerucht.' };

// het losse stuk van een i of j
function punt(L) {
  const { W, H, gewest } = L, k = L.letters.findIndex((l, k) => 'ij'.includes(kaal(l.l)[0] || '-') && !/[íìïî]/.test(l.l)); if (k < 0) return null;
  const gez = new Uint8Array(W * H), delen = []; for (let i = 0; i < W * H; i++) if (gewest[i] === k && !gez[i]) { const st = [i], c = []; gez[i] = 1; while (st.length) { const q = st.pop(), x = q % W; c.push(q); for (const j of [x ? q - 1 : -1, x < W - 1 ? q + 1 : -1, q - W, q + W]) if (j >= 0 && j < W * H && !gez[j] && gewest[j] === k) { gez[j] = 1; st.push(j); } } if (c.length > 40) delen.push(c); }
  if (delen.length < 2) return null; const y = c => c.reduce((s, i) => s + (i / W | 0), 0) / c.length; delen.sort((a, b) => y(a) - y(b)); const cel = delen[0];
  return { k, cel, y0: Math.max(...cel.map(i => i / W | 0)) + 2, x: cel.reduce((s, i) => s + i % W, 0) / cel.length, y: y(cel) };
}
// de dunste plek tussen een binnenzee en het open water
function sleuf(L, dorpen) {
  for (const z of L.zeeen.slice().sort((a, b) => b.opp - a.opp)) {
    const { W, H, gewest, haal } = L, N = W * H, van = new Int32Array(N).fill(-2), k = z.letter; let b = -1, bd = 1e9; for (let i = 0; i < N; i++) if (gewest[i] < 0) { const d = Math.hypot(i % W - z.x, (i / W | 0) - z.y); if (d < bd) { bd = d; b = i; } } if (b < 0 || bd > haal) continue;
    const buur = i => [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(j => j >= 0 && j < N); let st = [b], rand = []; van[b] = -1; while (st.length) { const i = st.pop(); for (const j of buur(i)) if (van[j] === -2) { if (gewest[j] < 0) { van[j] = -1; st.push(j); } else if (gewest[j] === k) { van[j] = i; rand.push(j); } } } if (van[0] === -1) continue;
    const dicht = new Uint8Array(N); for (const d of dorpen) { const r = haal * .3 | 0; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const j = ((d.y | 0) + y) * W + (d.x | 0) + x; if (j >= 0 && j < N) dicht[j] = 1; } }
    let eind = -1; for (let q = 0; q < rand.length && eind < 0; q++) { const i = rand[q]; if (dicht[i]) continue; for (const j of buur(i)) if (van[j] === -2) { van[j] = i; if (gewest[j] < 0) { eind = j; break; } if (gewest[j] === k) rand.push(j); } } if (eind < 0) continue;
    const pad = []; let i = eind; while (i >= 0) { pad.push(i); i = van[i]; } const m = pad[pad.length >> 1]; return { k, pad, x: m % W, y: m / W | 0 };
  } return null;
}

export class Vormen {
  constructor(v, r) {
    this.v = v; const L = v.land; this.punt = punt(L); this.lot = [];
    const gez = new Set(); for (const g of r.schud(v.gewesten.slice())) { const a = aard(g.letter); if (gez.has(a) || a === 'punt' && !this.punt) continue; gez.add(a); for (const [j, f] of LOT[a]) this.lot.push([j + r.int(20), f, g.k]); }
  }
  nat(p, sinds) { return this.v.nat.some(n => n.jaar >= sinds && Math.hypot(n.x - p.x, n.y - p.y) < this.v.land.haal * 1.3); }
  stap(j, r) {
    const v = this.v, t = v.taal, G = k => v.gewesten[k].naam, zink = v.zonk ? v.zonk.k : -1;
    for (const [y, f, k] of this.lot) if (y === j && k !== zink) { const ds = v.leef.filter(d => d.letter === k); if (ds.length) { const d = r.kies(ds); v.meld('vorm', f(G(k), v.naam(d), t.persoon(r)), 2, d); } }
    if (this.slijt && j >= this.slijt.j && j < 880) { const l = this.slijt.l; this.slijt = null; this.kalf(l); }
    const P = this.punt; if (P && P.k !== zink) {
      if (j === 476) v.meld('stip', `De stip boven ${G(P.k)} roept de onafhankelijkheid uit. "Wij zitten nergens aan vast," zegt men daar, en dat is zo. Ze wachten nog op een teken van boven. Komt er geen, dan gaan ze.`, 3, null, { op: [P.x, P.y], wenk: 'Regen op de stip houdt hem erbij.', kant: 'Wij waren dus het puntje.' });
      if (j === 512) { if (this.nat(P, 470)) { this.trouw = true; v.meld('stip', `Het regende op de stip, en nergens anders. "Goed, goed," zegt men daar. De stip blijft bij ${G(P.k)}. Er komt een feestdag van één minuut.`, 3); } else {
        this.dreef(P); this.los = j; t.stiploos = j; for (const o of [...v.gewesten, ...v.toppen, ...v.zeeen]) o.naam = t.stip(o.naam); v.geleerden.forEach((n, i) => { v.geleerden[i] = t.stip(n); });
        v.meld('stiplos', `De stip gaat. Hij drijft een eind de zee op en blijft daar beledigd liggen. ${G(P.k)} besluit terug te pesten: vanaf vandaag zet niemand op de eilanden nog een puntje op de i.`, 4, null, { kant: 'Zo klein als het was, het heeft ons driehonderd jaar spelling gekost.' }); } }
      if (this.los && j === 688) v.meld('stip', `De stip stuurt een brief. Er staat: "Alles goed hier. Niet dat jullie ernaar vroegen." Alle i's hebben een puntje. Men leest hem drie keer.`, 2);
    } else if (!this.punt) {
      if (j === 476) { this.sleuf = sleuf(v.land, v.dorpen); const s = this.sleuf; if (s && s.k !== zink) v.meld('kanaal', `${G(s.k)} wil een kanaal graven, dwars door de dunste plek. Scheelt een dag varen. Er hangt een briefje: "Wie bezwaar heeft, laat het weten vóór 510."`, 3, null, { op: [s.x, s.y], wenk: 'Regen op de sleuf is bezwaar.', kant: 'Wij hebben in onszelf zitten gummen.' }); }
      const s = this.sleuf; if (j === 512 && s && s.k !== zink) { if (this.nat(s, 470)) v.meld('kanaal', `De sleuf van ${G(s.k)} loopt vol regen en modder, drie keer. Men geeft het op. In het verslag staat: "Bezwaar ontvangen. Afzender onbekend."`, 3); else { this.graaf(s); v.meld('kanaal2', `Het kanaal door ${G(s.k)} is open. Boten varen er in een ochtend doorheen. Men noemt het vooruitgang. Van boven gezien is het een spelfout.`, 4, null, { kant: 'Eén kanaal, en de letter lekte leeg.' }); } }
    }
  }
  // Verandert een klank, dan kalft het eiland van die letter af. Het teken op papier verandert niet mee: zo ontstaat spelling.
  kalf(l) { if (this.v.strand) return; // dit woord brokkelt niet
    const v = this.v, L = v.land, { W, H, tex, gewest, haal } = L, k = v.gewesten.findIndex((g, i) => kaal(g.letter)[0] === l && !(v.zonk && v.zonk.k === i)); if (k < 0 || this.kalfde && this.kalfde.has(k)) return; const G = L.letters[k]; let b = -1, bs = -1;
    for (let i = 0; i < W * H; i++) if (gewest[i] === k && tex[i * 4] > 0 && !(gewest[i - 1] === k && gewest[i + 1] === k && gewest[i - W] === k && gewest[i + W] === k)) { const x = i % W, y = i / W | 0, d = Math.hypot(x - G.cx, y - G.cy); if (d <= bs || this.punt && this.punt.cel.includes(i)) continue; if (v.dorpen.some(q => Math.hypot(q.x - x, q.y - y) < haal * .62) || v.familie.steen && Math.hypot(v.familie.steen.x - x, v.familie.steen.y - y) < haal * .6) continue; bs = d; b = i; }
    if (b < 0) return; const X = b % W, Y = b / W | 0, R = haal * .42; for (let y = -Math.ceil(R); y <= R; y++) for (let x = -Math.ceil(R); x <= R; x++) { const d = Math.hypot(x, y) / R * (.86 + .14 * Math.sin(Math.atan2(y, x) * 5 + k)), i = (Y + y) * W + X + x; if (d > 1 || i < 0 || i >= W * H || X + x < 0 || X + x >= W) continue; const h = -haal * .09 * (1 - d * .8); tex[i * 4] = Math.min(tex[i * 4], h); tex[i * 4 + 1] = Math.min(tex[i * 4 + 1], h); tex[i * 4 + 2] = 0; gewest[i] = -1; }
    L.bomen = L.bomen.filter(q => Math.hypot(q[0] - X, q[1] - Y) > R); this.anders = true; (this.kalfde = this.kalfde || new Set()).add(k); const n = this.kalfde.size;
    v.meld('kalf', [`Sinds men de ${l} anders uitspreekt, brokkelt de kust van ${v.gewesten[k].naam} af. Een hele punt is weg. Op papier tekent men hem nog gewoon mee. Zo ontstaat spelling.`, `Ook ${v.gewesten[k].naam} verliest een hoek aan zee, precies nu de ${l} slijt. De schoolmeester laat hem er in dictees voorlopig in.`, `Van ${v.gewesten[k].naam} valt een stuk in het water. Wie de ${l} nog ouderwets uitspreekt, zegt dat het er best nog ligt.`][Math.min(2, n - 1)], 2, null, { op2: [X, Y], ...(n === 1 ? { kant: 'Wij sleten, en u las het gewoon nog.' } : {}) });
  }
  dreef(P) { // het losse stuk drijft weg, zover er zee is
    const L = this.v.land, { W, H, tex, gewest, haal } = L, vrij = (dx, dy) => P.cel.every(i => { const x = i % W + dx, y = (i / W | 0) + dy; return x > 3 && y > 3 && x < W - 4 && y < H - 4 && (gewest[y * W + x] < 0 || gewest[y * W + x] === P.k); });
    let best = [0, 0], m = 0; for (let a = 0; a < 7; a++) { const h = -1.57 + (a % 2 ? 1 : -1) * Math.ceil(a / 2) * .5; for (let s = haal * 1.15; s > 2; s -= 2) { const dx = Math.round(Math.cos(h) * s), dy = Math.round(Math.sin(h) * s); if (s > m && vrij(dx, dy)) { m = s; best = [dx, dy]; } } } const [dx, dy] = best; if (m < 3) return;
    const oud = P.cel.map(i => [tex[i * 4], tex[i * 4 + 1], tex[i * 4 + 2], tex[i * 4 + 3]]); for (const i of P.cel) { tex[i * 4] = tex[i * 4 + 1] = -haal * .16; tex[i * 4 + 2] = 0; tex[i * 4 + 3] = 1; gewest[i] = -1; }
    const was = new Set(P.cel); P.cel = P.cel.map((i, n) => { const j = i + dy * W + dx; for (let q = 0; q < 4; q++) tex[j * 4 + q] = oud[n][q]; gewest[j] = P.k; return j; }); const op = o => was.has((o.y | 0) * W + (o.x | 0));
    for (const o of [...this.v.dorpen, ...L.plekken, ...this.v.toppen]) if (op(o)) { o.x += dx; o.y += dy; } L.bomen = L.bomen.map(b => was.has((b[1] | 0) * W + (b[0] | 0)) ? [b[0] + dx, b[1] + dy, b[2]] : b); P.x += dx; P.y += dy; this.anders = true;
  }
  graaf(s) {
    const L = this.v.land, { W, H, tex, gewest, haal } = L, R = Math.max(2.5, haal * .27), weg = new Set(); for (const p of s.pad) for (let y = -Math.ceil(R); y <= R; y++) for (let x = -Math.ceil(R); x <= R; x++) { const X = p % W + x, Y = (p / W | 0) + y, d = Math.hypot(x, y); if (d > R || X < 0 || Y < 0 || X >= W || Y >= H) continue; const i = Y * W + X, h = -haal * .1 * (1 - d / R * .7); tex[i * 4] = Math.min(tex[i * 4], h); tex[i * 4 + 1] = Math.min(tex[i * 4 + 1], h); tex[i * 4 + 2] = 0; gewest[i] = -1; weg.add(i); }
    L.bomen = L.bomen.filter(b => !weg.has((b[1] | 0) * W + (b[0] | 0))); this.open = s.k; this.anders = true;
  }
}
