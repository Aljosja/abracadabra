// Een ander woord is een ander boek. Eerst luisteren we naar wat het betekent, anders naar hoe het klinkt.
import { kaal } from './taal.js';
const s = (f, o = {}) => ({ f, van: 0, tot: 1e4, eigen: 1, ...o }), eerst = p => p.split(' ')[0];
const LIJST = {
  stil: 'god jezus heer bijbel psalm kerk gebed bidden sterven kanker graf rouwen psst sst stilte rust slaap nacht dood einde sneeuw winter mist verlies rouw afscheid alleen heimwee herinnering wachten leegte schaduw maan avond opa verdriet zacht stil ziek graf vroeger as mis',
  warm: 'liefde moeder mama papa vader vriend vriendin vrienden thuis kus hart samen brood oma baby kind dank dankbaar hoop trouw huwelijk broer zus familie zon zomer omhelzing warmte schat lief wij genade geloof vrede troost gezin huis welkom',
  ruw: 'storm oorlog boos woede vuur angst ruzie haat strijd donder bliksem pijn bloed berg kracht moed wolf dorst honger haast geld macht steen nee vrijheid wraak brand ijzer staal',
  licht: 'feest dans lach spel zomaar abracadabra boterham koekje pannenkoek kaas taart circus vakantie clown grap ballon ijs fiets konijn aap hond poes kikker muziek ja hoera kerst sinterklaas verjaardag banaan pindakaas',
};
export function aardVan(woord) {
  const w = kaal(woord); for (const a in LIJST) if (LIJST[a].split(' ').some(x => x === w)) return a; for (const a in LIJST) if (LIJST[a].split(' ').some(x => x.length > 3 && w.includes(x))) return a;
  const n = r => (w.match(r) || []).length, t = { stil: n(/[lsz]/g) + n(/[iu]/g) * .7, warm: n(/[mnw]/g) + n(/[aeo]/g) * .45, ruw: n(/[rgkt]/g), licht: n(/[pbdjf]/g) * 1.2 + n(/([a-z])\1/g) * .5 }; return Object.keys(t).sort((a, b) => t[b] - t[a])[0];
}
const PAST = { ruw: /ruzi|brand|oorlog|storm|orkaan|gestaakt|rechtbank|muur|klacht|valt over|verbiedt/i, stil: /zwijg|stil|slaap|nacht|sterft|sneeuw|kaars|begrave|kist|mist|echo|droomt/i, warm: /trouw|kind|brood|bakker|oudste|brief|veerman|walvis|tuin|bank/i, licht: /mode|bal van|hoeden|lach|geit|raap|schaap|bloem|feest|wedstrijd|meeuw|vlinder/i };
const TEGEN = { stil: 'licht', licht: 'stil', warm: 'ruw', ruw: 'warm' };
export function boek(alles, woord, r) { // wat er niet bij past, valt weg; wat erbij hoort, komt vaker
  const a = aardVan(woord), uit = PAST[TEGEN[a]], past = PAST[a], l = r.schud(alles).filter(v => { const b = String(v.f); return v.id || v.na || past.test(b) || !uit.test(b); }), e = r.schud(EIGEN[a]), rij = []; l.forEach((v, i) => { rij.push(v); if (i % 3 === 1 && e.length) rij.push(e.pop()); }); return { aard: a, rij: [...rij, ...e] };
}
const EIGEN = {
  stil: [
    s(c => `${c.p} woont alleen in de laatste hut van ${c.d} en dekt elke avond voor twee.`, { van: 60 }),
    s(c => `Er valt sneeuw op ${c.berg}. Niemand in ${c.d} zegt iets tot het dooit.`),
    s(c => `In ${c.d} wordt een kind geboren dat niet huilt. Het kijkt rond. Pas na een dag durft iemand te vragen of het leeft. Het leeft.`),
    s(c => `De visser ${c.p} komt niet terug. Zijn stoel in ${c.d} blijft staan waar hij staat, ook bij de schoonmaak.`, { van: 90, g: 2, id: 'stoel', stil: 12 }),
    s(c => `In ${c.d} klimt een kind op de stoel van ${c.oud}, die al die jaren leeg stond. Iedereen houdt de adem in. Het kind eet zijn soep op. Vanaf die avond is het weer gewoon een stoel.`, { van: 130, na: 'stoel', zelfde: 1, wacht: 36, g: 2, stil: 10 }),
    s(c => `Op de markt van ${c.d} houdt iedereen tegelijk even op met praten. Zomaar. Daarna weegt de koopman verder.`, { van: 200 }),
    s(c => `${c.p} is doof geworden en legt nu elke ochtend een hand op de klok van ${c.d}, om te voelen hoe laat het is.`, { van: 320 }),
    s(c => `De laatste twee sprekers van een oud dialect uit ${c.d} hebben al jaren ruzie. Ze zwijgen erin.`, { van: 430 }),
    s(c => `Mist, elf dagen lang. In ${c.d} houden ze elkaar op straat bij de mouw.`, { van: 120 }),
    s(c => `Een nachttrein stopt in ${c.d}. Niemand stapt in of uit. De machinist blijft langer staan dan nodig is.`, { van: 730 }),
    s(c => `Iemand zet verse bloemen bij een graf in ${c.d} waarvan de naam is uitgesleten.`, { van: 500 })],
  warm: [
    s(c => `${c.p} loopt drie uur door de regen om in ${c.d} een pan soep te brengen. De pan komt vol terug.`, { van: 50 }),
    s(c => `In ${c.d} is een huis leeg. De buren stoken er af en toe de kachel, zodat het niet vergeet hoe dat moet.`, { van: 160 }),
    s(c => `${c.p} kan niet lezen en vraagt ${c.q} de brief nog eens voor te lezen. En nog eens. ${eerst(c.q)} heeft hem zelf geschreven.`, { van: 300 }),
    s(c => `Een weeskind in ${c.d} krijgt van elk huis een lepel. Het heeft nu tweeënveertig lepels en overal een plek aan tafel.`, { van: 80 }),
    s(c => `De vroedvrouw van ${c.d} sterft. Achter de kist loopt iedereen die zij als eerste zag.`, { van: 180 }),
    s(c => `${c.p} en ${c.q} zijn oud en slecht ter been. Ze doen de trap in ${c.d} om beurten: de een loopt, de ander telt.`, { van: 240 }),
    s(c => `Na de ruzie slaapt de broer van ${c.p} drie nachten in de schuur. De derde nacht ligt er een tweede deken.`, { van: 110, stil: 12 }),
    s(c => `Een vader in ${c.d} leert zijn dochter fietsen. Hij heeft allang losgelaten. Hij rent nog mee.`, { van: 700, stil: 14 }),
    s(c => `In het ziekenhuis van ${c.d} houdt een nachtzuster de hand vast van iemand die denkt dat ze ${c.p} is. Ze zegt niet dat het niet zo is.`, { van: 620 }),
    s(c => `De bakker van ${c.d} bakt elke dag één brood te veel. Het is elke avond weg.`, { van: 260 })],
  ruw: [
    s(c => `Een storm neemt in één nacht negen boten uit ${c.d}. De volgende dag wordt er niet gevist en niet gesproken.`, { van: 70, g: 2 }),
    s(c => `${c.p} slaat zijn broer om een stuk land. Het land wordt nooit bebouwd. Ze lopen er allebei omheen.`, { van: 100 }),
    s(c => `Hongerwinter in ${c.d}. Wie kan, eet minder dan hij zegt.`, { van: 150, g: 2 }),
    s(c => `De oorlog kost ${c.d} elf jongens. Hun namen worden in een deur gekrast, want steen is op.`, { van: 340, g: 2 }),
    s(c => `Een soldaat uit ${c.d} komt thuis en slaapt een jaar lang op de grond. ${c.p} gaat er na een week naast liggen.`, { van: 360 }),
    s(c => `De mijn onder ${c.berg} stort in. Na vier dagen klopt er iemand terug.`, { van: 450, g: 2 }),
    s(c => `${c.p} klimt ${c.berg} op zonder te zeggen waarom, en komt terug zonder te zeggen waarom niet.`, { van: 60 }),
    s(c => `Een rivier in ${c.d} verlegt in één nacht haar bed. Er staat nu een brug over droog gras. Men blijft hem gebruiken.`, { van: 280 }),
    s(c => `${c.p} vertelt in ${c.d} hardop wat iedereen wist en niemand zei. Daarna is er een jaar geen markt.`, { van: 400 }),
    s(c => `Twee vijanden uit ${c.d} zitten door de vloed een nacht op hetzelfde dak. Ze zeggen er later niets over. Ze groeten wel.`, { van: 220 })],
  licht: [
    s(c => `Heel ${c.d} hinkelt een dag lang. Het begon met één man met een steentje in zijn schoen.`, { van: 40 }),
    s(c => `In ${c.d} wordt een taart gebakken van twee meter hoog. De deur is één meter tachtig. Er wordt buiten gegeten.`, { van: 200 }),
    s(c => `${c.p} leert een kip achteruit tellen. Bij nul legt ze een ei.`, { van: 130 }),
    s(c => `Een kind uit ${c.d} vraagt de wind mee naar binnen. Het kost een middag om alles terug te vinden.`),
    s(c => `De fanfare van ${c.d} kent één lied en speelt het op verzoek sneller.`, { van: 380 }),
    s(c => `${c.p} rolt van ${c.berg} en staat onder op. "Nog eens," zegt een kind. ${eerst(c.p)} is 81 en gaat nog eens.`, { van: 90 }),
    s(c => `Er zit een geit op het dak van de school in ${c.d}. De les gaat die dag over geiten.`, { van: 310 }),
    s(c => `In ${c.d} verliest iemand zijn hoed. Het dorp zoekt drie dagen. Iedereen heeft plezier en niemand vindt een hoed.`, { van: 230 }),
    s(c => `De eerste draaimolen van ${c.d} heeft één paard. Kinderen zitten erachter, ervoor en eronder.`, { van: 640 }),
    s(c => `Een olifant? In ${c.d}? Nee. Maar ze hebben er wel een hele zomer op gehoopt.`, { van: 170 })],
};
