// Er zijn jaren zonder schrijver. Alleen wie erbij was, weet wat er toen gebeurde. En dat was u.
const GAT = [[234, 291, 3], [348, 430, 4], [485, 560, 5], [601, 702, 6], [753, 868, 7]];
const VERZIN = {
  3: [() => 'Goed jaar.', () => 'Iets met vis.', n => `${n} zegt van niet.`, () => 'Zie vorig jaar.', () => 'Wind. Neem ik aan.', () => 'Hier paste nog een regel. Deze.'],
  4: [n => `Hierover zijn geen feiten. ${n} bestond vermoedelijk.`, (n, p, L) => `Ik heb het ${L} gevraagd. Zij wist het ook niet, maar op een heel aardige manier.`, n => `Drie mensen uit ${n} spreken elkaar tegen. Ik heb het gemiddelde genomen.`, () => 'Aantal gebeurtenissen: onbekend. Aantal kramen: ook.', (n, p, L) => `Dit jaar was, naar ik meen, het jaar waarin de moeder van ${L} haar groene jas kocht.`, () => 'Er is een tekening. Het is een koe of een storm.'],
  5: [n => `In dit jaar behaalde ${n} een grote overwinning. Op wie is niet overgeleverd.`, (n, p) => `${p} was er niet bij, maar weet zeker dat het ordelijk verliep.`, () => 'De mensen waren toen langer, stiller en op tijd.', n => `Er zijn mensen in ${n} die dit anders vertellen. Zij zijn niet geraadpleegd.`, (n, p) => `Een voorouder van ${p} redde de haven. Bescheidenheid verbiedt hier meer over te zeggen. Hij deed het met één hand.`, () => 'De oogst was groot. De orde was groter.'],
  6: [() => 'Mijn kleindochter zegt: er was een feest. Goed, zeg ik, dan was er een feest.', () => 'Hier hoorde ik vroeger iets over. Het rook naar appels.', () => 'We hebben hier een beer bedacht. Het is een aardige beer.', n => `In ${n} zongen ze die winter een lied. Ik weet het nog. Schrijf maar op: tadada.`, () => 'Lees nog eens voor wat er staat? "Niets, opa." Laat dan een beetje ruimte.', () => 'Iemand kwam thuis. Dat gebeurt elk jaar wel, dus dit klopt.'],
  7: [() => 'Hier ontbreekt iets. Ik laat het liever open dan mooi.', () => 'Drie mensen vertelden mij drie verhalen. Dit is het vierde.', n => `In ${n} zeggen ze dat hier een schip verging. In de buurdorpen zeggen ze: welk schip?`, () => 'De vorige schrijvers hadden hier vast iets moois verzonnen. Ik mis ze.', n => `Iemand uit ${n} bracht een doos papieren. Het waren rekeningen. Van iemand die veel van peren hield.`, () => 'Ik was een kind. Ik weet alleen de kleur van de lucht nog.'],
};
export const sleutel = k => k.jaar + '|' + k.tekst.slice(0, 18);
const open = k => !k.hand && k.soort === 'dag' && k.g <= 2 && GAT.find(g => k.jaar >= g[0] && k.jaar <= g[1]);
export const verzonnen = open;
// Zo staat het in het schrift. `gezien` is wat u voorbij zag komen, `gewist` wat u hebt weggeveegd.
export function schrift(v, gezien, gewist) {
  const uit = [], n = {}; for (const k of v.kroniek) {
    const g = open(k); if (!g) { uit.push(k); continue; } const s = sleutel(k); if (gezien.has(s)) { uit.push({ ...k, gezien: 1 }); continue; } const d = v.dorpen[k.dorp], dn = d && !d.weg ? v.naam(d) : v.naam(v.leef[0]);
    if (v.jaar <= g[1]) { uit.push({ ...k, vaag: 1, g: 1, tekst: `Er gebeurde iets in ${dn}. Niemand schreef het op.` }); continue; }
    const i = n[g[2]] = (n[g[2]] ?? -1) + 1, V = VERZIN[g[2]]; if (i >= V.length) { const e = uit.findLast(e => e.bron === g[2]); if (e) (e.ook = e.ook || []).push(k.jaar); continue; }
    if (gewist.has(s)) { uit.push({ ...k, terug: 1, was: V[i](dn, v.hand.p[g[2] - 1], v.hand.lief) }); continue; }
    uit.push({ ...k, bron: g[2], sl: s, g: 1, hand: g[2], kant: null, tekst: V[i](dn, v.hand.p[g[2] - 1], v.hand.lief), kruik: i % 3 === 1 && v.jaar > g[1] + 190 ? k.tekst : null });
  } for (const e of uit) if (e.ook) e.tekst += ` Voor ${e.ook.length > 1 ? e.ook.slice(0, -1).join(', ') + ' en ' : ''}${e.ook.at(-1)} geldt hetzelfde.`; return uit;
}
