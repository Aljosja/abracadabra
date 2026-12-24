// Jij bent hun komeet: elk bezoek is een licht aan hun hemel. En jouw kalender waait er soms naar binnen.
import { hoofd } from './taal.js';

const dorp = (v, r) => r.kies(v.leef);
// i = { u: uren weggeweest, uur: hoe laat het bij jou is }
export function blik(v, i, r) {
  const K = v.komeet = v.komeet || { gezien: [], p: v.taal.persoon(r) }, j = v.jaar, d = dorp(v, r), n = v.naam(d), naam = hoofd(v.taal.stip(v.lexNu().boven)), t = K.gezien.length, vorig = K.gezien[t - 1], uur = i.uur < 6 ? 'Het licht is klein en moe, en zou eigenlijk moeten slapen.' : i.uur < 11 ? 'Het licht is fris en ruikt vaag naar koffie.' : i.uur < 18 ? 'Het licht kijkt haastig, tussen twee dingen door.' : 'Het licht heeft de tijd, dat zie je meteen.';
  K.gezien.push(j); K.naam = naam; let tekst, kant;
  if (!t) { tekst = `Boven de eilanden staat een licht dat er gisteren niet was. Het beweegt een beetje heen en weer, alsof het iets zoekt. ${uur} Men noemt het de ${naam}, en ${K.p} begint een schriftje.`; kant = 'Dag.'; }
  else {
    const gem = Math.max(3, Math.round((j - K.gezien[0]) / t)), mis = K.wacht ? j - K.wacht : 0; K.goed = K.wacht && Math.abs(mis) <= 5 ? (K.goed || 0) + 1 : K.goed || 0;
    tekst = !K.wacht ? `De ${naam} is terug! ${uur} ${K.p} rekent, streept door, rekent opnieuw en maakt bekend: ${gem} jaar tussen twee verschijningen. Volgende keer dus in het jaar ${j + gem}.`
      : Math.abs(mis) <= 5 ? `De ${naam} verschijnt, ${mis ? `${Math.abs(mis)} jaar naast de voorspelling` : 'precies op tijd'}. ${uur} ${K.p} wordt op de schouders genomen en stoot het hoofd aan een balk.`
      : mis < 0 ? `De ${naam} is er al, ${-mis} jaar te vroeg. ${uur} In ${n} rent men door elkaar om op te ruimen.`
      : mis > 120 ? `De ${naam} komt ${mis} jaar later dan berekend. ${uur} De ene helft van de sterrenkundigen riep al dat hij nooit had bestaan. De andere helft had iedere avond een kaars aangehouden. Ze zitten nu naast elkaar en zeggen weinig.`
      : `De ${naam} is terug, ${mis} jaar na de aangekondigde datum. ${uur} In ${n} was het bord met "Welkom" al twee keer overgeschilderd.`;
    kant = mis > 5 ? 'Laat is ook gekomen.' : 'Wij keken terug. Dat wist u toen nog niet.'; if (K.wacht) K.laatst = { wacht: K.wacht, kwam: j };
    if (t > 1 && t % 3 === 2) { K.p = v.taal.persoon(r); tekst += ` Het schriftje gaat over op ${K.p}.`; }
    const nieuw = Math.max(3, Math.round((j - K.gezien[0]) / t)); K.wacht = j + nieuw;
  }
  if (j > 875 && j < 903) tekst += ' Er hangt iets in de lucht. Men wil er alleen aan beginnen als er iemand kijkt.';
  v.meld('blik', tekst, 3, d, { kant });
}

// Eerste paasdag
const pasen = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, d = b >> 2, e = b % 4, f = (b + 8) / 25 | 0, g = (b - f + 1) / 3 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return new Date(y, (n / 31 | 0) - 1, n % 31 + 1); };
export function welkeDag(nu = new Date()) {
  const md = (nu.getMonth() + 1) * 100 + nu.getDate(), P = pasen(nu.getFullYear()), x = Math.round((new Date(nu.getFullYear(), nu.getMonth(), nu.getDate()) - P) / 864e5);
  if (md >= 1224 && md <= 1226) return 'kerst'; if (md === 1231 || md === 101) return 'jaarwisseling'; if (md === 106) return 'driekoningen'; if (md === 1205) return 'pakjes'; if (md === 1111) return 'lampion'; if (md === 427) return 'zolder'; if (md === 504) return 'stil'; if (md === 505) return 'vrij'; if (md === 401) return 'grap'; if (md === 229) return 'schrikkel';
  if (x === 0 || x === 1) return 'pasen'; if (x === -2) return 'goedevrijdag'; if (x === 49) return 'pinksteren'; if (md === 621) return 'langste'; if (md === 1221) return 'kortste'; return '';
}
const DAGEN = {
  kerst: n => `Het wordt stil in ${n}, en dan overal. Mensen zetten een lamp voor het raam en leggen een bord extra neer. Niemand heeft dit afgesproken. Een kind vraagt wie er komt. "Dat weten we pas als er geklopt wordt."`,
  jaarwisseling: n => `Precies om middernacht telt heel ${n} hardop terug van tien naar één. Bij nul gebeurt er niets. Men omhelst elkaar toch.`,
  driekoningen: n => `Drie reizigers vragen in ${n} de weg. Ze volgen een licht, zeggen ze. Ze krijgen soep en een kaart die niet klopt, en vertrekken via een andere route.`,
  pakjes: n => `In ${n} vindt iedereen iets in zijn schoen. Meestal een steentje. Maar wel een uitgezocht steentje.`,
  lampion: n => `Kinderen uit ${n} lopen in het donker met lampjes van deur tot deur en zingen voor een appel. Er zijn te weinig appels en genoeg liedjes.`,
  zolder: n => `Heel ${n} legt op één ochtend zijn zolder op een kleedje voor de deur. 's Avonds heeft iedereen de zolder van de buren.`,
  stil: n => `In ${n} houdt men om acht uur op met praten. De boten liggen stil, zelfs de schapen. Twee minuten lang hoort men alleen de zee.`,
  vrij: n => `${n} hangt alles buiten wat wapperen kan. Er wordt gedanst op een manier die op de eilanden nog niet bestond.`,
  grap: n => `De burgemeester van ${n} verklaart dat het land op een woord lijkt. Er wordt hard om gelachen. "Een woord! Van wie dan?"`,
  schrikkel: n => `In ${n} is er vandaag een dag die niet in de almanak staat. Niemand is jarig, iedereen heeft vrij. Hij telt niet mee, dus alles mag.`,
  pasen: n => `Heel vroeg, nog voor het licht wordt, luiden de klokken van ${n}. Niemand staat aan het touw. Mensen lopen in hun nachthemd de heuvel op en weten niet waarom ze zo blij zijn.`,
  goedevrijdag: n => `In ${n} gaat men vandaag zachter lopen. De luiken blijven halfdicht. Iemand zet een stoel buiten en laat hem leeg.`,
  pinksteren: n => `Er waait een warme wind door ${n}. Heel even verstaan alle eilanden elkaars dialect, zelfs het gemopper.`,
  langste: n => `Het wil in ${n} maar niet donker worden. Men eet drie keer avondeten, voor de zekerheid.`,
  kortste: n => `De dag duurt in ${n} net lang genoeg om de lamp te vinden. Vanaf nu wordt het beter, zegt men, en men heeft gelijk.`,
};
export function dag(v, i, r) { const f = DAGEN[i.d]; if (!f) return; const d = dorp(v, r); v.feest = v.jaar; v.meld('feest', f(v.naam(d)), 3, d, { kant: 'Ergens boven ons was het dus ook feest.' }); if (['stil', 'goedevrijdag'].includes(i.d)) v.kroniek[v.kroniek.length - 1].kant = 'Ook daar was het stil, die dag.'; }

// Wie van een eerder land komt, heeft iets onthouden. Bijna goed.
export function sage(v, j, r) {
  const o = v.vorige; if (!o) return; const w = o._w || (o._w = v.taal.leen(o.woord)), a = o._a || (o._a = v.taal.leen(o.antwoord)), nu = x => v.taal.nu(x, 0, j, 0), d = v.leef[0] && v.naam(v.leef[0]), n = o.n || 1, p = () => v.taal.persoon(r);
  const op = {
    33: `De ouderen vertellen elke avond hoe het vroeger was: "Wij woonden op ${hoofd(nu(w))}, en iemand riep ons." De jongeren kijken naar buiten en zeggen dat het hier ook gewoon regent.`,
    139: `Bij het in slaap brengen zingt men in ${d}: "${nu(w)}, ${nu(w)}, ${nu(a)}." Niemand weet dat het een vraag was, en een antwoord.`,
    287: `Een kleine groep in ${d} houdt vol dat eilanden te lezen zijn, "net als de vorige keer". Ze heten de Lezers. Ze worden nergens voor uitgenodigd.`,
    ...(n > 1 ? { 409: `De Lezers tonen een lijst met ${n} oude landen, van moeder op kind doorgegeven. "Het is een gesprek," zeggen ze, "en wij zijn aan de beurt." Men biedt ze thee aan, en een dokter.` } : {}),
    541: `${p()}, een Lezer, roept op de markt welke letter ${d} volgens de overlevering is. Het blijkt een week later een krab.`,
    667: `De laatste Lezer sterft en laat een kist na met een lege kaart. Op de achterkant staat: "Kijk van boven."`,
    905: `Men opent de kist van de Lezers. "Ze hadden gelijk," zegt ${p()}. "Al die tijd. En wij gaven ze thee." Er komt een standbeeld van een stel mensen die nergens voor zijn uitgenodigd.`,
  }[j]; if (op) v.meld('sage', op, j === 905 ? 3 : 2, v.leef[0], j === 287 ? { kant: 'Vergeef ons.' } : {});
}
