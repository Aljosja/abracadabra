// Hun bijgeloof is jouw handleiding, en dat weten ze niet.
export const LES = ['tik', 'fluister', 'zoom', 'adem', 'schapen', 'nacht', 'regen'];
export function gebaar(v, i, r) {
  const d = v.dorpen[i.d] && !v.dorpen[i.d].weg ? v.dorpen[i.d] : v.leef[0], n = v.naam(d), p = v.taal.persoon(r);
  const t = {
    tik: `Aan de rand van ${n} zwaait een kind met een lantaarn over het water. Al drie avonden. Er komt geen boot. Het kind zegt dat het geen boot verwacht.`,
    fluister: `Een kind in ${n} roept een woord in de put en wacht. De put zegt niets terug. "Andersom dan," zegt het kind, en legt het oor tegen de rand.`,
    zoom: i.muis ? `${p} uit ${n} draait aan een karrenwiel, kijkt omhoog en beweert dat de wereld daarvan dichterbij komt. Vooruit, en ook weer terug.` : `${p} uit ${n} zet duim en wijsvinger tegen elkaar en spreidt ze. "Zo komt alles dichterbij," zegt ${p.split(' ')[0]}. Het hele dorp probeert het. Bij hen werkt het niet.`,
    schapen: `Een oude herder uit ${n} weet het zeker: raak één schaap aan, houd vast en loop langzaam weg. De rest komt vanzelf achter je vinger aan. "Ik zeg vinger," zegt hij, "want zo voelt het."`,
    nacht: `Op een oude tekening van de hemel staat rechtsboven een klein maantje, met een rondje eromheen. ${p} drukt erop. Het is een tekening. "Bij een echte," zegt ${p.split(' ')[0]}, "was het nu nacht geworden."`,
    adem: `${p} uit ${n} vaart de open zee op, steekt een vinger in het water en houdt hem daar. "Zolang ik niet loslaat," zegt ${p.split(' ')[0]}, "gaat de wind niet liggen." De wind gaat liggen. "Hij moet van de andere kant komen."`,
    regen: `De regendans van ${n} is eenvoudig: één vinger op de grond, stil blijven, tot tien tellen. Er gebeurt niets. "Verkeerde vinger," zegt men.`,
  }[i.w]; if (t) v.meld('gebaar', t, 3, d, { kant: 'Dit was dus een gebruiksaanwijzing. Alleen niet voor ons.', wenk2: { tik: `Tik op ${n}.`, fluister: `Tik op ${n} en fluister iets.` }[i.w] });
}
// Je keek even weg. Elk dorp mist hetzelfde ogenblik.
export function knipper(v, r) {
  const n = v.knippers = (v.knippers || 0) + 1, L = v.leef, a = v.naam(L[0]), b = v.naam(L[L.length > 1 ? 1 : 0]), p = v.taal.persoon(r), later = v.jaar > 903;
  const t = later ? [`Vandaag was er weer even niets. Op de markt van ${a} kijkt iedereen omhoog. "Alleen een knippering," zegt ${p}. "Wij doen het ook, de hele dag door."`, `Even niets. Daarna gewoon weer alles. In ${a} zwaait iemand, voor de zekerheid.`][n % 2]
    : n === 1 ? `Vandaag was er even niets. Geen zwart, geen stilte: niets. In ${a} houdt men het op een wolk. In ${b} liep er net iemand een trap op, en die is nu één tree kwijt.`
    : n === 2 ? `Weer was er even niets. ${p} legt twee klokken naast elkaar. Ze missen allebei hetzelfde ogenblik. "Dan ligt het niet aan de klokken."`
    : n === 3 ? `Voor de derde keer is er een ogenblik zoek. In ${a} bewaart men sindsdien van alles twee, voor het geval dat.` : `Er was even niets. Kinderen in ${b} hebben er een spel van gemaakt: wie nog hetzelfde denkt als daarvoor, heeft gewonnen.`;
  v.meld('knipper', t, 2, null, later ? {} : { kant: 'U knipperde.' });
}
export function geluisterd(v, r) {
  const n = v.naam(r.kies(v.leef)), p = v.taal.persoon(r), k = v.luisterde = (v.luisterde || 0) + 1;
  v.meld('luister', v.jaar > 903 ? `Vannacht keek er niemand. Er werd wel geluisterd. "Dat is anders," zegt ${p} uit ${n}. "Zachter."` : k > 1 ? `Weer zo'n nacht. In ${n} blijven de ramen tegenwoordig open als het zo donker is.` : `Een nacht zo donker dat men in ${n} hardop zegt wat men overdag niet zegt. De volgende ochtend kijkt iedereen elkaar iets langer aan.`, 2, null, v.jaar > 903 ? {} : { kant: 'U had uw ogen dicht. U hebt het dus gehoord.' });
}
// Wat je een keer deed, wordt een gebruik.
export function rite(v, j) {
  const eerst = v.eerst = v.eerst || {}; for (const w in eerst) if (j === eerst[w].j + 14) {
    const d = v.dorpen[eerst[w].d]; if (!d || d.weg) continue; const n = v.naam(d);
    const t = { regen: `Midden in ${n} ligt sinds kort een steen met een kuiltje, zo groot als een vingertop. Kinderen leren het zo: vinger erin, stil zijn, wachten. Soms regent het dan.`, fluister: `Op de daken van ${n} staan oren van klei. Men zet ze 's avonds buiten en haalt ze 's morgens binnen, voor de vorst.`, schapen: `In ${n} lopen de schapen nu elk voorjaar een rondje dat niemand ze geleerd heeft. Het heet "de wandeling". Er loopt altijd iemand voorop met een gestrekte vinger.` }[w]; if (t) v.meld('rite', t, 2, d);
  }
}
export function onthoud(v, i, d) { const e = v.eerst = v.eerst || {}; if (!e[i.type] && d) e[i.type] = { j: v.jaar, d: d.id }; }
