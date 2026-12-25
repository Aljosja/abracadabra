// De kroniek schrijft zichzelf niet. Zeven mensen hielden hem bij, na elkaar, en ze gingen dood zoals iedereen.
import { toeval } from './toeval.js';
const DIENST = [[122, 171], [183, 233], [292, 347], [431, 484], [561, 600], [703, 752], [869, 1001]];
export class Hand {
  constructor(v) { this.v = v; const r = toeval('hand:' + v.zaad), al = new Set(), p = () => { let n = ''; for (let i = 0; i < 30; i++) { n = v.taal.persoon(r).split(' ')[0]; if (!al.has(n)) break; } al.add(n); return n; }; this.p = DIENST.map(p); this.zoon = p(); this.lief = p(); this.regels = []; }
  get nu() { const i = DIENST.findIndex(d => this.v.jaar >= d[0] && this.v.jaar <= d[1]); return i < 0 ? 0 : i + 1; }
  // de derde schrijft kort, want papier is duur
  vorm(t) { if (this.nu !== 3) return t; const m = t.match(/^.*?[.!?]["”]?(?= [A-Z"“])/); return m ? m[0] : t; }
  meld(t, g = 2, x = {}) { this.v.meld('hand', t, g, null, x); return this.v.kroniek[this.v.kroniek.length - 1]; }
  stap(j) {
    const [a, b, c, d, e, f, h] = this.p, L = this.lief, v = this.v, op = {
      122: () => this.meld(`Tot nu toe onthield men alles. ${a} vindt dat riskant en koopt een schrift. De eerste regel luidt: het waait.`, 3),
      148: () => { this.boot = this.meld(`Rustige dag. Alle boten terug voor het donker.`, 2); },
      171: () => { this.meld(`Vandaag is de nieuwe steiger geopend. Iedereen die kan lopen is er, en het licht op het water is precies zoals toen mijn oudste nog kl`, 3); v.volgend = Math.max(v.volgend, 184); },
      183: () => this.meld(`Dit is een andere hand. Mijn moeder stierf op een dinsdag, met de pen vast. Ik ben ${b}. Ik maak haar zin niet af.`, 3),
      204: () => { this.meld(`Bij het jaar 148 schreef mijn moeder dat alle boten terug waren. Mijn broer ${this.zoon} was die dag op zee. Ik heb het verbeterd. Daarna heb ik lang naar haar handschrift gekeken. Het trilt nergens, alleen daar.`, 3); this.boot.herzien = `Rustige dag. Alle boten terug voor het donker, behalve die van ${this.zoon}.`; v.volgend = Math.max(v.volgend, j + 9); },
      233: () => this.meld(`Ik stop ermee. Laat iemand het doen die nog nooit iemand kwijt is geweest. Die kan dan over het weer schrijven.`),
      292: () => this.meld(`Papier is duur. ${c} schrijft kort.`),
      347: () => this.meld(`Potlood op.`),
      431: () => this.regels.push(this.meld(`Nieuwe schrijver: ${d}. Ik zal mij beperken tot de feiten. ${L} droeg vandaag een groene jas.`)),
      444: () => this.regels.push(this.meld(`Markt. Zestien kramen. ${L} kocht een peer en at hem daar meteen op.`)),
      458: () => this.regels.push(this.meld(`Volgens ${L} gaat het morgen regenen. Ik heb mijn was toch buiten gehangen. Dan moet ik er morgen heen, en ik kom langs haar huis.`)),
      472: () => { this.regels.push(this.meld(`${L} is getrouwd. Het was een mooi feest. Zevenentachtig gasten. Ik heb ze geteld.`, 3)); v.volgend = Math.max(v.volgend, j + 8); },
      484: () => this.regels.push(this.meld(`${L} kwam een boek terugbrengen dat ik nooit heb uitgeleend.`)),
      561: () => { this.meld(`${e} neemt de kroniek over en treft hem aan in schandelijke staat. Een kroniek is geen dagboek. Alle regels over ene ${L} zijn doorgestreept.`, 3); for (const k of this.regels) k.streep = 1; },
      598: () => this.meld(`${e} tekent aan dat het vandaag elf jaar geleden is dat iemand vroeg hoe het ging. Dit hoort hier niet. Het blijft staan.`),
      703: () => { this.meld(`Ik ben ${f} en ik zie niets meer, dus ik dicteer. Mijn kleindochter leest voor wat er al staat. Soms stopt ze even. "Hier is een streep door, opa." Lees die ook, zeg ik.`, 3); for (const k of this.regels) k.streep = 2; },
      724: () => this.meld(`Over de groene jas wil ik alles weten. Er staat verder niets. Mijn kleindochter en ik hebben de rest samen bedacht. Hier schrijven wij het niet op.`),
      752: () => { this.meld(`Opa zei als laatste: schrijf op dat het lekker ruikt buiten. Het ruikt lekker buiten.`, 3); v.volgend = Math.max(v.volgend, j + 10); },
      869: () => this.meld(`${h}, de zevende die dit doet. Ik heb eerst alles gelezen. Het is een raar gezelschap en ik mis ze.`, 3),
      906: () => this.meld(`Ik dacht dat wij dit voor later opschreven. Nu denk ik dat er al die tijd iemand meelas. Dan weet u dus ook van de boot, en van de groene jas. Dan zijn wij niet de enigen.`, 3),
      909: () => this.meld(`Tussen de zeven handen zitten gaten. Eén keer meer dan een eeuw. Wat daar staat, hebben wij later ingevuld, en niet altijd eerlijk. U was erbij. Klopt het?`, 3),
      957: () => this.meld(`Er zijn nog drie lege bladzijden in het schrift. Ik laat ze leeg. Ze zijn van u.`, 2),
    }[j]; if (op) op();
  }
}
