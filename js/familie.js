// Eén familie, één steen, één stok. Alles eromheen is een grap; dit niet.
import { hoofd } from './taal.js';

export class Familie {
  constructor(v, r) { this.v = v; this.stam = v.taal.wortel(r, 4, 6); this.r = r; this.eerste = Array.from({ length: 7 }, () => v.taal.persoon(r).split(' ')[0]); this.steen = null; this.moa = null; }
  achter(j = this.v.jaar) { return hoofd(this.v.taal.nu(this.stam, 60, Math.max(60, j), 0)); }
  heet(i) { const t = this.v.taal; let n = this.eerste[i]; for (const d of t.dood || []) if (d.jaar <= this.v.jaar) n = hoofd(t.zonder(n.toLowerCase(), this.v.jaar)); return t.stip(n); }
  zoekPlek(d) { const L = this.v.land, h = L.haal, H = (x, y) => { x |= 0; y |= 0; return x < 2 || y < 2 || x >= L.W - 2 || y >= L.H - 2 ? -9 : L.tex[(y * L.W + x) * 4]; }; let b = [d.x, d.y], bs = 1e9; for (let i = 0; i < 90; i++) { const a = i * 2.4, q = h * (.3 + i * .004), x = d.x + Math.cos(a) * q, y = d.y + Math.sin(a) * q, z = H(x, y); if (z < .3) continue; const s = Math.hypot(H(x + 2, y) - H(x - 2, y), H(x, y + 2) - H(x, y - 2)) + Math.abs(i - 24) * .02; if (s < bs) { bs = s; b = [x, y]; } } return { x: b[0], y: b[1], d, stok: true }; }
  stap(j) {
    const v = this.v, m = (t, x = {}) => v.meld('steen', t, 3, this.steen.d, { op: [this.steen.x, this.steen.y], z: 1.3, ...x }), A = this.achter(j);
    if (j === 64) { this.steen = this.zoekPlek(v.leef[0]); const n = v.naam(this.steen.d); m(`${this.heet(0)} ${A} vindt in de tuin een steen met een gat erin. ${this.heet(1)}, van de overkant, vindt een stok die erin past. Vanaf die avond zitten ze naast elkaar op de steen, aan de rand van ${n}.`); return; }
    if (!this.steen) return; const s = this.steen;
    if (s.d.weg && !s.verhuisd) { this.steen = this.zoekPlek(v.leef[0]); this.steen.verhuisd = true; this.steen.stok = s.stok; m(`De familie ${A} kwam met lege handen uit het water. Op één ding na. Hij was zwaar en niemand vroeg waarom. De steen ligt nu in ${v.naam(this.steen.d)}.`); return; }
    if (j === 107) m(`${this.heet(0)} ${A} sterft, in het voorjaar, zonder haast. ${this.heet(1)} zet de stok terug in de steen en laat hem daar staan.`);
    const x = (t, o = {}) => v.meld('achteruit', t, 2, s.d, o), n = () => v.naam(s.d); // de grap was rouw
    if (j === 108) x(`${this.heet(1)} gaat elke dinsdag naar het graf van ${this.heet(0)}, en loopt achteruit terug naar huis. Zo blijft het het langst in zicht.`);
    if (j === 163) x(`Kinderen in ${n()} lopen op dinsdag achteruit, "zoals de oude ${this.heet(1)} deed". Ze botsen tegen alles op en vinden het prachtig.`);
    if (j === 419) x(`In ${n()} sterft de laatste die weet waarom men er op dinsdag achteruit loopt. Er was niemand die ernaar vroeg.`);
    if (j === 702) x(`Het Kampioenschap Achteruitlopen van ${n()} krijgt een reglement van veertig bladzijden. Omkijken mag niet. Bij artikel één staat: "Reden: traditie".`);
    if (j === 944) x(`Bij de steen loopt vanavond iemand achteruit naar huis, stap voor stap, met het gezicht omhoog. Het is dinsdag. Zo blijft u het langst in zicht.`, { kant: 'Nu weten wij het weer.' });
    if (j === 231) m(`Bij ${v.naam(s.d)} staat een stok in een steen. Niemand weet nog van wie. ${this.heet(2)} ${A}, acht jaar oud, gaat er na school even zitten, "omdat hij anders zo alleen is".`);
    if (j === 377) { m(`Een storm breekt de stok. De volgende ochtend staat er een nieuwe. ${this.heet(3)} ${A} weet nergens van en heeft splinters in de hand.`); }
    if (j === 548) m(`De familie ${A} vertrekt naar een ander eiland. ${this.heet(4)} zegt iedereen gedag, en de steen het laatst.`);
    if (j === 694) { s.stok = false; m(`De stok is weg, wie weet hoe lang al. In het gat staat regenwater, met een rondje lucht erin. ${this.heet(5)} ${A} bukt zich en kijkt lang naar beneden, naar boven.`, { kant: 'Daar was u dus. In een steen.' }); }
    if (j === 840) { this.moa = `${this.heet(6)} ${A}`; v.geleerden[5] = this.moa; }
    if (j === 873) { s.stok = true; m(`${this.moa}, negentien, vindt op het strand een stok en in het gras een steen waar hij in past. "Toevallig," zegt ze. Ze gaat erop zitten en schuift, zonder te weten voor wie, een stukje op.`, { kant: 'De steen wist het nog.' }); }
    if (j === 937) m(`${this.moa} is oud nu. Elke avond zit ze op de steen. Vanavond kijkt ze op en vraagt: "Zit u daar alleen?" Er komt geen antwoord. Ze blijft tot het donker is, voor het geval van wel.`);
  }
}
