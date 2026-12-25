// Het antwoord moet te schrijven zijn met het alfabet van het eiland. Dat alfabet is jouw woord.
import { kaal } from './taal.js';
import { hash } from './toeval.js';
// Hoe hoger in de lijst, hoe liever ze het zeggen.
const G = [
`wie is daar|wie ben je|ben je er nog|we zien je|we horen je|we weten het|zeg nog iets|waar ben je|wat wil je|blijf nog even|we waren al bang|we dachten het al|wie leest dit|lees ons|we lezen je|en nu|en jij|waarom wij|waarom dit woord|zeg het nog eens|ben je alleen|wij ook|ik ook|hoe heet jij|we zijn er nog|er is nog tijd|dit is genoeg|kom maar|kom dan|kom eens langs|ga niet weg|het regent hier|het regende steeds|was jij de regen|we missen je|tot morgen|tot straks|we wachten|we wachten al eeuwen|dat duurde lang|is dat alles|en toen|en dan|wat nu|wat dan|waar is de rest|was dit een vraag|nee jij|na jou|jij eerst|dank je|dank voor alles|stil maar|slaap maar|rustig aan|niet bang zijn|wees niet bang|het is hier mooi|hier is het licht|laat het licht aan|laat een licht aan|we laten een lamp aan|wat een woord|leer ons meer|meer letters graag|we willen een k|mogen we een s|geef ons een e|er mist een letter|wie schreef ons|schrijf ons|schrijf verder|lees verder|ga door|ga verder|nog een|nog eens|nog een keer|doe dat nog eens|niet doen|wel doen|doe maar|doe iets|toe maar|we zongen al|zing mee|adem in|adem uit|we ademen|wij leven|leef|we leven nog|heb geduld|geduld`,
`ergens|overal|nergens|altijd|ooit|nooit|soms|misschien|bijna|eindelijk|samen|alleen|hier|daar|thuis|onderweg|dichtbij|ver weg|boven|beneden|binnen|buiten|morgen|gisteren|vandaag|vannacht|later|eerder|eerst|weer|opnieuw|terug|heen en weer|zonder ons|met ons|voor altijd|voor even|nog niet|nu niet|nu wel|toch wel|toch|en toch|ja en nee|nee en ja|ja|nee|wel|niet|niets|iets|iemand|niemand|iedereen|ander|anders|eender|wij|ons|jij|jou|ik|zij|hallo|hoi|dag|ahoi|he|o|och|ach|ah|ha|aha|oei|mee|met mee|neem mee|mama|mam|papa|pap|aap|ai|oom|oma|opa|ma|pa|ze|zo|zo zo|jee|joh|poe|moe|mei|mij|zij|bij|hij|onder|au|nat|druppel|tranen|neem ons mee`,
`droom|dromen|adem|geheim|wonder|licht|schaduw|stilte|warmte|warm|water|regen|wind|wolk|wolken|zon|maan|ster|sterren|nacht|dageraad|avond|ochtend|lente|zomer|herfst|winter|sneeuw|zee|zeeen|eiland|berg|rivier|oever|haven|boot|anker|bodem|aarde|akker|bos|boom|blad|wortel|zaad|bloem|roos|vogel|vis|walvis|raaf|uil|ree|hert|egel|slak|kat|hond|das|os|lam|schaap|vlinder|mier|bij|merel|huis|deur|raam|dak|trap|tafel|bed|brood|soep|kaas|zout|wijn|thee|honing|appel|peer|noot|ei|melk|taart|koek|vuur|as|rook|lamp|kaars|spiegel|sleutel|draad|naald|mantel|laars|schoen|hoed|ring|klok|tijd|eeuw|uur|dag|jaar|begin|einde|midden|rand|grens|weg|pad|brug|reis|kaart|naam|woord|letter|taal|verhaal|brief|boek|lied|stem|echo|vraag|antwoord|moeder|vader|kind|zus|broer|oma|opa|vriend|mens|hand|hart|oog|oor|mond|tong|huid|bloed|bot|been|voet|neus|haar|moed|rede|vrede|liefde|lief|leven|dood|geboorte|geluk|verdriet|heimwee|troost|spijt|genade|rust|haast|honger|dorst|slaap|angst|hoop|trouw|eer|roem|ere|rouw|vreugde|plezier|spel|dans|lach|traan|kus|zoen|belofte|leugen|waarheid|raadsel|toeval|noodlot|orde|chaos|niets doen|leegte|ruimte|diepte|hoogte|verte|wijd|diep|hoog|ver|dicht|open|zacht|hard|traag|snel|oud|nieuw|jong|klein|groot|rood|blauw|groen|geel|goud|zilver|wit|zwart|bont|kaal|vol|leeg|heel|half|raar|vreemd|gek|mooi|lelijk|goed|slecht|waar|echt|vrij|wakker|wijs|dwaas|blij|boos|moe|bang|stil|luid|lees|luister|kijk|wacht|blijf|vlieg|zwem|zeil|vaar|varen|graaf|bouw|bak|kook|eet|eten|drink|rook|zaai|oogst|deel|geef|neem|leen|draag|loop|ren|ren mee|dwaal|zoek|vind|raad|reken|meet|tel|teer|teder|edel|eerlijk|innig|nader|naderen|weten|denken|dolen|delen|leren|lezen|leer|leren we|eren|enen|nee nee|een|twee|drie|elf|acht|zeven|nul|alles|al|alom|elders|idee|ideaal|model|item|rits|riet|nest|stro|klei|zand|steen|rots|kiezel|erts|zilt|mist|dauw|ijs|vorst|storm|donder|bliksem|bui|plas|poel|meer|beek|bron|eb|vloed|kade|reddingsboot|roer|mast|zeil op|roeien|roei|land|landen|dal|delta|kaap|baai|aarzel|raad eens|raad maar|draai om|draai je om|keer om|keer terug|bel eens|bel terug|bel maar|adres|radar|drab|barak|bar|kabaal|karaf|kraab|baard|draak|kade|abc|cacao|barbaar|araab|arcade`
];
// Zelf rijgen ze ook. Kleine zinnen uit kleine woorden.
const rijg = (a, b, c = ['']) => a.split('|').flatMap(p => b.split('|').flatMap(q => c.map(r => [p, q, r].filter(Boolean).join(' '))));
const EIND = ['', 'nog', 'ook', 'hier', 'al', 'samen', 'weer', 'altijd', 'niet', 'mee'];
const RIJG = [
  ...rijg('we|wij', 'zien je|horen je|lezen je|kennen je|missen je|eren je', ['', 'nog', 'ook', 'al', 'hier', 'altijd', 'weer', 'niet']),
  ...rijg('we|wij', 'zien|horen|lezen|weten|leven|dromen|varen|hopen|zingen|zwemmen|slapen|roepen|eten|dansen|denken|delen|raden|dwalen|bouwen|lopen|komen|leren', EIND),
  ...rijg('kom|blijf|lees|luister|wacht|zing|schrijf|kijk|slaap|droom|leef|adem|eet|roep|raad|deel|leer|dwaal|zwem|dans|vraag', 'mee|maar|nog even|hier|verder|samen|eens|dan|bij ons|met ons|zacht|toch'),
  ...rijg('geen', 'angst|spijt|haast|einde|nacht|idee|ander|afscheid|heimwee|zorgen|nood|dood|antwoord|toeval|leed'),
  ...rijg('er is|hier is|daar is|dit is', 'licht|soep|brood|tijd|plek|iemand|niemand|meer|iets|niets|thuis|genoeg|goed|echt|vuur|eten|thee|rust|leven|land|adem|hoop|een deur|een stoel|een bed|nog een'),
  ...rijg('het is', 'stil|warm|licht|goed|nat|laat|hier|waar|echt|genoeg|een begin|niet erg|mooi|ver|diep|te ver|dichtbij|al laat|een eind|er nog'),
  ...rijg('jij bent|je bent|ben je', 'hier|er|ver|dichtbij|echt|groot|alleen|lief|bang|moe|thuis|een mens|een berg|de regen|de zee'),
];
// Wat je zegt en wat je dan terugkrijgt, als de letters het toelaten.
const PAAR = Object.fromEntries(Object.entries({ kanker: 'anker', alleen: 'allen', psst: 'ssst', oorlog: 'los', moeder: 'eerder|mee|roem', liefde: 'leef|deel', heimwee: 'mee', sorry: 'roos', waarom: 'waar|waarom wij', kerst: 'eerst|ster', kerstmis: 'er is meer|kom mee', winter: 'we weten niet|wie weet', zomer: 'zo meer|zee', regen: 'nee nee', water: 'we eten', vrede: 'verder|eer', vrijheid: 'verder|hier', stilte: 'lees|stil', leven: 'even|veel', genade: 'en dan|daag', god: 'goed', hallo: 'hallo|ha', thuis: 'huis', huis: 'thuis', vriend: 'in vrede|verder', boek: 'koek', tijd: 'dit', droom: 'door|rood', nacht: 'acht', licht: 'licht', verdriet: 'verder|teder', troost: 'trots|soort', dankjewel: 'en jij|na jou', fiets: 'iets', bier: 'er bij', vogel: 'gevoel', hond: 'nood', schaap: 'ach', abracadabra: 'daar|raad', mama: 'mam', papa: 'pap', oma: 'mama', opa: 'pap', wonder: 'en door|worden', eenzaam: 'mee|neem mee', samen: 'een naam|mensen', muziek: 'zie', brood: 'door|droom', soep: 'poes', slaap: 'aap', angst: 'gast', verlangen: 'vergeven|leven', herinnering: 'ergens in', vergeten: 'geven|even', familie: 'lief', vader: 'daar|verder', broer: 'er ook', vakantie: 'kan niet', werk: 'er', maandag: 'ga dan maar|dan maar', toekomst: 'kom ook|toe kom', verleden: 'verder leven', nee: 'een' }).map(([k, v]) => [k, v.split('|')]));
// Bij een paar woorden spoelt een letter aan die niemand bracht. Geen grap, geen verklaring. Aan het eind blijkt waarvoor.
export const AANGESPOELD = { god: ['e', 'goed'], dood: ['r', 'door'], sterven: ['w', 'we treuren'], rouw: ['t', 'trouw'], verlies: ['f', 'liefs'], einde: ['v', 'vinden'], angst: ['z', 'zang'], jezus: ['l', 'lees'], alleen: ['g', 'genegen'], verdriet: ['h', 'dichterbij'], schuld: ['t', 'lucht'], oorlog: ['e', 'geloof'] };
for (const w in AANGESPOELD) { const [l, a] = AANGESPOELD[w], s = new Set(kaal(w) + l); if ([...kaal(a)].some(c => !s.has(c))) delete AANGESPOELD[w]; }
// Hier houdt het spel op.
export const NOOD = /zelfmoord|zelfdoding|suicid|euthanas|wildood|doodwil(?!d)|nietmeerlev|nietmeerwil|wilnietmeer|eindaanmaken|maakereeneind|eindeaanma|vanhetlevenaf/;
// Op deze woorden bouwen we niets. Er is geen antwoord op dat leuk mag zijn.
export const GEWELD = /verkrach|(?<![mb])aanrand|misbrui|incest|pedofi/, THUIS = /mishand|huiselijkgew/, LIGGEN = /holocaust|shoah|auschwitz|sobibor|treblinka|birkenau|genocide|volkerenmoord|hitler|nazi$|nazis|kindermoord|(?<!s)martel(?!aar)|(?<![ks])nikker|neger(?!en|ing|e)|kutjo|kankerjo/;
// En bij deze zingen ze alleen terug wat er gezegd is.
const ZACHT = /miskraam|stilgebor|doodgebor|overled|begraf|cremat|kanker|weduw|dementie|hospice|uitvaart/;
const LIJST = [...G.flatMap((g, i) => g.split('|').map(t => ({ t: t.trim(), rang: i }))), ...RIJG.map(t => ({ t, rang: .6 })), ...Object.values(PAAR).flat().map(t => ({ t, rang: 1 }))];

// Wat jij deed, telt mee in wat ze zeggen.
const STEMMING = {
  regen: 'het regent hier|het regende steeds|was jij de regen|water|regen|rivier|dank je|dank voor alles|blijf nog even|druppel|nat|plas|bui',
  vloed: 'niet doen|wees niet bang|waarom wij|waarom dit woord|genade|dood|diep|diepte|eb|bodem|onder|rouw|traan|au|stil maar|tranen|nooit|leeg|leegte|weer|zee',
  stil: 'ben je er nog|wie is daar|waar ben je|alleen|ben je alleen|stil|stilte|we wachten|dat duurde lang|iemand|niemand|we missen je|hallo|ergens|kijk',
  fluister: 'zeg nog iets|meer letters graag|nog een|nog eens|leer ons meer|we horen je|taal|stem|luister|echo|lees verder|zing mee|lied',
  beef: 'niet bang zijn|wees niet bang|we waren al bang|rustig aan|stil maar|was dat alles|is dat alles|nog een|au|oei|wat nu|bodem|onder|samen|we zijn er nog|er is nog tijd|ons|toch',
  schapen: 'lam|schaap|wol|kudde|mee|kom mee|ach|gras|melk|hoed|samen|we komen|kom maar|weide|terug|alle',
  adem: 'adem|nog even|blijf nog even|voor even|zucht|lied|zing|zing mee|stem|lucht|wind|dat duurde lang|er is nog tijd|lang|luid|uur|eeuw|altijd|tijd|duur|en toen',
  steel: 'geef het terug|terug|dief|waar is de rest|weg|mis|leeg|neem mee|neem ons mee|wat wil je|nee jij',
};
// Wat je aanhield, houden zij ook aan.
export const rek = (t, l, s) => { const kl = 'aeiou'.includes(l) ? [...t].findIndex(c => kaal(c) === l) : -1, i = kl >= 0 ? kl : [...t].findIndex(c => 'aeiou'.includes(kaal(c))); return i < 0 ? t : t.slice(0, i) + t[i].repeat(1 + s) + t.slice(i + 1); };
const plat = t => t.replace(/(.)\1+/g, '$1');
export function antwoorden(woord, stemming = '', erf = '') {
  const k = kaal(woord), set = new Set(k + erf), gezien = new Set(), paar = PAAR[k] || [];
  return LIJST.filter(a => { const q = kaal(a.t); if (q === k || gezien.has(a.t) || [...q].some(l => !set.has(l))) return false; gezien.add(a.t); return true; })
    .map(a => { const q = kaal(a.t), n = new Set(q).size; return { ...a, s: (a.rang === 0 ? 5 : a.rang === .6 ? 4.4 - Math.abs(q.length - 9) * .25 : a.rang === 1 ? 2.8 : 0) + (paar.includes(a.t) ? 9 : 0) + (erf && [...q].some(l => erf.includes(l) && !k.includes(l)) ? 1.8 : 0) - (/^(nee|jee|poe|oei|niet|niets|nooit|he|ha|hoi|o|och|nee nee)$/.test(a.t) ? 5 : 0) + n * 1.1 + Math.min(8, q.length) * .35 - (k.includes(q) ? 3 : 0) + (hash(k + a.t) % 100) / 60 + stemming.split('+').reduce((s, m, i) => s + (STEMMING[m] && ('|' + STEMMING[m] + '|').includes('|' + a.t + '|') ? i ? 4 : 7 : 0), 0) }; })
    .sort((a, b) => b.s - a.s);
}
export function kiesAntwoord(woord, eerder = [], stemming = '', erf = '') {
  const zacht = ZACHT.test(kaal(woord));
  const A = AANGESPOELD[kaal(woord)]; if (A && erf.includes(A[0]) && !eerder.includes(A[1])) return { tekst: A[1], echo: false, kandidaten: [], strand: A[0] };
  const l = antwoorden(woord, stemming, erf).filter(a => !eerder.some(e => plat(e || '') === plat(a.t)));
  if (!zacht && l.length && kaal(l[0].t).length > 1) return { tekst: l[0].t, echo: false, kandidaten: l.slice(1, 5).map(a => a.t) };
  const k = kaal(woord), kl = [...k].reverse().find(c => 'aeiouy'.includes(c)) || k[k.length - 1];
  const i = k.lastIndexOf(kl); return { tekst: k.slice(0, i) + kl.repeat(4) + k.slice(i + 1), echo: true, zacht, kandidaten: [] };
}
