// Zeg iets in hun eigen taal, en ze verstaan je. Er is geen goed of fout, er zijn alleen gevolgen.
import { DINGEN } from './taal.js';
export const plat = w => w.toLowerCase().replace(/ı/g, 'i').replace(/ȷ/g, 'j').replace(/[^\p{L} ]/gu, '').trim();
// Welke betekenissen kan dit hebben, in dit dorp, nu? Eerst zoals men het hier zegt, dan zoals overgrootmoeder, dan zoals ze het aan de overkant zeggen.
export function versta(v, zin, d) {
  const T = v.taal, u = []; for (const w of plat(zin).split(/\s+/).filter(Boolean).slice(0, 3)) {
    let hier = [], oud = [], over = []; for (const k in T.lex) { const V = T.verloop(T.lex[k], 0, v.jaar, d.letter).map(x => plat(x.v)); if (V[V.length - 1] === w) hier.push(k); else if (V.includes(w)) oud.push(k); else if (plat(T.nu(T.lex[k], 0, v.jaar, d.letter + 1)) === w) over.push(k); }
    if (hier.length) u.push({ w, k: hier, h: 'hier' }); else if (oud.length) u.push({ w, k: oud, h: 'oud' }); else if (over.length) u.push({ w, k: over, h: 'over' }); else return null;
  } return u.length ? u : null;
}
const DOE = { // [gewoon, met nee]
  regen: [(n, p) => `De was is al binnen als de eerste druppel valt.`, (n) => `De was gaat naar buiten en het blijft droog, ook waar het al regende.`],
  schaap: [(n, p) => `De kudde kijkt op, allemaal tegelijk, alsof ze geteld wordt.`, (n) => `De kudde pakt haar biezen en komt twaalf jaar niet terug.`],
  slaap: [(n) => `In ${n} gaan de lampen uit, straat voor straat, midden op de dag. Men slaapt acht jaar lang voortreffelijk.`, (n) => `Heel ${n} blijft op. Om vier uur 's nachts bakt iemand pannenkoeken, voor de hele straat.`],
  vuur: [(n) => `Er worden drie haarden aangestoken en één schuur, die laatste per ongeluk.`, (n) => `Iedereen gaat thuis even kijken. In het derde huis staat inderdaad nog iets op.`],
  moeder: [(n) => `Alle moeders van ${n} zeggen tegelijk "Ja?". Daarna zegt een tijdje niemand iets.`, (n, p) => `${p} schrijft die avond eindelijk die brief naar huis.`],
  ruzie: [(n) => `Men kijkt elkaar aan. Er was geen ruzie. Nu wel, over wie het gezegd heeft.`, (n) => `Twee buren die al negen jaar zwijgen, lenen elkaar een ladder.`],
  brood: [(n) => `De bakker staat eerder op dan ooit en weet niet waarom. Er is brood voor iedereen.`, (n) => `De bakker neemt een dag vrij. Hij huilt een beetje, van geluk.`],
  soep: [(n) => `Iemand zet de grote pan op. Tegen de avond zit heel ${n} aan één tafel.`, (n) => `De pan gaat van het vuur. Achteraf een wijs besluit: er zat een schoen in.`],
  boot: [(n) => `Er wordt een boot gebouwd zonder dat iemand ergens heen moet. Hij is nu eenmaal genoemd.`, (n) => `De veerman blijft die dag thuis. Het stormt inderdaad.`],
  ja: [(n, p) => `${p} vatte het op als antwoord op een vraag die nog niet gesteld was. Het huwelijk is in het voorjaar.`, (n) => `"Ja nee," herhaalt men. Het wordt de vaste uitdrukking van ${n} voor alles.`],
  nee: [(n) => `Iedereen stopt met wat hij deed. Er komt nooit uit wie het was die iets verkeerd deed.`, (n) => `Nee nee. De raad van ${n} trekt een besluit in dat nog niet genomen was.`],
  maan: [(n) => `Heel ${n} staat buiten omhoog te kijken. Er hangt niets bijzonders. Het is prachtig.`, (n) => `Men doet de luiken dicht. Het licht komt toch wel binnen.`],
  morgen: [(n) => `Heel ${n} stelt het uit. Het wordt de fijnste dag van het jaar.`, (n) => `"Dan vandaag," zegt men, en de brug komt eindelijk af.`],
  letter: [(n, p) => `Het wordt stil. "Waarom zegt iemand dát?" vraagt ${p}. Men kijkt naar de grond, en dan heel even beter naar de grond.`, (n) => `Opluchting. Niemand weet precies waarover.`],
  kaart: [(n, p) => `${p} haalt de kaart erbij, draait hem een kwartslag, en legt hem weer weg.`, (n) => `De landmeter van ${n} wordt bakker.`],
  boven: [(n, p) => `Iedereen kijkt omhoog. Alleen ${p} zwaait, je weet maar nooit.`, (n) => `Men kijkt dus naar beneden, en vindt een ring die al dertig jaar kwijt was.`],
  zee: [(n) => `De kinderen zijn het eerst in het water. De volwassenen volgen, met kleren en al.`, (n) => `Men blijft die zomer aan land en leert elkaar kennen.`],
  ver: [(n, p) => `${p} vertrekt nog diezelfde ochtend. Er komen jarenlang kaarten, steeds van iets verder.`, (n) => `Wie op het punt stond te gaan, zet de koffer weer neer.`],
};
export function aanspraak(v, d, zin, u, r) {
  const n = v.naam(d), p = v.taal.persoon(r), K = u.map(x => { const l = x.k.filter(k => DINGEN.includes(k)); return r.kies(l.length ? l : x.k); }), nee = K.includes('nee') && K.length > 1, k = K.find(x => x !== 'nee') || 'nee', dubbel = u.find(x => x.k.length > 1), oud = u.find(x => x.h === 'oud'), over = u.find(x => x.h === 'over');
  let t = `Op het plein van ${n} zegt iemand duidelijk “${plat(zin)}”. Iedereen verstaat het. Het plein is leeg. `; if (oud) t = `Op het plein van ${n} zegt iemand “${plat(zin)}”, zoals alleen heel oude mensen dat nog zeiden. "Oma?" vraagt ${p}. `; else if (over) t = `Op het plein van ${n} klinkt “${plat(zin)}”, met de tongval van de overkant. Men geeft de overkant de schuld. `;
  const f = DOE[k]; t += f ? f[nee || K.filter(x => x === 'nee').length > 1 ? 1 : 0](n, p) : nee ? `Niemand zegt nog “${k}”, voor de zekerheid.` : `Het betekent “${k}”. Men gaat op zoek, vindt er een, en zet hem op het plein. Hij staat er nog.`;
  if (dubbel) { const a = dubbel.k.find(x => x !== k && x !== 'nee') || dubbel.k.find(x => !K.includes(x)); if (a) t += ` De helft van ${n} had trouwens “${a}” verstaan.`; }
  if (k === 'slaap' && !nee) d.dut = v.jaar + 8; if (k === 'slaap' && nee) d.wakker = v.jaar + 8; if (k === 'schaap' && nee) d.kaal = v.jaar + 12; if (k === 'boven' || k === 'letter') d.denk = 'Er wordt hier soms iets gezegd. Wij zeggen dan iets terug, uit beleefdheid. Tot nu toe zonder gevolg.';
  v.aanspraak = (v.aanspraak || 0) + 1; v.meld('aanspraak', t, 3, d, { kant: v.aanspraak > 1 ? 'U sprak het steeds beter.' : 'U sprak onze taal. Met een accent, maar toch.' }); if (k === 'regen' && !nee) return 'regen';
}
