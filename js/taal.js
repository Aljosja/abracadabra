// De taal van het eiland. IJzeren regel: er bestaan alleen letters uit het woord zelf.
import { toeval } from './toeval.js';
const KL = 'aeiouy';
export const kaal = w => w.toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[^a-z]/g, '');
export const hoofd = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const VERWANT = ['pbfvw', 'tdszc', 'kgqcxh', 'lrnm', 'ieyj', 'aeo', 'ouw'];

// [betekenis, als eerste lid]
const EERST = ['oude', 'nieuwe', 'natte', 'stille', 'scheve', 'zoute', 'blinde', 'lange', 'halve', 'koude', 'verloren', 'tweede', 'bijna', 'laatste', 'dove', 'ronde', 'late', 'geleende', 'verkeerde', 'dichte'];
const TWEEDE = ['haven', 'hoek', 'akker', 'bocht', 'kaap', 'put', 'dal', 'markt', 'heuvel', 'oever', 'stal', 'kuil', 'trap', 'plank', 'drempel', 'zandbank', 'schuur', 'ketel', 'muur', 'steiger'];
export const DINGEN = ['regen', 'vis', 'brood', 'berg', 'zee', 'schaap', 'steen', 'vuur', 'moeder', 'maan', 'ruzie', 'boot', 'slaap', 'zout', 'kaart', 'letter', 'boven', 'ver', 'ja', 'nee', 'morgen', 'soep'];

export class Taal {
  constructor(woord) {
    this.woord = kaal(woord); this.r = toeval('taal:' + this.woord);
    this.letters = [...new Set(this.woord)].sort();
    this.V = this.letters.filter(l => KL.includes(l)); this.C = this.letters.filter(l => !KL.includes(l));
    this.gebruikt = new Set([this.woord]);
    this.lex = {};
    for (const g of [...EERST, ...TWEEDE, ...DINGEN]) this.lex[g] = this.wortel();
    this.wetten = this.maakWetten();
  }
  greep(r) {
    const { V, C } = this;
    if (!V.length) return r.kies(C) + r.kies(C);
    if (!C.length) return r.kies(V) + (r.kans(.5) ? r.kies(V) : '');
    const p = r();
    return p < .66 ? r.kies(C) + r.kies(V) : p < .84 ? r.kies(C) + r.kies(V) + r.kies(C) : p < .96 ? r.kies(V) + r.kies(C) : r.kies(V);
  }
  wortel(r = this.r, min = 2, max = 4) {
    let w;
    for (let i = 0; i < 40; i++) { w = this.greep(r); if (w.length < min || r.kans(.35)) w += this.greep(r); w = net(w).slice(0, max + (i >> 3)); if (w.length >= min && !this.gebruikt.has(w)) break; }
    this.gebruikt.add(w); return w;
  }
  stip(w) { return this.stiploos ? w.replace(/i/g, 'ı').replace(/j/g, 'ȷ') : w; }
  persoon(r) { let a = net(this.greep(r) + this.greep(r) + (r.kans(.3) ? this.greep(r) : '')); if (a.length < 3) a += this.greep(r); let b = net(this.greep(r) + this.greep(r)); return this.stip(hoofd(a) + (r.kans(.55) ? ' ' + hoofd(b.length < 3 ? net(b + this.greep(r)) : b) : '')); }
  maakWetten() {
    const { V, C } = this, r = this.r, l = [];
    const kl = V.length ? `[${V.join('')}]` : '(?!)', me = C.length ? `[${C.join('')}]` : '(?!)';
    if (C.length > 1) { const [a, b] = r.schud(C); l.push({ l: a, n: `De verzachting van de ${a}`, u: `Tussen klinkers wordt ${a} een ${b}. Niemand gaf toestemming.`, f: w => w.replace(new RegExp(`(?<=${kl})${a}(?=${kl})`, 'g'), b) }); }
    if (V.length > 1) { const [a, b] = r.schud(V); l.push({ l: a, n: 'De grote klinkerverhuizing', u: `De eerste ${a} van een woord schuift op naar ${b}.`, f: w => w.replace(a, b) }); }
    if (V.length) l.push({ n: 'De wet van de vermoeide tong', u: 'Een klinker aan het eind van een lang woord valt weg.', f: w => w.length > 4 ? w.replace(new RegExp(kl + '$'), '') : w });
    if (V.length && C.length) l.push({ n: 'De omkering', u: 'Aan het begin ruilen medeklinker en klinker van plaats. De ouderen doen niet mee.', f: w => w.length > 3 ? w.replace(new RegExp(`^(${me})(${kl})(?=${me})`), '$2$1') : w });
    if (V.length) { const a = r.kies(V); l.push({ l: a, n: `De lange ${a}`, u: `Een ${a} vlak voor de laatste letter wordt uitgerekt, vermoedelijk uit verveling.`, f: w => w.replace(new RegExp(`(?<!${a})${a}(?=.$)`), a + a) }); }
    if (C.length) { const a = r.kies(C); l.push({ l: a, n: `De stomme ${a}`, u: `Aan het woordeinde wordt de ${a} nog geschreven in brieven aan de belasting, maar niet meer uitgesproken.`, f: w => w.length > 3 ? w.replace(new RegExp(a + '$'), '') : w }); }
    if (V.length && C.length) l.push({ n: 'De samentrekking', u: 'De klinker in het midden van lange namen verdwijnt. Sommige dorpen verdwijnen bijna mee.', f: w => w.length > 6 ? w.slice(0, 3) + w.slice(3).replace(new RegExp(kl), '') : w });
    if (V.length) { const a = r.kies(V); l.push({ n: `De beleefde ${a}`, u: `Woorden op een medeklinker krijgen er een ${a} bij. Het begon als grap.`, f: w => new RegExp(me + '$').test(w) ? w + a : w }); }
    let j = 96 + r.int(40); const uit = [], proef = []; for (const a of EERST) for (const b of TWEEDE.slice(0, 8)) proef.push(this.lijm(this.lex[a], this.lex[b]));
    for (const w of r.schud(l)) {
      if (proef.filter(p => net(w.f(p)) !== p).length < proef.length * .06) continue; /* een wet die niets doet is geen wet */ uit.push({ ...w, jaar: j, gewest: r.kans(.35) ? r.int(2) : -1 }); j += 78 + r.int(62); if (j > 900) break; }
    return uit;
  }
  // Laat een vorm oud worden van jaar a tot jaar b; geeft alle tussenvormen.
  verloop(w, a, b, gewest = 0) {
    const keten = [{ v: w, jaar: a }];
    for (const wet of this.wetten) if (wet.jaar > a && wet.jaar <= b && (wet.gewest < 0 || wet.gewest === gewest % 2)) {
      const nu = keten[keten.length - 1].v; let n = net(this.zonder(wet.f(nu), wet.jaar)); if (n.length < 2 && (this.dood || []).some(d => d.jaar === wet.jaar)) n = this.letters.slice(0, 2).join('') + n;
      if (n.length >= 2 && n !== nu && n !== this.woord) keten.push({ v: n, jaar: wet.jaar, wet: wet.n });
    }
    const s = this.stiploos; if (s && b >= s && /[ij]/.test(keten[keten.length - 1].v)) { let i = keten.findIndex(k => k.jaar >= s); if (i && (i < 0 || keten[i].jaar > s)) { if (i < 0) i = keten.length; if (/[ij]/.test(keten[i - 1].v)) keten.splice(i, 0, { v: keten[i - 1].v, jaar: Math.max(s, a), wet: 'Het weglaten van de stip' }); } for (const k of keten) if (k.jaar >= s) k.v = this.stip(k.v); }
    return keten;
  }
  // Een letter die in zee verdwijnt, verdwijnt ook uit elke mond.
  zonder(w, jaar) { for (const d of this.dood || []) if (d.jaar <= jaar) { const v = w.split(d.l).join(''); w = v.length > 1 ? v : v + this.letters[0]; if (w.length < 2) w += this.letters[this.letters.length - 1]; } return w; }
  verlies(l, jaar, bijWet) {
    (this.dood = this.dood || []).push({ l, jaar }); this.letters = this.letters.filter(x => x !== l); this.V = this.V.filter(x => x !== l); this.C = this.C.filter(x => x !== l);
    this.wetten.splice(bijWet, 0, { n: `Het verdrinken van de ${l}`, u: `De ${l} is er niet meer. Mensen beginnen woorden en houden halverwege even op.`, f: w => w, jaar, gewest: -1 });
  }
  nu(w, a, b, g) { const k = this.verloop(w, a, b, g); return k[k.length - 1].v; }
  naam(r, jaar = 0, gewest = 0) { const a = r.kies(EERST), b = r.kies(TWEEDE), va = this.nu(this.lex[a], 0, jaar, gewest), vb = this.nu(this.lex[b], 0, jaar, gewest); return { a, b, va, vb, bron: this.lijm(va, vb).replace(/ı/g, 'i').replace(/ȷ/g, 'j') }; }
  // Volksetymologie: de bewoners horen er heel andere woorden in.
  volks(d, jaar) {
    const r = toeval('volks' + d.bron + d.id), n = this.nu(d.bron, d.jaar, jaar, d.letter), over = (a, b) => { let k = 0; while (k < a.length && a[k] === b[k]) k++; return k; };
    const k = [...EERST.filter(x => x !== d.a), ...DINGEN].map(b => ({ b, s: over(n, this.nu(this.lex[b], 0, jaar, d.letter)) + r() })).sort((a, b) => b.s - a.s)[0]; return k.b;
  }
  // Woorden die door het slijten hetzelfde zijn gaan klinken.
  botsing(jaar, g = 0) { const m = new Map(); for (const k of [...DINGEN, ...TWEEDE]) { const v = this.nu(this.lex[k], 0, jaar, g); if (m.has(v)) return [v, m.get(v), k]; m.set(v, k); } return null; }
  // De Oervorm: geleerden rekenen terug naar het woord waar alles van afstamt.
  oervorm(jaar, vervuiling = 0) {
    const w = this.woord, r = toeval('oer' + w), volg = r.schud([...w].map((_, i) => i)), n = Math.max(1, Math.min(w.length, Math.floor((jaar - 690) / 200 * w.length + .6)));
    const u = [...w].map(() => '?'); volg.slice(0, n).forEach(i => { u[i] = w[i]; }); if (vervuiling && jaar < 880) { const i = volg[0]; u[i] = r.kies(this.letters); } return '*' + u.join('');
  }
  lijm(a, b) { // geen onuitspreekbare naden
    const kl = c => KL.includes(c);
    if (this.V.length && !kl(a[a.length - 1]) && !kl(b[0]) && a.length > 2) a = a.slice(0, -1);
    return net(a + b).slice(0, 8);
  }
  // Een vreemd woord inburgeren: wat ze niet kunnen schrijven, horen ze anders.
  leen(vreemd) {
    let u = '';
    for (const l of kaal(vreemd)) {
      if (this.letters.includes(l)) { u += l; continue; }
      const groep = VERWANT.filter(g => g.includes(l)).join(''), kan = this.letters.filter(x => groep.includes(x));
      if (kan.length) u += kan[0]; else if (KL.includes(l) && this.V.length) u += this.V[l.charCodeAt(0) % this.V.length];
    }
    u = u.replace(/(.)\1+/g, '$1'); if (u.length < 2) u = this.wortel(toeval('leen:' + vreemd + this.woord));
    return u;
  }
}
export function net(w) { return w.replace(/(.)\1\1+/g, '$1$1').replace(/([^aeiou])\1(?=[^aeiou]|$)/g, '$1'); }
