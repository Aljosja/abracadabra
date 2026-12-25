// Duizend jaar geschiedenis, jaar voor jaar en volledig herhaalbaar.
import { toeval } from './toeval.js';
import { Taal, hoofd, kaal } from './taal.js';
import { kiesAntwoord, rek, AANGESPOELD } from './antwoord.js';
import { Vormen } from './vorm.js';
import { Familie } from './familie.js';
import { boek } from './aard.js';
import { verhaal as weerzien, herhaald } from './eerder.js';
import { versta, aanspraak } from './spreek.js';
import { Hand } from './hand.js';
import { klopverhaal, klopstap } from './klop.js';
import { spoelaan, drijfstap } from './drijf.js';
// Hoeveel beelden per tel jouw toestel haalt, is hun natuurconstante.
function korrel(v, i, r) {
  const p = v.taal.persoon(r), d = v.leef[r.int(v.leef.length)]; v.korrelN = i.n;
  v.meld('korrel', `${p} in ${v.naam(d)} laat duizend keer een knoop vallen en kijkt heel precies. De knoop valt niet. Hij is steeds ergens anders. "Tussen twee ogenblikken is er niets," zegt ${p.split(' ')[0]}. "Ik heb het geteld. ${i.n} keer per tel." Het getal klopt overal, in elk dorp, voor alles.`, 3, d, { kant: `${i.n}. Wij dachten dat het van ons was. Het is van het glas waar u door kijkt.` });
}
import { tijdperken } from './klank.js';
import { gebaar, rite, onthoud, knipper, geluisterd } from './gebaren.js';
import { blik, dag, sage, noodlot } from './komeet.js';
import { ALLEDAAGS, THEORIEEN, DENKBEELDEN } from './verhalen.js';

export const EINDE = 1000;
const TEL = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf', 'dertien', 'veertien'];
// Eén letter mag mee naar het volgende land. Zo wordt hun alfabet per gesprek groter.
// Negen landen lang legt elk land er een letter bij. Daarna kunnen ze bijna alles zeggen, en geven ze er elk land een terug.
export const VOL = 9;
export function erfenis(landen, nieuwWoord) { const kist = []; let i = 0; for (const g of landen) { if (i++ >= VOL) { kist.shift(); continue; } const k = [...'enaitrodslghvkmubpwjzcfyxq'].find(l => kaal(g.woord).includes(l) && !kist.includes(l) && (l !== g.kwijt || g.bleef)); if (k) kist.push(k); } const heb = kaal(nieuwWoord), z = landen[landen.length - 1], weg = z && z.kwijt && !z.bleef ? z.kwijt : ''; return kist.filter(l => l !== weg && !heb.includes(l)).join(''); }
export const tel = n => TEL[n] || String(n);

export class Volk {
  constructor(woord, land, ingrepen = [], vorige = null, eerder = null) {
    Object.assign(this, { woord, land, ingrepen, vorige, eerder }); const zaad = this.zaad = eerder ? `${woord}~${eerder.n}` : woord;
    this.taal = new Taal(woord); this.jaar = -1; this.dorpen = []; this.kroniek = []; this.leen = []; this.museum = [];
    this.regens = 0; this.vloeden = 0; this.nat = []; this.wegen = [];
    const r = this.r0 = toeval('volk:' + zaad);
    this.geleerden = Array.from({ length: 9 }, () => this.taal.persoon(r));
    this.zeeen = land.zeeen.map(z => ({ ...z, naam: hoofd(this.taal.wortel(r, 3, 5)) }));
    this.toppen = land.letters.filter(l => l.top && l.opp > 120).map(l => ({ x: l.top.x, y: l.top.y, h: l.top.h, letter: l.k, naam: hoofd(this.taal.wortel(r, 3, 5)) }));
    this.gewesten = land.letters.map((l, i) => ({ letter: l.l, naam: hoofd(this.taal.wortel(r, 3, 5)), k: i }));
    const bk = boek(ALLEDAAGS, woord, r); this.verhalen = bk.rij; this.aard = bk.aard; this.vi = 0;
    this.erf = vorige && vorige.erfNu || ''; if (vorige && vorige.doek && !(kaal(woord) + this.erf).includes(vorige.doek)) this.erf += vorige.doek; { const k = kaal(woord), a = AANGESPOELD[k]; if (a) this.strand = a[0]; if (new Set(k).size === 1) this.eenklank = k[0]; } this.antwoord = kiesAntwoord(woord, vorige ? [vorige.antwoord] : [], '', this.erf);
    this.boog = this.maakBoog(r); this.vormen = new Vormen(this, toeval('vorm:' + zaad)); this.familie = new Familie(this, toeval('familie:' + zaad)); this.gehad = new Set(); this.bij = {}; this.hand = new Hand(this);
    this.volgend = 9; this.wetI = 0;
  }
  // volgorde waarin de eilanden bewoond raken
  volgorde() { const L = this.land.letters, s = this.start; return L.map((l, i) => ({ i, d: Math.hypot(l.cx - L[s].cx, (l.cy - L[s].cy) * 1.2) })).sort((a, b) => a.d - b.d).map(o => o.i); }

  meld(soort, tekst, gewicht = 1, dorp = null, extra = {}) { const hand = this.hand ? this.hand.nu : 0; if (soort === 'dag') tekst = this.hand.vorm(tekst); this.kroniek.push({ jaar: this.jaar, ...(hand ? { hand } : {}), soort, tekst, g: gewicht, dorp: dorp ? dorp.id : null, ...extra }); }
  naam(d, j = this.jaar) { // slijten twee namen naar elkaar toe, dan rekt het jongste dorp de zijne een beetje op
    if (this.eenklank) return hoofd(this.eenklank.repeat(2 + d.id)); if (j !== this.jaar || !this.leef || d.weg || this.leef.indexOf(d) < 0) return this.kaleNaam(d, j);
    const s = `${j}|${this.leef.length}|${(this.taal.dood || []).length}|${this.taal.stiploos}`; if (this._ns !== s) { this._ns = s; this._nm = new Map(); const al = new Set(), L = this.taal.letters; for (const e of this.leef) { let n = this.kaleNaam(e, j), q = 0; while (al.has(n) && q < 12) { n = n.slice(0, 8) + L[(e.id + q++) % L.length]; } al.add(n); this._nm.set(e, n); } } return this._nm.get(d) || this.kaleNaam(d, j);
  }
  kaleNaam(d, j) { return hoofd(this.taal.nu(d.bron, d.jaar, Math.max(j, d.jaar), d.letter)); }
  lexNu(g = 0) { const o = {}; for (const k in this.taal.lex) o[k] = this.taal.nu(this.taal.lex[k], 0, this.jaar, g); return o; }
  get leef() { return this.dorpen.filter(d => !d.weg); }
  get verdronken() { return this.zonk ? this.zonk.k : -1; }
  get leest() { return this.zonk ? [...this.woord].map((l, i) => i === this.zonk.k ? '_' : l).join('') : this.woord; }
  get rest() { return this.zonk ? [...this.woord].filter((_, i) => i !== this.zonk.k).join('') : this.woord; }
  magZinken(k) { return !this.zonk && !this.strand && k >= 0 && this.jaar < 880 && this.land.letters.length > 2 && new Set(kaal([...this.woord].filter((_, i) => i !== k).join(''))).size >= 2 && this.leef.some(d => d.letter !== k); }
  stemming() { // elke daad weegt; wat je het meest deed, kleurt het antwoord
    const n = t => this.ingrepen.filter(i => i.type === t && i.jaar < 957).length, w = { vloed: this.zonk ? 9 : this.vloeden * 2, fluister: this.leen.length * 1.6, regen: n('regen') - this.vloeden, beef: n('beef') * 1.1, schapen: n('schapen') * 1.2, adem: this.lang ? 2.2 : 0, steel: this.dief ? 2.5 : 0 };
    return Object.keys(w).filter(k => w[k] > .5).sort((a, b) => w[b] - w[a]).join('+') || 'stil';
  }
  get gerekt() { return this.lang ? this.leest.slice(0, this.lang.i0) + this.leest[this.lang.i0].repeat(1 + this.lang.s) + this.leest.slice(this.lang.i0 + 1) : this.leest; }
  adem(i) { // je hield je klank aan. Hun tijdperk wil niet eindigen.
    if (this.lang) return; const e = tijdperken(this.woord).find(e => this.jaar < e.tot); if (!e) return; this.lang = { i0: e.i0, l: kaal(this.woord[e.i0])[0], s: Math.max(1, Math.min(2, i.s)) }; this.perken = tijdperken(this.woord, { j: this.jaar, s: this.lang.s }); const n = this.naam(this.leef[0]);
    this.meld('adem', { s: `Het ruisen had moeten afnemen, zeggen de almanakken. Het neemt niet af. In ${n} worden kinderen geboren die denken dat de wereld ruist.`, p: `De stilte duurt. Ieder jaar zegt men in ${n}: dit jaar houdt het op. Het houdt niet op. Men leert erin fluiten.`, n: `De brom had voorbij moeten zijn. Hij zwelt aan. In ${n} stemmen de fiedelaars er hun snaren maar op.`, r: `Het trillen houdt aan. Heel ${n} heeft de kopjes met touw vastgezet, voor een week, en laat het touw zitten.` }[e.soort] || `De wind had moeten gaan liggen. Hij gaat niet liggen. In ${n} noemt men het de lange zomer, en na een tijdje gewoon het weer.`, 3, null, { kant: 'U hield hem aan.' });
  }
  // Een letter verdrinkt. Eenmalig, en voorgoed.
  zink(k, r) {
    const L = this.land, { W, H, tex, gewest } = L, G = this.gewesten[k], l = kaal(G.letter)[0] || G.letter, uniek = ![...this.woord].some((x, i) => i !== k && kaal(x)[0] === l), cel = [], oud = [];
    for (let i = 0; i < W * H; i++) if (gewest[i] === k) { cel.push(i); oud.push(tex[i * 4], tex[i * 4 + 1], tex[i * 4 + 2]); const d = -.35 - .25 * Math.min(1, tex[i * 4] / L.haal * 3); tex[i * 4] = tex[i * 4 + 1] = d; tex[i * 4 + 2] = 0; gewest[i] = -1; }
    this.zonk = { k, l, uniek, jaar: this.jaar, naam: G.naam, cel, oud }; L.plekken = L.plekken.filter(p => p.letter !== k); this.zeeen = this.zeeen.filter(z => z.letter !== k); this.toppen = this.toppen.filter(t => t.letter !== k); L.bomen = L.bomen && L.bomen.filter(b => gewest[(b[1] | 0) * W + (b[0] | 0)] >= 0);
    let v = 0; for (const d of this.dorpen) if (d.letter === k && !d.weg) { v += d.inw; d.weg = this.jaar; } const over = this.leef; over.forEach(d => { d.inw += v * .8 / over.length; }); this.wegen = this.wegen.filter(([a, b]) => !this.dorpen[a].weg && !this.dorpen[b].weg);
    if (uniek) { this.taal.verlies(l, this.jaar, this.wetI++); const af = n => n.split(' ').map(x => hoofd(this.taal.zonder(x.toLowerCase(), this.jaar))).join(' '); this.geleerden.forEach((n, i) => { this.geleerden[i] = af(n); }); for (const o of [...this.gewesten, ...this.toppen, ...this.zeeen, ...(this.vlek ? [this.vlek] : [])]) if (o.k !== k) o.naam = af(o.naam); }
    this.meld('zinken', `${G.naam} staat er niet meer. Het water sluit zich, kalm, alsof het iets doorstreept. Wie op tijd in een boot zat, kijkt niet om.${uniek ? ` Met het eiland verdwijnt de letter die ernaar getekend was. Niemand op de eilanden zal hem nog kunnen schrijven.` : ` Ergens ligt nog een eiland met dezelfde vorm. Daar slaapt voorlopig niemand goed.`}`, 4, null, { kant: `Hier stond iets.` });
  }
  zonkVerhaal(j) {
    const z = this.zonk, d = this.leef[z.k % this.leef.length], n = this.naam(d), op = { 63: `In elk lied zit sinds ${z.naam} een tel waarop niemand zingt. Kinderen klappen er niet op. Vraag je waarom, dan zeggen ze: "Zo gaat het."`, 26: z.uniek ? `Vluchtelingen uit ${z.naam} maken thuis nog een klank die niemand anders kent. Zachtjes, met de deur dicht. Hun kinderen doen hem na en moeten erom lachen.` : `Vluchtelingen uit ${z.naam} schrijven hun letter nog dubbel, uit trouw. De meester in ${n} rekent het niet fout.`, 71: z.uniek ? `In ${n} sterft de laatste die de klank van ${z.naam} kon maken. Er valt een gat in het gesprek, precies zo lang als een letter.` : `In ${n} krijgt een schip de naam ${z.naam}. Het wil niet varen.`, 190: `Bij laag water kun je op ${z.naam} staan, tot je knieën. Verliefde stellen doen het. Ze worden er stil van en zeggen dat het door de kou komt.`, 330: `Op nieuwe kaarten staat waar ${z.naam} lag alleen nog "ondiep". Op die van ${n} staat: "hier niet zingen".` }[j - z.jaar]; if (op) this.meld('zonk2', op, 3, d);
  }
  gewest(d) { return this.gewesten[d.letter]; }
  inwoners() { return this.leef.reduce((s, d) => s + Math.round(d.inw), 0); }

  sticht(plek, uit, r) {
    const n = this.taal.naam(r, this.jaar, plek.letter);
    const d = { id: this.dorpen.length, plek, x: plek.x, y: plek.y, letter: plek.letter, jaar: this.jaar, bron: n.bron, a: n.a, b: n.b, va: n.va, vb: n.vb, inw: uit ? 30 : 41, uit: uit ? uit.id : null, groei: 1 + (plek.rivier ? .45 : 0) + (plek.kust ? .25 : 0) + r() * .5, denk: r.kies(DENKBEELDEN), regens: 0 };
    plek.bezet = true; this.dorpen.push(d); if (uit) this.wegen.push([uit.id, d.id]);
    return d;
  }
  nieuwDorp(r) {
    const vrij = this.land.plekken.filter(p => !this.dorpen.some(d => d.plek === p)); if (!vrij.length || !this.leef.length) return;
    let b = null, bs = 1e9, bu = null; const haal = this.land.haal, bewoond = new Set(this.leef.map(d => d.letter));
    for (const p of vrij) for (const d of this.leef) {
      let s = Math.hypot(p.x - d.x, p.y - d.y) / haal; if (d.inw < 40) s += 3; if (!bewoond.has(p.letter)) s -= 1.5; s -= p.s * .5;
      if (s < bs) { bs = s; b = p; bu = d; }
    }
    const nieuwEiland = !bewoond.has(b.letter), d = this.sticht(b, bu, r), n = this.naam(d), o = this.naam(bu), G = this.gewesten[b.letter].naam;
    if (!this.redenen || !this.redenen.length) this.redenen = r.schud(this.redenen ? KORT : VERTREK); const Z = tel(3 + r.int(9)), bet = `"${d.a} ${d.b}"`;
    if (nieuwEiland) { const x = `"${d.a} ${d.b}"`, L = [
      `Een boot uit ${o} vaart verkeerd en blijft. Het eiland heet voortaan ${G}. Het eerste huis heet ${n}, ${x}, en 's avonds brandt er licht.`,
      `Vissers uit ${o} schuilen voor een bui op een leeg eiland. De bui gaat over, zij niet. Ze noemen het ${G}, en hun eerste huis ${n}, ${x}.`,
      `Vanuit ${o} zag men aan de overkant altijd alleen vogels. Nu staat er een huis: ${n}, ${x}. Het eiland heet ${G}. De vogels zijn iets opgeschoven.`,
      `Een boot uit ${o} komt een geit terughalen die is weggezwommen. De geit wil niet mee. Zo begint ${n}, ${x}, op het eiland ${G}.`,
      `Twee zussen uit ${o} roeien om het hardst en vergeten te keren. Waar ze aankomen heet nu ${G}. Hun huis heet ${n}, ${x}. Wie er won, staat er niet bij.`,
      `Uit ${o} vertrekt een boot met planken, zaad en één raam. Op ${G} bouwen ze het huis om het raam heen. Het heet ${n}, ${x}.`,
      `Iemand uit ${o} wilde één nacht op een leeg eiland slapen. Het werd een winter, en toen kwam de familie. Het eiland heet ${G}, het huis ${n}, ${x}.`]; this.over = (this.over ?? -1) + 1; this.meld('oversteek', L[this.over % L.length], 2, d); }
    else this.meld('stichting', this.redenen.pop()(o, n, Z, bet, this.taal.persoon(r)), 1, d);
  }

  maakBoog(r) {
    const L = this.land.letters, g = this.geleerden, w = this.taal.woord, T = r.schud(THEORIEEN), n = L.length;
    const paren = []; L.forEach((l, i) => L.forEach((m, j) => { if (j > i && l.l === m.l) paren.push([i, j]); }));
    const zee = this.zeeen[0], b = [];
    const v = (jaar, soort, f, gew = 3) => b.push({ jaar: jaar === 903 ? 903 : jaar + r.int(14), soort, f, gew, kant: KANT[jaar] && KANT[jaar](w) });
    v(118, 'teken', () => `Om schapen uit elkaar te houden krijgt elk eiland een eigen brandmerk. Men tekent gewoon de kust na. Dat is het makkelijkst.`);
    v(196, 'schrift', () => `De brandmerken worden nu ook op kruiken gezet, en dan op brieven. Elk merk staat voor een klank. Er zijn ${tel(this.taal.letters.length)} letters. Meer eilandvormen zijn er niet, dus meer letters ook niet.`);
    v(262, 'eerste', () => `Oudst bewaarde tekst van de eilanden, gekrast in een kaasplank: "${this.lexNu().nee}, ${this.lexNu().schaap}, ${this.lexNu().nee}." Vertaling: nee, schaap, nee.`);
    v(318, 'kaart', () => `${g[0]} tekent de eerste kaart. De kust klopt nergens, maar er staat wel een mooie vis op.`);
    v(389, 'theorie', () => `Waarom heeft het land deze vorm? ${g[1]} denkt het te weten: ${T[0]}`);
    v(452, 'theorie', () => `${g[2]} weerspreekt ${g[1]} in een boek van negenhonderd bladzijden. De ware verklaring: ${T[1]}`);
    if (paren.length) v(521, 'tweeling', () => { const [i, j] = paren[r.int(paren.length)]; return `Opmeting toont aan dat ${this.gewesten[i].naam} en ${this.gewesten[j].naam} dezelfde vorm hebben. Beide eilanden beschuldigen elkaar van overschrijven.`; });
    else if (zee) v(521, 'zee', () => `Landmeters lopen helemaal rond de ${zee.naam} en komen uit waar ze begonnen. Een zee binnen in een eiland. ${g[3]}: "Dit kan geen toeval zijn, maar ik weet niet wat het dan wel is."`);
    else v(521, 'rand', () => `Landmeters stellen vast dat geen twee eilanden dezelfde vorm hebben. ${g[3]}: "Dat is of heel gewoon, of heel bijzonder." De zaal gaat verdeeld naar huis.`);
    v(588, 'kaart', () => `De Grote Opmeting is klaar. Voor het eerst passen alle ${tel(n)} eilanden op één vel. Kinderen leggen het vel op de kop en krijgen straf.`);
    v(618, 'homoniem', () => { const x = this.taal.botsing(this.jaar, (this.leef[0] || {}).letter); return x ? `Door slijtage klinken "${x[1]}" en "${x[2]}" nu precies gelijk: ${x[0]}. In ${this.naam(this.leef[0])} leidt dat binnen een week tot een ongeluk, een huwelijk en een nieuw recept.` : `Een taalkundige meldt dat geen enkel woord op de eilanden hetzelfde klinkt als een ander. Hij klinkt zelf een beetje teleurgesteld.`; }, 2);
    v(700, 'oervorm', () => `${g[6]} legt duizend versleten woorden naast elkaar en rekent terug. Alle zouden afstammen van één Oervorm. Voorlopig luidt die ${this.oer(this.leen.length)}, met een sterretje, omdat niemand het ooit heeft horen zeggen.`);
    v(826, 'oervorm', () => this.leen.length ? `${g[6]} klaagt dat er woorden in de taal zitten die nergens van afstammen, zoals "${this.vormVan(this.leen[0])}". "Alsof iemand ze van buiten naar binnen heeft gegooid." Zonder die woorden wordt de Oervorm ${this.oer()}.` : `De Oervorm is weer iets completer: ${this.oer()}. ${g[6]} zegt hem hardop op het balkon en krijgt kippenvel, maar het was ook koud.`);
    v(655, 'theorie', () => `Congres over de Vorm. De aanhang van ${g[1]} en die van ${g[2]} verlaten de zaal door verschillende deuren. Een derde groep blijft zitten en meent: ${T[2]}`);
    v(731, 'vlieger', () => `${g[4]} laat zich aan een vlieger ophijsen boven ${this.toppen[0] ? this.toppen[0].naam : 'de kust'}. Terug op de grond zegt ${g[4].split(' ')[0]} drie dagen niets, en dan: "Het is netjes."`);
    v(792, 'spot', () => `De Academie noemt de waarneming van ${g[4]} "hoogteziekte met een potlood". Vliegers worden belast.`);
    v(858, 'kind', () => `In ${this.naam(this.leef[r.int(this.leef.length)])} oefent een kind van zes de letters op een oude zeekaart. "Deze heb ik al," zegt ${g[5].split(' ')[0]}, en wijst het hele land aan, van links naar rechts.`);
    { const d = () => { const l = this.leef.slice().sort((a, b) => a.x - b.x); return l[l.length * .6 | 0] || l[0]; }, op = d => ({ op: [d.x, d.y], z: .86, d: 1.1 });
      v(806, 'avond', () => { const x = d(); return [`In ${this.naam(x)} valt de schaduw van ${this.gewest(this.leef.slice().sort((a, b) => a.x - b.x)[0]).naam} sinds kort al om drie uur over de daken. Men noemt het de vroege avond, en eet er gewoon eerder om.`, x, op(x)]; }, 2);
      v(874, 'avond', () => { const x = d(); return [`De vroege avond begint in ${this.naam(x)} nu voor het middageten. Een meetkundige loopt met krijt langs de rand van de schaduw en trekt hem over. "Raar," zegt die. "Rechte stukken, en dan opeens een bocht. Een berg heeft geen handschrift."`, x, op(x)]; }, 3); }
    v(903, 'lezing', () => `Heel het land leest de kaart hardop. Er staat: ${this.gerekt}. ${this.lang ? 'Zo lang als het geduurd heeft, zo lang houden ze het aan. ' : ''}${this.zonk ? 'Op de open plek is het water lichter. "Hier stond iets," zegt iemand, en dan zegt niemand meer iets.' : this.vormen.los ? 'Eén i heeft geen puntje. Iedereen kijkt naar de horizon, waar de stip ligt.' : this.vormen.open >= 0 ? `Een kind leest de ${this.gewesten[this.vormen.open].letter} eerst verkeerd, want daar loopt het kanaal. Niemand lacht.` : 'Die avond zegt niemand meer iets. De schapen ook niet.'}`, 4);
    v(931, 'debat', () => `Wie schrijft er in bergen? En waarom juist ${this.leest}? De scholen sluiten vrede, want ze hadden allemaal ongelijk.`);
    v(958, 'besluit', () => `De eilanden besluiten eensgezind: je laat iemand die iets zegt niet zonder antwoord staan. Alle lantaarns worden verzameld.`);
    v(980, 'boten', () => `De boten liggen klaar. ${g[5]}, de honderd ruim voorbij, mag het laatste woord kiezen. Ze laat zich naar de steen brengen, zit daar een avond, en komt terug met een briefje.`);
    return b.sort((a, b) => a.jaar - b.jaar);
  }
  get kennis() { return Math.max(0, Math.min(1, (this.jaar - 180) / 720)); } // hoe goed zij hun eigen land kennen
  get gelezen() { return this.kroniek.some(k => k.soort === 'lezing'); }

  // Het land is een woord dat duizend jaar lang wordt uitgesproken. Van binnenuit heet dat een tijdperk.
  tijdperk(j) {
    const T = this.perken = this.perken || tijdperken(this.woord), i = T.findIndex(e => e.van === j), n = this.leef[0] && this.naam(this.leef[0]), weg = e => this.zonk && this.zonk.k === e.i0; if (!n) return;
    if (i > 0 && j < 1000) { const e = T[i], voor = T[i - 1], k = T.slice(0, i).filter(x => x.soort === e.soort).length, plof = voor.soort === 'p' && !weg(voor) ? 'Eén klap, overal tegelijk. ' : ''; const t = weg(e) ? 'Er had nu iets moeten beginnen. Dat voelt iedereen. Er begint niets.' : {
      open: ['Er staat een andere wind, en hij houdt aan. Alles gaat er een beetje van open: ramen, schuren, monden.', 'De lucht zingt weer, op een toon die de grootouders niet kennen.', 'Opnieuw zo\'n lange, open eeuw. Men laat de deuren maar staan.', 'De wind draait en krijgt weer klank.'],
      s: ['Sinds dit voorjaar ruist het. Dag en nacht, overal. Men went eraan harder te praten.', 'Het ruisen is terug. Ouders sussen hun kinderen en weten niet meer wie begon.'],
      p: ['Het is opeens stil. Geen wind, geen galm. Er worden kinderen geboren die niet beter weten.', 'Weer een windstille tijd. De oude mensen houden hun adem in en kunnen niet zeggen waarom.'],
      n: ['Er hangt een brom over de eilanden. Wie een hand op tafel legt, voelt hem ook.', 'Het bromt weer, zacht en met dichte mond.'],
      r: ['Alles trilt een beetje. In elke kast rinkelt het servies, een mensenleven lang.', 'De kopjes rinkelen weer. Men zet er vilt onder.'] }[e.soort]; const z = typeof t === 'string' ? t : t[k % t.length]; this.meld('tijdperk', plof + z, 2, null, { kant: weg(e) ? `Dat was de plek van de ${e.l}.` : `Dat was de ${e.l}.`, perk: 1 }); }
    if (j === 922) { const e = T.find(x => j < x.tot) || T[T.length - 1], l = T.indexOf(e), over = T.slice(l + 1).map(x => x.l); this.meld('uitspraak', `Een klankmeester uit ${n} legt oude weerberichten naast de kaart. "Het woord wordt nog gezegd," fluistert die. "Al ruim negenhonderd jaar. Wij wonen in de ${e.l}.${over.length ? ` Daarna nog de ${over.join(', de ')}.` : ' Dat is de laatste.'} In het jaar duizend is het uit." Iemand vraagt wat er daarna komt. "Dan zijn wij aan de beurt."`, 3); }
  }
  stap() {
    const j = ++this.jaar, r = toeval(`${this.zaad}|${j}`);
    if (j > EINDE) { this.jaar = EINDE; return false; }
    if (j === 0) {
      const p = this.land.plekken.filter(p => p.kust), begin = p[r.int(Math.min(6, p.length))] || this.land.plekken[0]; this.start = begin ? begin.letter : 0;
      if (begin) { const d = this.sticht(begin, null, r); this.meld('landing', this.vorige ? `Eenenveertig mensen in één boot. Ze komen van het eiland "${this.vorige.woord}" en zijn op een stem afgegaan.${this.erf ? ` Onder in de kist zit, in doeken gewikkeld, ${this.erf.length > 1 ? 'een handvol letters' : 'één letter'} van daar: ${[...this.erf].join(', ')}. Hier bestaat die klank niet.` : ''} Ze noemen de plek ${this.naam(d)}: "${d.a} ${d.b}".` : `Eenenveertig mensen in één boot. Ze weten niet waar ze zijn, en vinden het er wel droog. Ze noemen de plek ${this.naam(d)}: "${d.a} ${d.b}".`, 3, d); }
      return true;
    }
    for (const i of this.ingrepen) if (i.jaar === j) this.verwerk(i, r);
    const doel = Math.min(this.land.plekken.length, 2 + Math.floor(j / 26));
    if (this.leef.length < doel && j > 14 && !(j > 171 && j < 184) && r.kans(.16)) this.nieuwDorp(r);
    for (const d of this.leef) { const max = (120 + j * 2.6) * d.groei; d.inw += d.inw * .035 * (1 - d.inw / max); }
    while (this.boog.length && this.boog[0].jaar <= j) { const b = this.boog.shift(); const f = b.f(), L = Array.isArray(f) ? f : [f, null, {}]; this.meld(b.soort, L[0], b.gew, L[1], { ...(b.kant ? { kant: b.kant } : {}), ...L[2] }); this.volgend = Math.max(this.volgend, j + 6); }
    if (j === 21 && !this.regens) { const d = this.leef[0]; this.meld('dorst', `De put van ${this.naam(d)} staat droog. ${this.taal.persoon(r)} kijkt omhoog en zegt, tegen niemand in het bijzonder: "Als het nu eens regende." Een kind legt vast een vinger op de grond en houdt hem daar.`, 3, d, { w: 'regen', kant: 'Er stond dus wél iemand.' }); }
    if (j === 47) this.meld('fles', `Voor de kust drijft iets van glas. Het is leeg. Nog wel.`, 2, this.leef[0], { kant: 'Wij dachten dat hij leeg was.' });
    if (this.erf && (j === 145 || j === 505 || j === 952)) this.meld('erfstuk', { 145: `De oudsten van ${this.naam(this.leef[0])} halen het erfstuk uit de doeken: ${[...this.erf].join(', ')}. Iedereen mag even kijken. Niemand weet hoe je het uitspreekt.`, 505: `Een geleerde likt aan het erfstuk uit het vorige land en noteert: "Vermoedelijk een klank."`, 952: `Het erfstuk wordt van de zolder gehaald. "Als we het ooit nodig hebben," zegt de oudste, "dan nu."` }[j], 2);
    if (this.fles) this.flesVerhaal(j); if (this.zonk) this.zonkVerhaal(j); this.vormen.stap(j, toeval(`vorm|${this.zaad}|${j}`)); this.familie.stap(j); this.tijdperk(j); this.hand.stap(j); this.openPlek(j); drijfstap(this, j); if (j === 336 && !this.vlek) this.meld('gebaar', `Er zat een vlek op de nieuwe kaart. De tekenaar had de pen te lang stil laten staan op zee. Men heeft hem er net op tijd afgeschraapt, voordat er iemand heen voer.`, 3, null, { w: 'vlek' }); if (this.vlek) this.vlekVerhaal(j); klopstap(this, j); weerzien(this, j, r); rite(this, j); sage(this, j, toeval(`sage|${this.woord}|${j}`));
    if (this.dief && !this.dief.terug) { const f = this.dief, op = { 9: `${f.p} wordt vrijgesproken van diefstal wegens te korte armen. De rechter houdt de rest van de zitting de eigen armen onder tafel.`, 48: `De lege plek van "${f.stuk}" trekt meer bezoekers dan het stuk ooit deed. Er komt een lege plek bij.`, 160: `Er verschijnt een boek over de verdwijning. Conclusie: het is niet gestolen, het is geleend door iemand zonder adres.`, 340: `Kinderen leggen soms iets kleins op de lege plek. Een knoop, een schelp. "Voor als het terugkomt," zeggen ze, "dan is het niet alleen."` }[j - f.jaar]; if (op) this.meld('dief2', op, 2); }
    if (j === 957) this.antwoord = kiesAntwoord(this.rest, this.vorige ? this.vorige.al || [this.vorige.antwoord] : [], this.stemming(), this.erf + (this.strand || '')); if (j === 957 && this.vorige && this.vorige.n >= VOL * 2 && kaal(this.vorige.eersteWoord || '') === kaal(this.woord) && !this.zonk) this.antwoord = { tekst: this.vorige.eerste, echo: false, kandidaten: [], gekozen: true };
    if (j === 966 && this.vorige && this.vorige.n >= VOL && this.erf) this.meld('terug', `Vanavond vaart er een boot uit met één letter aan boord, in doeken: de ${this.erf[0]}. "Wij kunnen nu bijna alles zeggen," zegt ${this.taal.persoon(r)}. "Dat was nooit de bedoeling. Dan hoor je niet meer wat we uitkozen."`, 4);
    if (j === 966 && this.vorige && this.vorige.n >= VOL * 2) this.meld('terug', `De kist is leeg. Alle letters zijn terug. "Rustig," zegt ${this.taal.persoon(r)}, en gaat erop zitten, want het is ook gewoon een goede kist.`, 4); if (j === 957 && this.vormen.los) this.antwoord = { ...this.antwoord, tekst: this.taal.stip(this.antwoord.tekst) }; if (j === 957 && this.lang) this.antwoord = { ...this.antwoord, kaal: this.antwoord.tekst, tekst: rek(this.antwoord.tekst, this.lang.l, this.lang.s) };
    const wet = this.taal.wetten[this.wetI];
    if (wet && wet.jaar <= j) {
      this.wetI++; const d = this.leef.find(d => this.naam(d, j - 2) !== this.naam(d, j));
      if (d) this.meld('taal', `${wet.n}. ${wet.u} ${this.naam(d, j - 2)} heet voortaan ${this.naam(d, j)}.`, 2, d); if (wet.l) this.vormen.slijt = { l: wet.l, j: j + 9 };
    }
    for (const l of this.leen) l.duiding.forEach(f => { if (l.jaar + f.na === j) { const d = this.dorpen[l.dorp]; this.meld('leen', f.t(this.vormVan(l, j), this.naam(d)), 2, d); } });
    if (this.strand) { const l = this.strand, n = this.naam(this.leef[0] || this.dorpen[0]); const t = { 88: `Op het strand van ${n} ligt een ${l}. Niemand bracht hem. Ze wassen het zout eraf en leggen hem in een kist, op wol.`, 430: `De kist met de ${l} gaat bij een brand als eerste naar buiten. Daarna pas het geld.`, 799: `Een kind mag de ${l} één keer vasthouden. Hij is lichter dan het dacht.`, 958: `De kist gaat open. Moeten ze hem gebruiken? Er wordt lang gezwegen. Dan knikt ${this.familie.moa || this.geleerden[5]}.` }[j]; if (t) this.meld('strand', t, j === 88 || j === 958 ? 3 : 2); }
    if (j === 742 && this.korrelN) this.meld('korrel', `Kinderen leren het getal ${this.korrelN} vóór hun eigen naam. Op begrafenissen zegt men: hij is nu even ertussen.`, 2);
    if (j === 911) this.meld('stenen', `Op het strand liggen vijf stenen die niemand er ooit heeft neergelegd. In oud schrift staat er wat ieder kind kan lezen: verhaal, kaart, taal, museum, gesprek. ${this.taal.persoon(r)} legt een hand op de tweede, en voelt dat hij warm is van iemands vinger.`, 3);
    if (this.eenklank && j === 40) this.meld('eenklank', `Er is hier maar één klank, dus alle namen lijken op elkaar. Men zegt ze daarom langer. Voor het verste dorp heb je een diepe adem nodig.`, 3);
    if (j >= this.volgend && j < 975 && this.leef.length) {
      this.volgend = j + 6 + r.int(5);
      for (let k = 0; k < this.verhalen.length; k++) {
        const v = this.verhalen[this.vi++ % this.verhalen.length]; if (v.van > j || v.tot < j || v.na && !this.gehad.has(v.na)) continue; const eer = v.na && this.bij[v.na]; if (eer && v.wacht && j - eer.j < v.wacht) continue; if (v.id) this.gehad.add(v.id);
        const d = eer && v.zelfde && !eer.d.weg ? eer.d : r.kies(this.leef), a = this.leef.filter(x => x !== d), e = a.length ? r.kies(a) : null; if (v.twee && !e) continue;
        const ctx = { d: this.naam(d), e: e && this.naam(e), p: this.tijdgenoot(r), q: this.taal.persoon(r), n: 2 + r.int(11), tel, G: this.gewest(d).naam, berg: (this.toppen[d.letter % this.toppen.length] || { naam: this.naam(d) }).naam, L: this.taal.letters.length, lex: this.lexNu(d.letter), r, woord: g => this.taal.lex[g], W: this.taal.woord, inw: this.inwoners(), oud: eer && eer.p }; if (v.id) this.bij[v.id] = { d, j, p: ctx.p }; if (v.stil) this.volgend = j + v.stil; this.meld(v.s || 'dag', v.f(ctx), v.g || 1, d, v.k ? { kant: v.k(ctx) } : {});
        this.verhalen.splice((this.vi - 1) % this.verhalen.length, 1); break;
      }
    }
    if (j === EINDE) this.meld('antwoord', this.antwoord.zacht ? `Er is lang over gepraat, en niemand wist iets te zeggen dat goed genoeg was. Ze geven het woord terug, heel zacht: ${this.antwoord.tekst}. En ze blijven liggen, met de lampen aan.` : this.antwoord.echo ? `Hun alfabet is te klein voor een ander woord. Dus zeggen ze het jouwe terug, zo lang als ze kunnen: ${this.antwoord.tekst}.` : `Op het briefje van ${this.geleerden[5]} staat, met de letters die ze hebben, ${this.antwoord.strand ? `en die ene ${this.antwoord.strand} die niemand bracht` : 'en dat zijn alleen de jouwe'}: ${this.antwoord.tekst}.${[...this.erf].some(l => this.antwoord.tekst.includes(l) && !this.taal.letters.includes(l)) ? ' Voor het eerst in duizend jaar gebruiken ze ook het erfstuk.' : ''}`, 4);
    return true;
  }
  tot(j) { while (this.jaar < j && this.stap()); }

  oer(v = 0) { const o = this.taal.oervorm(this.jaar, v); return this.zonk ? o.slice(0, this.zonk.k + 1) + '?' + o.slice(this.zonk.k + 2) : o; }
  tijdgenoot(r) { const k = this.jaar / 55 | 0; if (!this.nuLeven || this.nuLeven.k !== k) { const g = toeval(`leven|${this.woord}|${k}`); this.nuLeven = { k, p: Array.from({ length: 3 }, () => this.taal.persoon(g)) }; } return r.kans(.75) ? r.kies(this.nuLeven.p) : this.taal.persoon(r); }
  dichtst(x, y) { let b = null, bd = 1e9; for (const d of this.leef) { const a = Math.hypot(d.x - x, d.y - y); if (a < bd) { bd = a; b = d; } } return [b, bd]; }
  verwerk(i, r) {
    if (i.type === 'drijf') return spoelaan(this, i, r); if (i.type === 'vlek') return this.maakVlek(i, r); if (i.type === 'bleef') { this.bleef = this.jaar; return this.meld('bleef', `Er bleef iemand bij het lichte water, een hele poos, zonder iets te zeggen. Meer staat er niet in het logboek. Het hoeft er ook niet in.`, 4); } if (i.type === 'klop') { const [d] = this.dichtst(i.x, i.y); if (d) klopverhaal(this, i, d); return; } if (i.type === 'open') return this.meld('open', `Er wordt opengedaan. Eén tel lang valt er licht van de verkeerde kant. "Dag," zegt ${this.taal.persoon(r)}, omdat iemand toch iets moet zeggen. Daarna weet niemand meer wat men ook alweer wilde vragen.`, 4); if (i.type === 'korrel') return korrel(this, i, r); if (i.type === 'windstil') return this.meld('windstil', `Er is een middag geen zuchtje wind. De boten liggen stil en bewegen dan toch, met kleine rukjes. ${this.taal.persoon(r)} houdt de adem in, om te helpen.`, 2, null, { kant: 'U was even weg, of u keek gewoon. Dat konden wij niet zien.' }); if (i.type === 'herhaal') return herhaald(this, r); if (i.type === 'luister') return geluisterd(this, r); if (i.type === 'adem') return this.adem(i); if (i.type === 'knipper') return knipper(this, r); if (i.type === 'gebaar') return gebaar(this, i, r); if (['regen', 'fluister', 'schapen'].includes(i.type)) onthoud(this, i, this.dichtst(i.x, i.y)[0]); if (i.type === 'beef' || i.type === 'klank' || i.type === 'stil') return noodlot(this, i, r); if (i.type === 'blik') return blik(this, i, r); if (i.type === 'dag') return dag(this, i, r);
    if (i.type === 'olie') { this.schaars = this.jaar; this.meld('olie', r.kies([`Lampolie is schaars. Niemand weet waar het aan ligt. De eilanden gaan op rantsoen: één lamp per straat, en verhalen alleen in het donker.`, `De lampen branden laag. Een geleerde meent dat er "ergens een voorraad opraakt, heel groot en heel ver weg".`]), 3); return; }
    if (i.type === 'dageraad') { if (!this.schaars) return; this.schaars = 0; const f = hoofd(this.lexNu().vuur || this.lexNu().maan); this.dageraden = (this.dageraden || 0) + 1; this.meld('dageraad', this.dageraden > 1 ? `Weer een tweede zonsopgang op één dag. Men wekt de kinderen: het is ${f}!` : `Midden op de avond wordt het nog een keer ochtend. Alle lampen branden vanzelf. Sindsdien viert men elk jaar ${f}, het feest van het licht dat terugkwam zonder dat iemand het had aangestoken.`, 3); return; }
    if (i.type === 'schapen') {
      const [d] = this.dichtst(i.x, i.y), n = this.naam(d), kan = i.l && this.taal.letters.includes(i.l); this.schapenschrift = this.jaar;
      this.meld('schapen', !i.l ? `De schapen van ${n} staan vandaag raar. Ze willen niet zeggen waarom.` : kan ? `De schapen van ${n} staan vandaag raar. Van boven gezien misschien een ${i.l}, maar er is niemand boven.` : `De schapen van ${n} gaan in een vorm staan die niemand kent. Dan eten ze de rest van de vorm op.`, 2, d, { kant: i.l ? `De schapen wisten het. ${kan ? `Een ${i.l}.` : 'Ze probeerden zelfs een nieuwe letter.'}` : 'De schapen wisten het.' }); return;
    }
    if (i.type === 'steel') {
      const p = this.dief = { stuk: i.stuk, jaar: this.jaar, p: this.taal.persoon(r) }; this.meld('diefstal', `Uit het museum is een topstuk verdwenen: "${i.stuk}". Geen braak, geen sporen, wel een vage geur van buiten. ${p.p} wordt aangehouden, want die stond het dichtst bij.`, 3, null, { kant: `Wij weten nu wie het was. Wij zeggen niets.` }); return;
    }
    if (i.type === 'terug' && this.dief) { this.meld('terug', `"${this.dief.stuk}" ligt op een ochtend weer in de vitrine, iets warmer dan voorheen. Het museum verhoogt de entree.`, 3); this.dief.terug = this.jaar; return; }
    if (i.type === 'verdrink') { if (this.magZinken(i.letter)) this.zink(i.letter, r); return; }
    const [d, a] = this.dichtst(i.x, i.y); if (!d) return;
    if (i.type === 'regen') {
      const n = this.naam(d), dicht = a < this.land.haal * 1.6;
      if (!dicht) { if (r.kans(.4)) this.meld('regen', `Een bui boven leeg land bij ${n}. Er staat niemand onder. De bui lijkt daar even van te schrikken en houdt op.`, 1, d); return; }
      this.regens++; d.regens++;
      if (i.duur > 3.2) { this.vloeden++; const weg = Math.round(d.inw * .22); d.inw -= weg; d.groei *= .82; this.nat.push({ x: i.x, y: i.y, jaar: this.jaar }); this.meld('vloed', r.kies([`${n} staat onder water. ${hoofd(tel(weg > 14 ? 14 : Math.max(2, weg)))} boten vol inboedel drijven langs. ${this.taal.persoon(r)}: "Wie dit doet, bedoelt het niet kwaad, maar heeft geen gevoel voor maat."`, `Het regent zo lang op ${n} dat de vissen de markt bezoeken. Een deel van de bewoners verhuist naar hoger gelegen familie.`]), 2, d); return; }
      d.inw *= 1.16; d.groei *= 1.06; this.nat.push({ x: i.x, y: i.y, jaar: this.jaar });
      this.meld('regen', r.kies(REGEN[Math.min(REGEN.length - 1, d.regens - 1)])(n, this.taal.persoon(r)), 2, d);
    }
    if (i.type === 'fles') {
      const v = this.taal.leen(i.naam); this.fles = { naam: i.naam, vorm: v, jaar: this.jaar, dorp: d.id }; const mis = [...new Set(kaal(i.naam))].filter(l => !this.taal.letters.includes(l));
      this.meld('flesvondst', `Bij ${this.naam(d)} spoelt een fles aan met één naam erin. ${mis.length ? `Een deel van de krabbels zegt hun niets. Ze houden het op ${hoofd(v)}` : `Ze lezen hem hardop: ${hoofd(v)}`}. De fles gaat op een plank, voor het geval er iemand om komt vragen.`, 3, d);
    }
    if (i.type === 'fluister') {
      const zin = versta(this, i.woord, d); if (zin) { if (aanspraak(this, d, i.woord, zin, r) === 'regen') { d.regens++; this.regens++; d.inw *= 1.1; this.nat.push({ x: d.x, y: d.y, jaar: this.jaar }); } return; }
      const v = this.taal.leen(i.woord), D = r.schud(DUIDING)[0];
      this.leen.push({ bron: i.woord, vorm: v, jaar: this.jaar, dorp: d.id, duiding: [{ na: 24 + r.int(10), t: D[1] }, { na: 95 + r.int(30), t: D[2] }], bet: D[0] });
      const mis = [...new Set(kaal(i.woord))].filter(l => !this.taal.letters.includes(l));
      this.meld('leen', `In ${this.naam(d)} horen drie mensen tegelijk een woord dat niemand zei. ${mis.length ? `Hun alfabet kent geen ${mis.slice(0, 3).join(', ')}, dus ze schrijven` : 'Ze schrijven'}: ${v}. Wat het betekent zoeken ze nog uit.`, 3, d);
    }
  }
  // Een vlek op de kaart. Kaarten liegen niet, dus moet er een eiland zijn.
  maakVlek(i, r) { if (this.vlek || this.jaar >= 588 || this.jaar < 318) return; this.vlek = { x: i.x, y: i.y, jaar: this.jaar, naam: hoofd(this.taal.wortel(r, 3, 5)) }; const G = this.land.gewest[(i.y | 0) * this.land.W + (i.x | 0)]; if (G >= 0) { const [d] = this.dichtst(i.x, i.y); if (d) { this.vlek.dorp = d.id; this.vlek.x = d.x; this.vlek.y = d.y; } } this.meld('vlek', `Er zit een vlek op de kaart. De tekenaar zweert dat die er gisteren niet zat, en dat de inktpot dicht was. Men laat hem drogen.`, 3); }
  vlekVerhaal(j) {
    const V = this.vlek, r = toeval(`vlek|${this.zaad}|${j}`), p = () => this.taal.persoon(r), n = V.naam, op = { op: [V.x, V.y], z: .5 }, m = (t, g = 2, x) => this.meld('vlek', t, g, null, x);
    if (V.dorp != null) { // de vlek viel op mensen
      const d = this.dorpen[V.dorp]; if (!d || d.weg) return; const s = this.naam(d), q = (t, g = 2) => this.meld('vlek', t, g, d);
      if (j === V.jaar + 9) q(`Bij het overtekenen is ${s} onder de vlek gebleven. Op de kaart is daar nu inkt. In ${s} merkt men er niets van. Alleen komt er geen bezoek meer.`, 3);
      if (j === V.jaar + 34) q(`${s} krijgt een beleefde brief: het bestaat niet. Of men de brief wil terugsturen als hij verkeerd bezorgd is.`, 3);
      if (j === V.jaar + 72) q(`${s} schrijft terug dat het wél bestaat, en dat het brood er zelfs goed is. Het antwoord luidt dat brieven uit ${s} helaas niet in behandeling genomen kunnen worden.`);
      if (j === Math.max(596, V.jaar + 90)) q(`De Opmeting logeert drie nachten in ${s}, eet er goed, en noteert: hier is niets.`, 3);
      if (j === 742) q(`${s} betaalt al eeuwen geen belasting en is het mooiste dorp van de eilanden. Niemand daar begint nog over de kaart.`);
      if (j === 904) q(`Nu iedereen de kaart leest, ziet men waar de inkt zit. Vierhonderd mensen lopen naar ${s} om te kijken of het er is. Het is er. De soep staat klaar. "We dachten al," zegt ${p()}, "dat er een keer iemand zou komen."`, 4); return;
    }
    if (j === V.jaar + 9) m(`Bij het overtekenen is de vlek netjes meegenomen, met een kustlijn eromheen. Hij heet ${n}. "Het stond er toch al," zegt de tekenaar.`, 3);
    if (j === V.jaar + 34) m(`Drie boten varen naar ${n}. Ze zoeken elf dagen. ${p()} zegt bij terugkomst dat het er mooi is, maar moeilijk aan te leggen.`, 3, op);
    if (j === V.jaar + 72) m(`${p()} vertelt van een oudtante die uit ${n} kwam. Ze sprak er nooit over. Dat vindt men heel ${n}s.`);
    if (j === V.jaar + 131) m(`Voor anker bij ${n} ligt nu een lichtschip, zodat niemand op het eiland vaart. Er is tot nu toe niemand op het eiland gevaren. Het werkt dus.`, 3, op);
    if (j === Math.max(596, V.jaar + 20)) m(`De Opmeting vond op de plaats van ${n} alleen water. Dat is genoteerd. Niemand wil degene zijn die ${n} van de kaart haalt.`, 3);
    if (j === 742) m(`${n} krijgt een zetel in de raad. De stoel is altijd leeg en heeft nog nooit iets doms gezegd.`);
    if (j === 904) m(`Eén ding op de kaart is geen letter. Rond, los, in het water: ${n}. Een kind leest het woord nog eens voor, en stopt daar. "Daar halen ze adem," zegt het. Sindsdien heet ${n} geen eiland meer, maar een leesteken. Het lichtschip blijft liggen.`, 4, op);
  }
  // De open plek. Zij vragen het één keer, en ze zeggen niet wat er moet gebeuren.
  openPlek(j) {
    const z = this.zonk, w = this.vorige && this.vorige.doek, r = () => toeval(`plek|${this.zaad}|${j}`); if (w && j === 14) this.meld('doek', `Onder in de boot lag al die tijd iets in doeken. Het is een ${w}. "Van vorige keer," zegt ${this.taal.persoon(r())}. Meer weet niemand, alleen dat er iemand bij gebleven is.`, 3); if (!z || this.bleef) return; const L = this.land.letters[z.k], x = { op: [L.cx, L.cy], z: .5 };
    if (j === 917) this.meld('openplek', `${this.taal.persoon(r())} roeit naar het lichtere water, waar ${z.naam} lag, en legt de riemen neer. "Wist u," klinkt het na een tijd, naar boven, "dat hier mensen woonden?"`, 4, null, x);
    if (j === 936) this.meld('openplek', `Men vaart nog elke dag naar het lichte water. Niemand hoeft er iets te doen. Het helpt alleen als er iemand stil blijft, een volle minuut, met een hand op het water.`, 3, null, x);
    if (j === 956) this.meld('openplek', `Vanavond roeit er niemand meer uit. Het lichte water ligt er nog. De plek blijft vrij.`, 3);
  }
  flesVerhaal(j) {
    const f = this.fles, d = this.dorpen[f.dorp].weg ? this.leef[0] : this.dorpen[f.dorp], n = this.naam(d), v = hoofd(this.taal.nu(f.vorm, f.jaar, j, d.letter)), op = { 60: `Er is in ${n} nog altijd niemand die ${v} heet. Voor de zekerheid wordt er bij feesten een stoel vrijgehouden.`, 170: `Kinderen in ${n} zingen een liedje over ${v}, die ver weg woont en vast ook weleens uit het raam kijkt.`, 330: `De stoel van ${v} is versleten zonder dat er ooit iemand op zat. Er komt een nieuwe, met een kussen.`, 520: `"Dat is voor ${v}," zeggen mensen in ${n} als ze iets moois zien en niemand hebben om het aan te laten zien.`, 760: `Een geleerde bewijst dat ${v} nooit heeft bestaan. ${n} luistert beleefd en dekt een plaats extra.` }[j - f.jaar];
    if (op) this.meld('fles2', op, 3, d); if (j === 974) this.meld('fles3', `En aan wie moet het antwoord? In ${n} hoeft daar niemand over na te denken. Ze pakken de fles van de plank. Voor ${v}.`, 3, d);
  }
  vormVan(l, j = this.jaar) { return this.taal.nu(l.vorm, l.jaar, j, this.dorpen[l.dorp].letter); }
}

const REGEN = [
  [(n, p) => `Boven ${n} valt een korte, warme bui uit een heldere lucht. ${p} noteert de tijd, de plaats en het woord "hm".`, (n, p) => `Het regent op ${n} en nergens anders. ${p} loopt er drie keer in en uit om het zeker te weten.`],
  [(n, p) => `Weer regen op ${n}, weer uit het niets. ${p} richt het Bureau voor Doelgerichte Neerslag op. Er werkt één persoon.`],
  [(n, p) => `Derde bui op ${n}. ${p} bewijst met een grafiek dat de regen "aandacht" is. De grafiek is nat en slecht leesbaar.`],
  [(n, p) => `${n} staat bekend als het best begoten dorp van de eilanden. Reizigers nemen een hoed mee en doen alsof het toeval is.`, (n, p) => `In ${n} zegt men bij regen tegenwoordig "daar ben je weer". Kinderen zwaaien. ${p} doet het stiekem ook.`],
];
// Wat de kroniekschrijver er na de lezing met een ander potlood bij zet.
const KANT = {
  118: () => 'Wij schreven dus al. Met een heet ijzer, op een schaap.', 196: () => 'Meer eilandvormen waren er niet. Nu weten wij waarom.', 389: () => 'Nee.', 452: w => `Negenhonderd bladzijden. Het waren ${tel(w.length)} letters.`,
  588: () => 'De kinderen hebben hun straf teruggekregen, in snoep.', 731: () => 'Meer had er niet gezegd hoeven worden.', 792: () => 'De belasting is terugbetaald, met rente en een vlieger.',
};
const KORT = [ // als de goede redenen op zijn
  (o, n, Z, b) => `${hoofd(Z)} gezinnen uit ${o} stichten ${n}, ${b}. Er is geen verhaal bij.`,
  (o, n, Z, b) => `Een nieuw dorp: ${n}, ${b}. Het ligt op loopafstand van ${o}, en dat was de bedoeling.`,
  (o, n, Z, b, p) => `${p} zet een hek om niets en noemt het ${n}, ${b}. In het voorjaar staat er een school.`,
  (o, n, Z, b) => `${o} is vol tot aan het water. Wie nu trouwt, bouwt in ${n}, ${b}.`,
  (o, n, Z, b) => `De kinderen van ${o} worden groot en gaan. Ze noemen het ${n}, ${b}, en schrijven elke week.`,
  (o, n, Z, b) => `Waar eerst alleen wind was, ligt nu ${n}, ${b}. De wind is er ook nog.`,
];
const VERTREK = [
  (o, n, Z, b) => `${hoofd(Z)} gezinnen verlaten ${o} na een verhitte bijeenkomst over soep. Zij stichten ${n}, ${b}. Er wordt daar brood gegeten.`,
  (o, n, Z, b) => `In ${o} wordt het te vol. ${hoofd(Z)} gezinnen beginnen ${n}, ${b}. Daar is het nu ook vol.`,
  (o, n, Z, b, p) => `${p} uit ${o} loopt de verkeerde kant op en wil dat niet toegeven. Zo ontstaat ${n}, ${b}.`,
  (o, n, Z, b) => `Iemand uit ${o} had ergens een schaap zien staan. ${hoofd(Z)} gezinnen gaan kijken en blijven. Het dorp heet ${n}, ${b}. Het schaap is vertrokken.`,
  (o, n, Z, b) => `${n} wordt gesticht door mensen uit ${o} die eindelijk eens rustig wilden slapen. De naam betekent ${b}. De eerste nacht wordt er gefeest.`,
  (o, n, Z, b, p) => `${p} verliest een weddenschap en moet in de regen een dorp beginnen. Het lukt. Het heet ${n}, ${b}.`,
  (o, n, Z, b) => `Een ladder verdwijnt in ${o}. ${hoofd(Z)} gezinnen vertrekken met opvallend lange bagage. Zij stichten ${n}, ${b}, op een plek waar je goed bij kunt.`,
  (o, n, Z, b) => `Uit ${o} vertrekt een groep die het anders wil doen. In ${n}, ${b}, doen ze het hetzelfde, maar met nieuwe stoelen.`,
  (o, n, Z, b, p) => `${p} is twee dagen zoek. Als men ${p.split(' ')[0]} vindt, staat er al een huis, een hek en een naambordje: ${n}, ${b}.`,
  (o, n, Z, b) => `Er breekt een wiel van een kar uit ${o}. Reparatie duurt te lang. ${n}, ${b}, telt binnen een jaar ${Z} huizen.`,
  (o, n, Z, b) => `Twee geliefden uit ${o} mogen niet trouwen en bouwen een dorp waar het wel mag. Het heet ${n}, ${b}. De ouders komen er ook wonen, dat was niet de bedoeling.`,
  (o, n, Z, b) => `De koster van ${o} verkoopt per ongeluk een heuvel. De kopers noemen hem ${n}, ${b}, en gaan niet meer weg.`,
  (o, n, Z, b) => `${hoofd(Z)} gezinnen uit ${o} volgen een beek om te zien waar hij heen gaat. Naar ${n}, ${b}, blijkt.`,
  (o, n, Z, b, p) => `${p} wijst op een vlek aan de horizon en zegt: "Daar." Het is een meeuw. Toch staat er een jaar later ${n}, ${b}.`,
  (o, n, Z, b) => `Om de drukte in ${o} te ontlopen bouwt iedereen tegelijk een buitenhuis op dezelfde plek. Het heet nu ${n}, ${b}.`,
  (o, n, Z, b) => `Uit ${o} komen mensen met een plan op papier. Het waait de eerste avond weg. Ze gaan bij elkaar zitten, en zo staan de huizen er nog: ${n}, ${b}.`,
];
const DUIDING = [
  ['een stinkende kaas', (v, d) => `In ${d} is "${v}" nu de naam van een kaas. Hij stinkt, maar met overtuiging.`, (v, d) => `"${v}" betekent inmiddels ook: iemand die te lang op bezoek blijft.`],
  ['het gevoel iets te zijn vergeten', (v, d) => `Wie in ${d} een kamer in loopt en niet meer weet waarom, noemt dat "${v}".`, (v, d) => `Iemand schrijft een proefschrift over "${v}" en vergeet het in te leveren.`],
  ['een feestdag', (v, d) => `${d} viert voortaan elk jaar "${v}". Niemand weet waarom. Er is taart.`, (v, d) => `Het feest "${v}" duurt nu drie dagen. Er is een optocht, een tegenoptocht en een commissie.`],
  ['een vloek', (v, d) => `Een visser in ${d} stoot een teen en roept "${v}". Het voelt meteen goed. Het woord wordt verboden en dus populair.`, (v, d) => `"${v}" is afgesleten tot iets wat grootouders zeggen als de soep heet is.`],
  ['een klein soort geluk', (v, d) => `In ${d} heet het licht vlak na regen nu "${v}".`, (v, d) => `Wie iemand liefheeft, zegt op de eilanden "${v}". Het kwam ooit uit de lucht vallen, zegt men, en dat klopt.`],
  ['een schaap', (v, d) => `Een bijzonder eigenwijs schaap in ${d} wordt "${v}" genoemd. Het luistert er niet naar.`, (v, d) => `Alle eigenwijze schapen heten nu "${v}". Drie burgemeesters ook.`],
  ['een maat', (v, d) => `Eén "${v}" is voortaan de afstand die je loopt voor je spijt krijgt. ${d} voert de maat als eerste in.`, (v, d) => `De "${v}" wordt geijkt. Hij is langer dan iedereen dacht.`],
  ['de stilte tussen twee mensen', (v, d) => `Als in ${d} een gesprek stilvalt en het niet erg is, heet dat "${v}".`, (v, d) => `Er wordt een minuut "${v}" ingevoerd op alle vergaderingen. De besluiten worden beter.`],
];
