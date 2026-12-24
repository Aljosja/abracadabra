// Jij bent hun komeet: elk bezoek is een licht aan hun hemel. En jouw kalender waait er soms naar binnen.
import { hoofd } from './taal.js';

const dorp = (v, r) => r.kies(v.leef);
// i = { u: uren weggeweest, uur: hoe laat het bij jou is }
export function blik(v, i, r) {
  const K = v.komeet = v.komeet || { gezien: [], p: v.taal.persoon(r) }, j = v.jaar, d = dorp(v, r), n = v.naam(d), naam = hoofd(v.taal.stip(v.lexNu().boven)), t = K.gezien.length, vorig = K.gezien[t - 1], uur = i.uur < 6 ? 'Het staat laag en is flets.' : i.uur < 11 ? 'Het is fris en helder.' : i.uur < 18 ? 'Het flikkert, alsof het maar even kan.' : 'Het is een rustig, warm licht.';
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
  if (md >= 1224 && md <= 1226) return 'kerst'; if (md === 1231 || md === 101) return 'jaarwisseling'; if (md === 106) return 'driekoningen'; if (md === 1111) return 'lampion'; if (md === 504) return 'stil'; if (md === 229) return 'schrikkel';
  if (x === 0 || x === 1) return 'pasen'; if (x === -2) return 'goedevrijdag'; if (x === 49) return 'pinksteren'; if (md === 621) return 'langste'; if (md === 1221) return 'kortste'; return '';
}
const DAGEN = {
  kerst: n => `Het wordt stil in ${n}, en dan overal. Mensen zetten een lamp voor het raam en leggen een bord extra neer. Niemand heeft dit afgesproken. Een kind vraagt wie er komt. "Dat weten we pas als er geklopt wordt."`,
  jaarwisseling: n => `Precies om middernacht telt heel ${n} hardop terug van tien naar één. Bij nul gebeurt er niets. Men omhelst elkaar toch.`,
  driekoningen: n => `Drie reizigers vragen in ${n} de weg. Ze volgen een licht, zeggen ze. Ze krijgen soep en een kaart die niet klopt, en vertrekken via een andere route.`,

  lampion: n => `Kinderen uit ${n} lopen in het donker met lampjes van deur tot deur en zingen voor een appel. Er zijn te weinig appels en genoeg liedjes.`,

  stil: n => `In ${n} houdt men om acht uur op met praten. De boten liggen stil, zelfs de schapen. Twee minuten lang hoort men alleen de zee.`,

  schrikkel: n => `In ${n} is er vandaag een dag die niet in de almanak staat. Niemand is jarig, iedereen heeft vrij. Hij telt niet mee, dus alles mag.`,
  pasen: n => `Heel vroeg, nog voor het licht wordt, luiden de klokken van ${n}. Niemand staat aan het touw. Mensen lopen in hun nachthemd de heuvel op en weten niet waarom ze zo blij zijn.`,
  goedevrijdag: n => `In ${n} gaat men vandaag zachter lopen. De luiken blijven halfdicht. Iemand zet een stoel buiten en laat hem leeg.`,
  pinksteren: n => `Er waait een warme wind door ${n}. Heel even verstaan alle eilanden elkaars dialect, zelfs het gemopper.`,
  langste: n => `Het wil in ${n} maar niet donker worden. Men eet drie keer avondeten, voor de zekerheid.`,
  kortste: n => `De dag duurt in ${n} net lang genoeg om de lamp te vinden. Vanaf nu wordt het beter, zegt men, en men heeft gelijk.`,
};
export function dag(v, i, r) { const f = DAGEN[i.d]; if (!f) return; const d = dorp(v, r); v.feest = v.jaar; v.meld('feest', f(v.naam(d)), 3, d, { kant: 'Ergens boven ons was het dus ook feest.' }); if (['stil', 'goedevrijdag'].includes(i.d)) v.kroniek[v.kroniek.length - 1].kant = 'Ook daar was het stil, die dag.'; }

// Een toets op jouw toetsenbord is daar een natuurverschijnsel.
export function noodlot(v, i, r) {
  const n = v.bevingen = (v.bevingen || 0) + 1, p = v.taal.persoon(r);
  if (i.type === 'beef') {
    const k = i.k < 0 ? null : v.gewesten[i.k], d = v.leef.filter(d => i.k < 0 || d.letter === i.k)[0], g = k ? k.naam : 'Het hele land', al = k ? k.naam : 'overal';
    const t = i.k < 0 ? `Het hele land wordt heen en weer geschud, en ligt dan weer precies zoals het lag. ${p} telt na afloop de schapen. Het klopt.` : [`${g} beeft, kort en precies één keer. Alle borden vallen, behalve één. ${p} noteert: "Eén tik. Daarna niets."`, `Ook ${g} krijgt nu een schok. Men begint het patroon te zoeken. ${p} vermoedt een patroon van zesentwintig.`, `${g} schudt. De klok slaat vanzelf, de soep staat op de muur. In de andere eilanden heeft niemand iets gemerkt.`, `Een beving op ${g}. ${p} tekent alle bevingen op een rij en leest de rij per ongeluk hardop. Het klinkt bijna als iets.`][Math.min(3, n - 1)];
    v.meld('beving', t, 2, d || null, { kant: k ? 'Eén toets.' : `Het was dus een zak, of een hand.` });
  } else if (i.type === 'klank') v.meld('beving', r.kies([`Ver op zee klinkt een geluid dat op de eilanden niet bestaat. Een paar mensen proberen het na te doen en moeten ervan niezen.`, `Er rolt een golf aan zonder wind, met een klank erin die niemand kan opschrijven. ${p} laat er in het verslag een gaatje voor open.`, `De honden luisteren naar het westen. De mensen horen niets, maar hun eigen alfabet voelt die dag wat krap.`]), 2, null, { kant: `Het was een ${i.l}. Hadden wij die maar gehad.` });
  else v.meld('stil', `Op een gewone middag staat iedereen op alle eilanden tegelijk stil. Een halve hap, een halve zin, een halve stap. Het duurt vier tellen. Daarna wil niemand het erover hebben, maar men groet elkaar de rest van de week iets vriendelijker.`, 3, null, { kant: 'Toen zei u het dus nog een keer. Wij hebben het wel gehoord.' });
}

// Wie van een eerder land komt, heeft iets onthouden. Bijna goed.
export function sage(v, j, r) {
  const o = v.vorige; if (!o) return; const { w, a } = v._sage || (v._sage = { w: v.taal.leen(o.woord), a: v.taal.leen(o.antwoord) }), nu = x => v.taal.nu(x, 0, j, 0), d = v.leef[0] && v.naam(v.leef[0]), n = o.n || 1, p = () => v.taal.persoon(r);
  let op = {
    33: `De ouderen vertellen elke avond hoe het vroeger was: "Wij woonden op ${hoofd(nu(w))}, en iemand riep ons." De jongeren kijken naar buiten en zeggen dat het hier ook gewoon regent.`,
    139: `Bij het in slaap brengen zingt men in ${d}: "${nu(w)}, ${nu(w)}, ${nu(a)}." Niemand weet dat het een vraag was, en een antwoord.`,
    287: `Een kleine groep in ${d} houdt vol dat eilanden te lezen zijn, "net als de vorige keer". Ze heten de Lezers. Ze worden nergens voor uitgenodigd.`,
    ...(n > 1 ? { 409: `De Lezers tonen een lijst met ${n} oude landen, van moeder op kind doorgegeven. "Het is een gesprek," zeggen ze, "en wij zijn aan de beurt." Men biedt ze thee aan, en een dokter.` } : {}),
    ...(n > 2 && o.eerste ? { 463: `Uit het hoofd, want schrijven durven ze niet, zeggen de Lezers op wat er in het allereerste land gezegd zou zijn: “${v.taal.leen(o.eerste)}”. Vier Lezers, vier uitspraken. Er komt een vijfde bij.` } : {}),
    541: `${p()}, een Lezer, roept op de markt welke letter ${d} volgens de overlevering is. Het blijkt een week later een krab.`,
    667: `De laatste Lezer sterft en laat een kist na met een lege kaart. Op de achterkant staat: "Kijk van boven."`,
    905: `Men opent de kist van de Lezers. "Ze hadden gelijk," zegt ${p()}. "Al die tijd. En wij gaven ze thee." Er komt een standbeeld van een stel mensen die nergens voor zijn uitgenodigd.`,
  }; const S = n % 3 === 2 ? { // het tweede, vijfde land: een wetenschap
    287: `In ${d} opent een leerstoel Vergelijkende Eilandkunde. Uitgangspunt: "Vorige keer was het een ${[...(o.woord || 'o')][0]}, dus waarom nu niet?" Er zijn twee studenten. Eén is verdwaald.`,
    541: `De leerstoel meet alle kusten op met een touwtje en publiceert een getal. Het getal klopt. Niemand vraagt waarvan.`,
    667: `De leerstoel wordt opgeheven. De laatste hoogleraar draait het schoolbord om. Op de achterkant staat: "Kijk van boven."`,
    905: `Het schoolbord hangt nu in de hal. "We hadden het college gewoon moeten volgen," zegt ${p()}.`,
  } : n % 3 === 0 ? { // het derde, zesde: spijt
    287: `De ouderen van ${d} schamen zich voor iets wat de vorige keer niet gezegd is. Ze weten niet meer wat. Eén keer per jaar blijft iedereen een avond op, voor het geval het nog te binnen schiet.`,
    541: `${p()} schrijft een brief aan de vorige landen: "Wij hadden moeten vragen hoe het met u ging." De brief wordt in zee gelegd en komt drie keer terug.`,
    667: `Het jaarlijkse opblijven wordt een feestje, en het feestje een vrije dag. In de laatste kamer waar nog licht brandt, ligt een kaart op tafel, ondersteboven.`,
    905: `"Dát was het," zegt ${p()}, en gaat zitten. "We hadden terug moeten vragen hoe het met u is." Dus vragen ze het nu. Het blijft even stil, maar het is gevraagd.`,
  } : {}; op = S[j] || op[j]; if (op) v.meld('sage', op, j === 905 ? 3 : 2, v.leef[0], j === 287 ? { kant: 'Vergeef ons.' } : {});
}
