import { toeval } from './toeval.js';
import { schets, zetWoord } from './land.js';
import { Volk, EINDE, tel, erfenis } from './volk.js';
import { Beeld } from './wereld3d.js';
import { Bebouwing, vloot } from './bebouwing.js';
import { Klank } from './klank.js';
import { Mensen } from './mensen.js';
import { hunKaart, hunTeken, druppel } from './kaart.js';
import { vondsten, tekenStuk, uitleg, bordjes, sokkel, tekenSokkel } from './museum.js';
import { hoofd, kaal } from './taal.js';
import { TREK, aard } from './vorm.js';
import { welkeDag } from './komeet.js';
import { LES } from './gebaren.js';
import { Donker } from './donker.js';
import * as Depot from './depot.js';
import { Dobber, doop } from './dobber.js';
import { Klop } from './klop.js';
import { opHetStrand, resten } from './drijf.js';
import { Voordoen } from './voordoen.js';
import { schrift as geschreven, sleutel, verzonnen } from './bron.js';
import { zoek, verweer, gesleten } from './eerder.js';
import { strand, steen, maakSteen } from './schil.js';
import { NOOD, GEWELD, THUIS, LIGGEN } from './antwoord.js';
import * as Brief from './brief.js';
import { Kudde, leesSpoor, vind } from './geheimen.js';

const krul = t => typeof t === 'string' ? t.replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’') : t; // aanhalingstekens zoals het hoort
const $ = s => document.querySelector(s), body = document.body, SLEUTEL = 'abracadabra.v1';
const lees = () => { try { return JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch { return {}; } };
const kudde = new Kudde(); let bootNu = [];
// Wat er ook in de la ligt: alleen wat klopt mag eruit. De rest gaat apart, niet weg.
function keur(q) {
  const ob = x => x && typeof x === 'object' && !Array.isArray(x), tk = x => typeof x === 'string' && kaal(x).length > 0, rij = x => Array.isArray(x) ? x.filter(g => ob(g) && tk(g.woord) && (g.antwoord === undefined || typeof g.antwoord === 'string')) : []; let nu = ob(q.nu) && tk(q.nu.woord) && Number.isFinite(q.nu.jaar) && Array.isArray(q.nu.ingrepen) ? q.nu : null; if (nu) nu.ingrepen = nu.ingrepen.filter(i => ob(i) && i.type && Number.isFinite(i.jaar));
  const u = { ...q, gesprek: rij(q.gesprek), oud: Array.isArray(q.oud) ? q.oud.map(rij).filter(r => r.length) : [], gedaan: ob(q.gedaan) ? q.gedaan : {}, geluid: q.geluid !== false, nu }; if (q.gesprek !== undefined && !Array.isArray(q.gesprek) || q.nu && !nu) try { localStorage.setItem(SLEUTEL + '.stuk', JSON.stringify(q)); } catch { /* geen plek */ } return u;
}
let staat = keur((q => q && typeof q === 'object' && !Array.isArray(q) ? q : {})(lees())), leeg = false;
const bewaar = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify(staat)); leeg = false; } catch { leeg = true; } };
const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches, param = new URLSearchParams(location.search), TEST = param.has('test');

const canvas = $('#wereld'), nc = $('#namen'), ng = nc.getContext('2d'), klank = new Klank();
let beeld; try { beeld = new Beeld(canvas); } catch (e) { console.error(e); $('#vraag').textContent = 'Dit toestel kan geen land tekenen. Probeer een andere browser.'; body.dataset.fase = 'begin'; throw e; }
klank.opLetter = (i, d) => { const l = land && land.letters[i]; if (l && i !== volk?.verdronken) zang = { x: l.cx, y: l.cy, t: tijd, d: Math.max(2.4, d) }; };
let zang = null, volk = null, bouw = null, land = null, fase = 'laden', snel = false, rest = 0, tijd = 0, vorig = performance.now(), nachtDoel = 0, zonHand = null, vlucht = null, antw = null, open = null, laatsteBouw = 0, teller = 0;

// Het seizoen buiten jouw raam is ook hun seizoen: [sneeuw, herfst]
const mnd = param.has('maand') ? +param.get('maand') : TEST ? 6 : new Date().getMonth() + 1 + new Date().getDate() / 31 - .5, af = m => Math.min(Math.abs(mnd - m), 12 - Math.abs(mnd - m)); beeld.seiz = [Math.max(0, 1 - af(12.8) / 2.1), Math.max(0, 1 - af(10.4) / 1.6)];
let fijnheid = 1;
// ---------- maat ----------
function maat() {
  const vol = Math.min(devicePixelRatio || 1, 2), d = vol * fijnheid, w = innerWidth, h = fase === 'begin' && window.visualViewport ? Math.round(visualViewport.height) : innerHeight;
  canvas.style.height = nc.style.height = h + 'px'; for (const [c, s] of [[canvas, d], [nc, vol]]) { c.width = Math.round(w * s); c.height = Math.round(h * s); } nc._d = vol;
}
addEventListener('resize', maat); window.visualViewport && visualViewport.addEventListener('resize', maat);

// ---------- begin ----------
const invoer = $('#woord'), HINTS = [[1, ''], [2, 'Nog een letter.'], [3, '']];
function begin(woord = '') {
  klop.wis(); voor.stop(); $('#kaartje').hidden = true; const od = $('#doeopen'); if (od) od.remove(); // wat bij het vorige land hoorde, blijft daar
  vlucht = null; snel = false; zetFase('begin'); volk = bouw = land = null; antw = null; $('#slot').hidden = true; $('#balk').hidden = true; $('#boven').hidden = true; sluit(); regel(''); invoer.value = woord; $('#vraag').textContent = beurt() ? 'Zeg iets terug.' : 'Zeg één woord.'; $('#opnieuw').hidden = !beurt();
  noord = 0; beeld.zetVerre([]); beeld.cam = { x: 0, z: 0, zoom: 0, draai: 0, extra: 0 }; beeld.oud = 0; beeld.zetVonken([]); for (const k in beeld.dingen) beeld.dingen[k].aantal = 0; typ(); if (matchMedia('(hover:hover)').matches) invoer.focus();
}
let rijs = 1;
// Zij deden het duizend jaar met jouw letters. Nu jij met die van hen, plus één die je meesmokkelt.
// Wat jij liet verdrinken, mis jij ook. Tot er iemand bij gebleven is.
const kwijt = () => { const g = staat.gesprek.filter(g => g.antwoord).pop(); return g && g.kwijt && !g.bleef ? g.kwijt : ''; };
const beurt = () => { const a = staat.gesprek.map(g => g.antwoord || '').join(''), s = new Set(kaal(a)); s.delete(kwijt()); return s.size ? s : null; };
function zeef(w) { const b = beurt(), kw = kwijt(); if (!b) return kw ? [...w].filter(c => kaal(c) !== kw).join('') : w; let vreemd = null, u = ''; for (const c of w) { const k = kaal(c); if (k && k === kwijt()) continue; if ([...k].every(l => b.has(l) || l === vreemd)) u += c; else if (!vreemd && k.length === 1) { vreemd = k; u += c; } } return u; }
let typLetters = null, typKorps = 0;
function typ() {
  const ruw = schoon(invoer.value, true), w = zeef(ruw), b = beurt(), laatst = !w && staat.gesprek.filter(g => g.antwoord).pop();
  // zolang je niets zegt, ligt daar nog wat zij het laatst zeiden
  if (ruw !== w) { const rest = new Set(kaal(w)), mis = b && [...kaal(ruw)].find(c => !rest.has(c) && c !== kwijt()); if (mis) $('#hint').textContent = `De ${mis} hebben ze niet, en je smokkelt er al één mee.`; invoer.value = w; klank.plop && klank.plop(); navigator.vibrate && navigator.vibrate(8); if ($('#hint').dataset.w === w) return; } $('#hint').dataset.w = w; const s = schets(laatst ? laatst.antwoord : w); beeld.land(s); typLetters = w ? s.letters : laatst ? s.letters : null; typKorps = s.korps; beeld.cultuur(null); beeld.cam.x = s.W / 2; beeld.cam.z = s.H / 2; rijs = .25; $('#vraag').style.opacity = w ? 0 : 1; $('#spreek').disabled = kaal(w).length < 2; $('#nood').hidden = $('#ligt').hidden = true; $('#spreek').hidden = false; $('#hint').textContent = w ? kaal(w).length < 2 ? 'Eén letter is een zandbank. Typ door.' : b ? letterlijn(b, w) : '' : b ? letterlijn(b, w) : 'Tik op het water en typ.';
}
const letterlijn = (b, w) => { const v = [...kaal(w)].find(l => !b.has(l)), l = [...b].sort(); return `Je hebt alleen de letters die zij teruggaven: ${l.join(' ')}${v ? `, en de ${v} die je meesmokkelde.` : '. En je mag er één meesmokkelen.'}${kwijt() ? ` De ${kwijt()} is er niet meer.` : ''}`; };
$('#opnieuw').onclick = () => { (staat.oud = staat.oud || []).push(staat.gesprek); staat.oud = staat.oud.slice(-12); staat.gesprek = []; staat.nu = null; bewaar(); begin(); };
const schoon = (w, los) => { w = w.toLowerCase().replace(/[^\p{L}]/gu, '').slice(0, 14); return los ? w : w; };
invoer.addEventListener('input', typ);
$('#begin').addEventListener('submit', e => { e.preventDefault(); const w = schoon(invoer.value); if (kaal(w).length < 2) return; if (NOOD.test(kaal(w))) { $('#nood').hidden = false; beeld.land(schets('')); $('#spreek').hidden = true; return; } { const n = kaal(w), h = GEWELD.test(n) ? ['Als het over jou gaat: je hoeft het niet alleen te dragen. Het Centrum Seksueel Geweld is dag en nacht bereikbaar, gratis: ', '0800-0188'] : THUIS.test(n) ? ['Als het over jou gaat, of over iemand om wie je geeft: Veilig Thuis is dag en nacht bereikbaar, gratis: ', '0800-2000'] : null; if (h || LIGGEN.test(n)) { $('#ligt').replaceChildren('Op dit woord bouwen we geen land. Het is al zwaar genoeg. ', ...(h ? [h[0], el('a', { href: `tel:${h[1].replace('-', '')}` }, h[1]), '.'] : ['We laten het hier even stil liggen.'])); $('#ligt').hidden = false; $('#spreek').hidden = true; beeld.land(schets('')); typLetters = null; return; } } invoer.blur(); const b = bezet(w); if (b) schep(b.woord, b.nu); else schep(w); });
// Zeg je een woord waar nog iemand op je wacht, dan is het bezet. Je vaart er gewoon weer binnen.
function bezet(w) {
  for (const G of [staat.gesprek, ...(staat.oud || [])]) { const i = G.findIndex(g => !g.antwoord && g.nu && g.nu.jaar >= 0 && kaal(g.woord) === kaal(w)); if (i < 0) continue; const [g] = G.splice(i, 1); g.nu.ingrepen.push({ type: 'herhaal', jaar: g.nu.jaar + 1 }); staat.nu = g.nu; bewaar(); return g; } return null;
}

function zetFase(f) { fase = f; body.dataset.fase = f; $('#begin').inert = f !== 'begin'; maat(); }

const maakLand = w => new Promise((ok, fout) => { const z = zetWoord(w); const k = new Worker(new URL('./land.worker.js', import.meta.url), { type: 'module' }); k.onmessage = e => { ok({ ...z, ...e.data }); k.terminate(); }; k.onerror = fout; k.postMessage({ z: { ...z }, woord: w }); });

const erf = woord => { const G = staat.gesprek.filter(g => g.antwoord), g = G[G.length - 1]; return g ? { woord: g.woord, antwoord: g.antwoord, erfNu: erfenis(G, woord), n: G.length, eerste: G[0].antwoord, eersteWoord: G[0].woord, doek: g.bleef && g.kwijt || '', al: staat.gesprek.map(g => g.antwoord) } : null; };
// Het hele gesprek ligt in één zee: hoe noordelijker, hoe langer geleden.
let noord = 0;
function leg(l) {
  const V = [], af = volk && volk.jaar >= EINDE, G = staat.gesprek.slice(0, af ? -1 : undefined).slice(-5).reverse(); let z = -l.haal * 1.2;
  for (const g of G) for (const [t0, b, opzij] of [[g.antwoord, .62, .3], [g.woord, .72, -.24]]) { if (!t0) continue; const t = gesleten(g.woord, t0, g.op || Date.now()), s = schets(t), k = l.W * b / s.W; z -= s.H * k * .92; V.push({ ...s, s: k, x: (l.W - s.W * k) / 2 + opzij * l.W, z }); }
  noord = G.length ? z : 0; beeld.zetVerre(V);
}
async function schep(woord, oud = null) {
  volk = null; vlucht = null; klop.wis(); voor.stop(); straks = []; regelMin = getoond = 0; omhoog = null; waak = adem = null; canvas.style.transform = ''; lesJaar = 0; lamp = null; snel = false; zetFase('schepping'); antw = null; schrift = null; zinkT = null; $('#slot').hidden = true; if (staat.geluid) klank.start(); klank.zing(woord); geluidknop();
  const vorige = oud ? oud.vorige || null : erf(woord), l = await maakLand(woord).catch(async () => { const m = await import('./land.js'), z = zetWoord(woord); return { ...z, ...m.vorm(z, woord) }; }); const eerder = oud ? oud.eerder || null : zoek([...staat.gesprek, ...(staat.oud || [])], woord); verweer(l, eerder, woord); land = l; typLetters = l.letters; typKorps = l.korps; beeld.land(l); beeld.rijs = oud ? 1 : .15; rijs = beeld.rijs;
  beeld.cam = { x: l.W / 2, z: l.H / 2, zoom: 0, draai: 0, extra: 0 };
  staat.nu = oud || { woord, jaar: -1, ingrepen: [], sinds: Date.now(), vorige, eerder }; volk = new Volk(woord, l, staat.nu.ingrepen, vorige, eerder); bouw = new Bebouwing(volk); mensen = new Mensen(volk, bouw); toneel = null; klank.stilte = false; body.classList.remove('toneel'); teller = 0;
  laatLos(); let weg = 0; if (oud) { volk.tot(oud.jaar); const u = (Date.now() - (oud.laatst || Date.now())) / 36e5; if (oud.jaar < 880 && u > .08) { weg = Math.min(880 - oud.jaar, Math.round(u * 12)); const n = volk.kroniek.length; volk.tot(oud.jaar + weg); oud.ingrepen.push({ type: 'blik', jaar: volk.jaar + 1, u: +u.toFixed(1), uur: new Date().getHours() }); volk.stap(); if (weg > 3) weg = { jaren: weg, nieuw: volk.kroniek.slice(n) }; } }
  else { volk.tot(0); }
  leg(l); if (volk.zonk || volk.vormen.anders) beeld.land(l);
  teller = volk.kroniek.length; bouw.werkBij(beeld); laatsteBouw = volk.jaar; bewaarNu(); $('#balk').hidden = $('#boven').hidden = false; if (document.activeElement === body || !document.activeElement) { const q = $('#tijd'); q.classList.add('stilfocus'); q.focus({ preventScroll: true }); const af = () => q.classList.remove('stilfocus'); q.addEventListener('blur', af, { once: true }); q.addEventListener('keydown', af, { once: true }); } jaartal(); zonneschijn(); zetFase('leven');
  if (volk.jaar >= EINDE) { eindig(true); return; }
  if (!oud) { const d = volk.dorpen[0]; toonRegel(volk.kroniek[0]); const a = d && !rustig && mensen.begin(tijd - .8); if (d && !rustig) { const nm = volk.naam(d), om = {}; naamdoop = { t: tijd, d, naam: nm, bron: [...nm].map(c => { const k = kaal(c), M = l.letters.filter(q => kaal(q.l).includes(k)); if (!M.length) return null; const m = M[(om[k] = (om[k] ?? -1) + 1) % M.length]; return [m.cx, m.cy]; }) }; } if (d) vlieg({ x: a ? (a.wal[0] * 3 + d.x) / 4 : d.x, z: a ? (a.wal[1] * 3 + d.y) / 4 : d.y, zoom: a ? .93 : .62, draai: a ? Math.PI / 2 - a.hoek + 2.2 : .5 }, rustig ? .1 : 5, 2.9); laatsteBouw = -6; }
  else if (weg.jaren) terugkomst(weg); else if (weg) nieuws(teller--);
  if (oud && volk.jaar < 958 && volk.gelezen && !oud.lezing) { sluit(); lezing({ ...volk.kroniek.find(k => k.soort === 'lezing'), voor: 1 }); toonRegel({ jaar: volk.jaar, tekst: 'Wij waren net begonnen met lezen. Toen ging het licht uit. We hebben met de laatste letter op u gewacht.', g: 3 }); }
  if (oud && volk.jaar > 47 && volk.jaar < 940 && !oud.geenfles) flesNog = true;
}
let mensen = null, toneel = null, omhoog = null;
// 903. Eerst staat alles stil. Dan kijken ze op. Dan pas lezen ze.
function lezing(k) { klop.wis(); waak = adem = null;
  if (bui) { bui = null; klank.bui(0); } clearTimeout(druk); vingers.clear(); knijp = null; kudde.klaar(); $('#kaartje').hidden = true; laatLos(); sluit(); regel(''); regelTijd = 0; const d = volk.leef.slice().sort((a, b) => b.inw - a.inw)[0]; toneel = { k, t: tijd, s: 0 }; body.classList.add('toneel'); klank.stilte = true; klank.zet({}); vlieg({ x: d.x, z: d.y, zoom: .9 }, 3.4);
}
function speel() {
  const t = tijd - toneel.t, s = toneel.s; if (s === 0 && t > 4) { toneel.s = 1; mensen.op = tijd; klank.los(volk.taal.V[0] ? volk.taal.V[0] + 'h' : 'mm', 2.2, 150, 1.2); }
  if (s === 1 && t > 7.6) { toneel.s = 2; vlieg({ x: land.W / 2, z: land.H / 2, zoom: 0, draai: 0 }, rustig ? .1 : 6.5); }
  if (s === 2 && t > 16) { toneel.s = 3; staat.nu.lezing = 1; bewaarNu(); klank.stilte = false; toonRegel(toneel.k); regelTijd = 14; klank.lezing(volk.rest, volk.lang); }
  if (s === 3 && t > 29) { mensen.op = 0; toneel = null; body.classList.remove('toneel'); }
}
// Iemand stuurde jou een land. Je mag één letter geven.
let brief = null;
async function toonBrief(b) {
  brief = b; zetFase('schepping'); $('#balk').hidden = true; $('#boven').hidden = false; $('#slot').hidden = true; sluit(); regel(''); $('#kaartje').hidden = true; geluidknop();
  const l = await maakLand(b.woord); land = l; beeld.land(l); rijs = .15; volk = new Volk(b.woord, l, []); volk.tot(EINDE); if (volk.vormen.anders) beeld.land(l); bouw = new Bebouwing(volk); mensen = new Mensen(volk, bouw); toneel = null; schrift = null; beeld.zetVerre([]); bouw.werkBij(beeld); teller = volk.kroniek.length;
  zetFase('brief'); zonneschijn(); if (b.naam) briefStap(); else briefWie();
}
function briefBoten(t) {
  const oud = antw && antw.boten; antw = { ...vloot(land, volk, t, zetWoord, t.length < 4 ? .55 : .9), t0: tijd }; if (oud) antw.boten.forEach((q, i) => { const o = oud[i % oud.length]; q.x = o.X; q.y = o.Y; q.t *= .4; q.k *= .3; });
  const onder = antw.y0 + antw.hoog + land.haal * .4; vlieg({ x: land.W / 2, z: onder / 2, zoom: 0, draai: 0, extra: onder - land.H }, 2); klank.woord = brief.woord; clearTimeout(briefBoten.k); briefBoten.k = setTimeout(() => klank.antwoord(t.replace(/·/g, '')), 6500);
}
const slot = (t, ...k) => { $('#slottekst').textContent = krul(t); $('#slot .rij').hidden = true; $('#briefrij').replaceChildren(...k); $('#slot').hidden = false; };
const knop = (t, f, c = 'vol') => el('button', { type: 'button', class: c, onclick: f }, t);
function briefWie() {
  briefBoten(brief.antwoord || brief.woord); const i = el('input', { type: 'text', maxlength: 24, placeholder: 'jouw naam', 'aria-label': 'Jouw naam', autocomplete: 'off' });
  slot(`Er wonen mensen op het woord “${brief.woord}”. Andere letters hebben ze niet. Ze willen weten wie er kijkt.`, el('form', { class: 'wie', onsubmit: e => { e.preventDefault(); if (kaal(i.value).length < 1) return; brief.naam = i.value.trim(); i.blur(); if (staat.geluid) klank.start(); briefStap(); } }, i, el('button', { type: 'submit' }, 'Dit ben ik')));
}
function briefStap(net) {
  const b = brief, mist = Brief.mist(b), r = Brief.roep(b), heb = [...Brief.letters(b)].filter(l => kaal(b.naam).includes(l)); briefBoten(r);
  if (!mist.length) { setTimeout(() => klank.los(b.naam, 3, 130, 1), 5200); slot(`${b.naam}. Ze kunnen het. ${b.erbij ? `Dat ze ${Brief.opsom(b.erbij)} hebben, komt door jullie.` : `Alles wat ze nodig hadden, zat al in “${b.woord}”.`} Ze roepen je tot de lantaarns op zijn.`, knop('Zeg zelf één woord', briefUit), knop('Stuur terug', () => deel(b, `Ze kunnen ${b.naam} zeggen.`), '')); return; }
  if (net) { slot(`De ${net} spoelt aan. ${Brief.nieuw({ ...b, erbij: b.erbij.replace(net, '') }, net) ? `Meteen lukt er ook iets anders: “${Brief.nieuw({ ...b, erbij: b.erbij.replace(net, '') }, net)}”. ` : ''}${mist.length > 1 ? `Nog ${tel(mist.length)} letters` : `Nog één letter`} en ze kunnen je roepen. De volgende moet van een ander komen.`, knop('Stuur het door', () => deel(b, `Ik heb ze de ${net} gegeven. Nu jij. Ze proberen ${b.naam} te roepen.`)), knop('Zeg zelf één woord', briefUit, '')); return; }
  slot(`${b.naam}, ${b.antwoord && !b.erbij ? `ze wonen op het woord “${b.woord}” en ` : 'ze '}willen je roepen. ${heb.length ? `Ze hebben alleen de ${Brief.opsom(heb)}.` : 'Ze hebben er geen enkele letter voor.'} Je mag er één geven.`, el('div', { class: 'geef' }, ...mist.map(l => el('button', { type: 'button', 'aria-label': `Geef de ${l}`, onclick: () => { if (staat.geluid && !klank.loopt) klank.start(); b.erbij += l; klank.los(l, 3, 160, 1.2); navigator.vibrate && navigator.vibrate(30); history.replaceState(null, '', Brief.link(b)); briefStap(l); } }, l))));
}
function briefUit() { history.replaceState(null, '', location.pathname); location.reload(); }
addEventListener('hashchange', () => { const b = Brief.lees(location.hash); if (b) location.reload(); });
let flesNog = false, dagNog = 0, leegGezegd = false, briefje = '';
// Een berichtje dat je hierheen deelde, of plakte. Het origineel blijft bij jou; zij krijgen wat de zee overlaat.
function drijfgoed(t) { t = (t || '').trim(); if (!t || !volk || fase !== 'leven' || volk.jaar < 3 || volk.jaar > 888 || toneel || volk.drijf) return false; const n = kaal(t); if ([NOOD, GEWELD, THUIS, LIGGEN].some(x => x.test(n))) return true; const r = resten(t, volk.taal.letters); if (!r.length) return true; sluit(); laatLos(); ingreep({ type: 'drijf', r, x: 0, y: 0 }); return true; }
addEventListener('paste', e => { if (e.target.closest && e.target.closest('input,textarea')) return; const t = e.clipboardData && e.clipboardData.getData('text'); if (t) drijfgoed(t); });
// Wat je nog nooit deed, wordt daar als bijgeloof besproken.
const deed = w => { const g = staat.gedaan = staat.gedaan || {}; if (!g[w]) { g[w] = 1; bewaar(); } if (w === 'tik' || w === 'fluister') lamp = null; };
let lesJaar = 0, lamp = null;
function les() {
  if (volk.jaar < 34 || volk.jaar > 880 || volk.jaar < lesJaar || TEST && !param.has('les')) return false; const g = staat.gedaan || {}, w = LES.find(w => !g[w] && !staat.nu.ingrepen.some(i => i.type === 'gebaar' && i.w === w)); if (!w) return false; lesJaar = volk.jaar + 46;
  const c = beeld.cam, d = volk.leef.slice().sort((a, b) => Math.hypot(a.x - c.x, a.y - c.z) - Math.hypot(b.x - c.x, b.y - c.z))[0]; ingreep({ type: 'gebaar', w, d: d.id, ...(matchMedia('(hover:hover)').matches ? { muis: 1 } : {}) });
  if (w === 'tik' || w === 'fluister') { lamp = d; vlieg({ x: d.x, z: d.y, zoom: klem(c.zoom, .6, .8) }, 3); } return true;
}
function kalender() { // één keer per dag, als er iets te vieren valt
  if (tijd < dagNog || volk.jaar < 26 || volk.jaar > 940 || snel || open || vlucht || donker.aan) return; dagNog = tijd + 14; if (briefje && drijfgoed(briefje)) { briefje = ''; return; } if (leeg && !leegGezegd) { leegGezegd = true; toonRegel({ jaar: volk.jaar, tekst: 'Alles wat men hier neerlegt, is de volgende ochtend weg. (Je toestel bewaart niets. Sluit je dit venster, dan is dit land verdwenen.)', g: 4 }); return; } if (flesNog) { flesNog = false; vraagFles(); return; } if (les()) return;
  { const I = staat.nu.ingrepen, heb = t => I.some(i => i.type === t); if (volk.jaar > 636 && volk.jaar < 840 && tel60.n > 90 && !heb('korrel')) { ingreep({ type: 'korrel', n: klem(Math.round(1000 / (tel60.som / tel60.n)), 5, 240) }); return; } if (windstil() && volk.jaar > 60 && !heb('windstil')) { ingreep({ type: 'windstil' }); return; } }
  const d = param.get('dag') ?? (TEST ? '' : welkeDag()); if (d && !staat.nu.ingrepen.some(i => i.type === 'dag' && i.d === d)) ingreep({ type: 'dag', d });
}
function bewaarNu() { if (!brief && staat.nu && volk) { staat.nu.jaar = volk.jaar; staat.nu.laatst = Date.now(); bewaar(); } }
addEventListener('visibilitychange', () => { if (document.hidden) { bewaarNu(); if (klank.ac) klank.ac.suspend(); } else { if (klank.ac && klank.aan) klank.ac.resume(); vorig = performance.now(); if (staat.nu && volk && fase === 'leven' && Date.now() - staat.nu.laatst > 3e5) schep(staat.nu.woord, staat.nu); } });
addEventListener('pagehide', bewaarNu);
// Je scherm ging uit, of je keek even in een andere app. Voor hen was er heel kort niets.
let weg = 0; addEventListener('visibilitychange', () => { if (document.hidden) { weg = Date.now(); return; } const s = Date.now() - weg; if (weg && s > 2500 && s < 3e5) knipper(); });
function knipper() {
  if (fase !== 'leven' || !volk || toneel || antw || volk.jaar < 30 || volk.jaar > 965) return; if (!rustig) { const l = $('#leden'); l.classList.remove('op'); void l.offsetWidth; l.classList.add('op'); }
  const K = staat.nu.ingrepen.filter(i => i.type === 'knipper'); if (K.length < 5 && !(K.length && volk.jaar - K[K.length - 1].jaar < 60)) ingreep({ type: 'knipper' });
}

// ---------- tijd ----------
const vlieg = (doel, duur = 3, wacht = 0) => { if (rustig) { duur = .01; wacht = 0; } vlucht = { van: { ...beeld.cam }, doel: { ...beeld.cam, ...doel }, t: -wacht, duur }; };
function jaartal() { $('#jaar').textContent = 'jaar ' + Math.max(0, volk.jaar); $('#tijd').style.setProperty('--deel', Math.max(0, volk.jaar) / EINDE); for (const [n, j] of [['museum', 48], ['taal', 100], ['kaart', 60], ['gesprek', staat.gesprek.length ? 0 : 130]]) document.querySelector(`[data-blad=${n}]`).hidden = volk.jaar < j; }
let voetDoel = 0;
document.querySelectorAll('.knoppen button').forEach(maakSteen); new ResizeObserver(() => { body.style.setProperty('--balk', $('#balk').offsetHeight + 'px'); }).observe($('#balk'));
function schil() { if ($('#balk').hidden || !volk) return; const n = beeld.nacht > .5; body.classList.toggle('nacht', n); body.classList.toggle('open', !!open && !breed()); strand($('#strand'), Math.max(0, volk.jaar) / EINDE, n, tijd); document.querySelectorAll('.knoppen button:not([hidden])').forEach(b => steen(b.firstChild, volk, b.dataset.blad, open === b.dataset.blad, n)); }
let regelTijd = 0, regelG = 0;
function regel(t) { const r = $('#regel'); if (!t) { r.classList.remove('aan'); regelTijd = 0; regelG = 0; return; } }
function toonRegel(k) { getoond = k.jaar; regelMin = snel ? 0 : Math.max(4.5, Math.min(10, 2.2 + k.tekst.length * .042)); if (open === 'kroniek' && breed()) return; const r = $('#regel'); r.innerHTML = ''; const b = document.createElement('b'); b.textContent = k.jaar; r.append(b, krul(k.tekst)); r.classList.toggle('groot', k.g >= 4); r.classList.add('aan'); regelTijd = 4.5 + k.tekst.length * .05 + (k.g > 2 ? 2.5 : 0); regelG = k.g; }
const voor = new Voordoen({ beeld });
function doeVoor(k) { const d = volk.dorpen[k.dorp], w = k.w; if (w === 'nacht') { $('#zon').hidden = false; voor.toon(w, $('#zon'), tijd); return; } if (w === 'vlek') { voor.toon(w, document.querySelector('[data-blad=kaart]'), tijd); return; } if (!d) return; let p = [d.x, d.y];
  if (w === 'adem') { const L = land.letters[d.letter]; p = [L.cx, land.H + land.haal * .4]; } if (w === 'schapen') { const s = bouw.schapen; let b = 1e9; for (let i = 0; s && i < s.length; i += 8) { const q = Math.hypot(s[i] - d.x, s[i + 1] - d.y); if (q < b) { b = q; p = [s[i], s[i + 1]]; } } }
  if (w === 'klop') { const h = bouw.plekken(d)[0]; if (h) { p = [h[0], h[1]]; klop.aan(h, tijd + 1.6, 6); for (const t of [1700, 2050]) setTimeout(() => volk && !snel && klank.klop(.8), t); } } if (!vlucht && !kadert()) vlieg({ x: p[0], z: p[1], zoom: klem(beeld.cam.zoom, .6, .8) }, 3); voor.toon(w, p, tijd); }
let regelMin = 0, straks = [], getoond = 0;
function toonStraks() { if (regelMin > 0 || !straks.length || toneel || antw || snel) { if (snel) straks = []; return; } straks = straks.filter(q => q.jaar >= getoond); if (!straks.length) return; const k = straks.sort((a, b) => b.g - a.g || a.jaar - b.jaar).shift(); straks = straks.filter(q => q.g >= 2 && volk.jaar - q.jaar < 12).slice(0, 2); toonRegel(k); klank.tik(k.g); if (verzonnen(k)) getuige(sleutel(k)); }
function wenk(t) { $('#regel').append(' ', Object.assign(document.createElement('i'), { textContent: t })); regelTijd += 4; }
// De fles: voor wie was dit woord? Blijft op dit toestel.
// De fles dobbert langs. De tijd wacht er niet op; wie wil, pakt hem.
function vraagFles() { if (staat.nu.ingrepen.some(i => i.type === 'fles') || TEST && !param.has('fles')) return; const f = () => { $('#regel').append(el('button', { type: 'button', class: 'pak', onclick: pakFles }, 'Stop er een naam in')); regelTijd = Math.max(regelTijd, 12); regelMin = Math.max(regelMin, 10); }; toonRegel({ jaar: volk.jaar, tekst: 'Er drijft een lege fles langs. Voor wie was dit woord eigenlijk?', g: 3 }); f(); }
function pakFles() { laatLos(); sluit(); const k = $('#kaartje'); k.hidden = false; regel(''); $('#wie').value = ''; if (matchMedia('(hover:hover)').matches) $('#wie').focus(); else { k.tabIndex = -1; k.focus(); } }
$('#kaartje').addEventListener('submit', e => { e.preventDefault(); const n = $('#wie').value.trim().slice(0, 24); $('#wie').blur(); $('#kaartje').hidden = true; if (kaal(n).length > 1) { const d = volk.leef[0]; ingreep({ type: 'fles', naam: n, x: d.x, y: d.y }); } });
$('#niemand').onclick = () => { $('#kaartje').hidden = true; staat.nu.geenfles = true; bewaar(); };
function nieuws() {
  while (teller < volk.kroniek.length) {
    const k = volk.kroniek[teller++]; if (k.soort === 'lezing') { lezing(k); break; } if (snel ? k.g >= 2 : true) if (!snel && regelMin > 0 && k.g < 4) straks.push(k); else if (regelTijd < 1.2 || k.g > regelG || (k.g === regelG && regelTijd < 3)) { toonRegel(k); klank.tik(k.g); if (!snel && verzonnen(k)) getuige(sleutel(k)); }

    if (k.soort === 'oversteek' && !snel && !kadert() && beeld.cam.zoom > .5) { const d = volk.dorpen[k.dorp]; vlieg({ x: d.x, z: d.y, zoom: Math.min(.8, beeld.cam.zoom), draai: Math.atan2(beeld.cam.x - d.x, beeld.cam.z - d.y) }, 6); }
    if (k.soort === 'dorst') { laatLos(); const d = volk.dorpen[k.dorp]; vlieg({ x: d.x, z: d.y, zoom: Math.max(.6, beeld.cam.zoom) }, 3); }
    if (k.w && !snel) doeVoor(k);
    if (k.soort === 'aanklop' && !snel) { sluit(); laatLos(); klop.bons(tijd); const b = el('button', { id: 'doeopen', type: 'button', onclick: () => { b.remove(); doeOpen(); } }, 'Doe open'), w = setInterval(() => { if (!klop.terug) { clearInterval(w); b.remove(); } }, 400); body.append(b); }
    if (k.soort === 'fles') vraagFles();
    if (k.soort === 'zinken') { zinkT = tijd; klank.weg = volk.zonk.k; vlieg({ x: land.W / 2, z: land.H / 2, zoom: .02, draai: 0 }, 8, 2.5); }
    if (k.op && !snel && !kadert()) { vlieg({ x: k.op[0], z: k.op[1], zoom: k.z || .56, draai: k.d ?? beeld.cam.draai + (k.jaar % 2 ? .7 : -.7) }, 5); if (k.wenk) voor.toon('regen', k.op, tijd + 3); }
    if (k.soort === 'kalf') { bouw = new Bebouwing(volk); mensen = new Mensen(volk, bouw); bouw.werkBij(beeld); beeld.land(land); }
    if (k.soort === 'stiplos' || k.soort === 'kanaal2') { bouw = new Bebouwing(volk); mensen = new Mensen(volk, bouw); bouw.werkBij(beeld); beeld.land(land); vlieg({ x: land.W / 2, z: land.H / 2, zoom: 0, draai: 0 }, 6, 1.5); }
    if (k.soort === 'besluit') zonHand = null;
    if (k.soort === 'antwoord') eindig(false);
  }
  if (open === 'kroniek') { const o = $('#inhoud ol'), nieuw = volk.kroniek.length - kroniekN; if (volk.gelezen !== kroniekRood) bladKroniek(); else if (nieuw > 0) { const u = [...lijst(volk.kroniek.slice(-nieuw).reverse()).children], i = $('#inhoud'), h = i.scrollHeight; o.prepend(...u); if (i.scrollTop > 90) i.scrollTop += i.scrollHeight - h; kroniekN = volk.kroniek.length; } }
}
function loop(dt) {
  if (!volk || adem || waak || donker.aan || !$('#kaartje').hidden || volk.jaar >= EINDE || (open && !snel && !(open === 'kroniek' && breed())) || toneel || (volk.jaar < 1 && !snel && (vlucht || beeld.cam.zoom > .3 && mensen.bezig(tijd)))) return;
  const v = snel ? 15 : volk.jaar >= 900 && volk.jaar < 906 ? .5 : volk.jaar < 24 ? 3.4 : volk.jaar < 130 ? 2.3 : 1.8; rest += dt * v * (!snel && regelMin > 0 ? .4 : 1); let n = 0; while (rest >= 1 && n++ < 12) { rest--; volk.stap(); if (volk.kroniek.length > teller && volk.kroniek[volk.kroniek.length - 1].g >= 4) break; }
  if (n) { jaartal(); const wacht = (vlucht || vingers.size) && !TEST && volk.jaar - laatsteBouw < 60; if (!wacht && (volk.jaar - laatsteBouw >= (snel ? 24 : 8) || volk.dorpen.length !== bouw.nd)) { bouw.nd = volk.dorpen.length; laatsteBouw = volk.jaar; bouw.werkBij(beeld); } nieuws(); if (volk.jaar % 20 === 0) bewaarNu(); }
}
const tk = $('#tijd'), laatLos = () => { snel = false; if (volk && volk.jaar < EINDE) $('#tijdhint').textContent = 'laat de jaren gaan'; $('#regel').setAttribute('aria-live', 'polite'); tk.classList.remove('snel'); tk.setAttribute('aria-pressed', 'false'); };
let tijdDruk = 0; const hard = () => { if (toneel) return; if (!$('#kaartje').hidden) $('#niemand').click(); straks = []; regelMin = 0; snel = true; $('#tijdhint').textContent = 'sta stil'; $('#regel').setAttribute('aria-live', 'off'); tk.classList.add('snel'); tk.setAttribute('aria-pressed', 'true'); };
tk.addEventListener('pointerdown', e => { if (!volk || volk.jaar >= EINDE) return; tk.setPointerCapture(e.pointerId); tijdDruk = snel ? -1 : performance.now(); hard(); });
tk.addEventListener('pointerup', () => { if (tijdDruk > 0 && performance.now() - tijdDruk < 280) return; laatLos(); }); tk.addEventListener('pointercancel', laatLos); // korte tik blijft aan, vasthouden stopt bij loslaten
tk.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && volk && volk.jaar < EINDE) { e.preventDefault(); snel ? laatLos() : hard(); } }); tk.addEventListener('click', e => { if (e.detail === 0 && volk && volk.jaar < EINDE) snel ? laatLos() : hard(); }); tk.addEventListener('contextmenu', e => e.preventDefault());

// ---------- antwoord ----------
const meegebracht = v => { const l = [...new Set(kaal(v.antwoord.kaal || v.antwoord.tekst))].filter(c => !kaal(v.rest).includes(c)); return l.length ? l.length > 1 ? `de ${l.slice(0, -1).join(', de ')} en de ${l.at(-1)}` : `een ${l[0]}` : ''; };
// Kom je terug nadat alles gezegd is, dan is er één blijven wachten. Die maakt de anderen wakker, lantaarn voor lantaarn.
function wakker() { const B = antw.boten, o = B[Math.floor(B.length / 2)], af = b => Math.hypot(b.X - o.X, b.Y - o.Y), M = Math.max(1, ...B.map(af)); antw.t0 = tijd - 999; antw.wek = tijd; for (const b of B) b.op = b === o ? -9 : 3 + af(b) / M * 6 + Math.abs(Math.sin(b.f * 57)) * .9; }
addEventListener('visibilitychange', () => { if (document.hidden || !antw || !antw.klaar || rustig || fase !== 'leven' || !weg || Date.now() - weg < 2e4) return; wakker(); const q = antw, s = $('#slottekst'); $('#slot').hidden = true; setTimeout(() => { if (antw !== q) return; if (!s.textContent.includes('opgebleven')) s.prepend('Er is iemand opgebleven. '); $('#slot').hidden = false; }, 12000); });
function eindig(direct) {
  if (antw) return; klop.wis(); waak = null; laatLos(); sluit(); regel(''); klank.zwijg(); setTimeout(() => antw && klank.antwoord(volk.antwoord.tekst), direct ? 800 : 9000); antw = { ...vloot(land, volk, volk.antwoord.tekst, zetWoord, volk.lang ? .72 : undefined), t0: tijd - (direct ? 60 : 0) }; zonHand = null; $('#zon').hidden = true; $('#tijdhint').textContent = 'het gesprek is begonnen';
  if (direct && !rustig && !TEST) wakker(); if (location.search.includes('wakker')) wakker(); setTimeout(() => { if (antw) $('#zon').hidden = true; }, 60);
  const e = land.H, onder = antw.y0 + antw.hoog + land.haal * .4; vlieg({ x: land.W / 2, z: onder / 2, zoom: 0, draai: 0, extra: onder - e }, direct || rustig ? .1 : 7);
  if (!staat.gesprek.some(g => g.id ? g.id === staat.nu.sinds : g.woord === volk.woord && g.antwoord === volk.antwoord.tekst)) { staat.gesprek.push({ id: staat.nu.sinds, woord: volk.woord, antwoord: volk.antwoord.tekst, erf: volk.erf, op: Date.now(), dorpen: volk.dorpen.length, ...(volk.zonk && volk.zonk.uniek ? { kwijt: volk.zonk.l, bleef: volk.bleef ? 1 : 0 } : {}) }); bewaarNu(); }
  setTimeout(() => { if (!antw) return; const lw = volk.leen[0] && volk.vormVan(volk.leen[0], EINDE); $('#slottekst').textContent = krul((volk.antwoord.zacht ? 'Hier weten ze geen antwoord op. Dus zingen ze het terug, zo zacht als het gaat, en blijven ze in de buurt.' : volk.antwoord.echo ? 'Meer letters hebben ze niet. Dus zingen ze het terug.' : volk.antwoord.gekozen ? 'Ze hadden alle letters. Ze hebben deze gekozen. Het zijn dezelfde als de allereerste keer.' : `Duizend jaar over nagedacht, met ${meegebracht(volk) ? `de letters van “${volk.rest}” en ${meegebracht(volk)} die iemand meebracht` : `alleen de letters van “${volk.rest}”`}. Het handschrift is van ${volk.familie.moa || volk.geleerden[5]}.`) + (volk.fles ? ` Of je het wilt doorgeven aan ${volk.fles.naam}.` : lw ? ` Ze zeggen er zachtjes “${lw}” achteraan. Dat hadden ze van jou.` : volk.lang ? ' De lange klank houden ze aan zolang jij hem aanhield.' : staat.gesprek.length < 3 ? ' Aan de kade ligt alweer een boot, met één letter in doeken.' : '')); $('#ansicht').textContent = volk.fles ? `Stuur het naar ${volk.fles.naam}` : 'Stuur het iemand'; if (antw.wek) $('#slottekst').prepend('Er is iemand opgebleven. '); $('#slottekst').prepend(el('span', { class: 'alleenlezer' }, `In het jaar 1000 zeggen ze: ${volk.antwoord.kaal || volk.antwoord.tekst}. `)); $('#slot').hidden = false; antw.klaar = true; $('#slottekst').focus({ preventScroll: true }); }, antw.wek ? 12000 : direct ? 300 : TEST ? 9000 : Math.max(...antw.boten.map(b => b.t + b.d)) * 1000 + 6500);
}
$('#terugzeggen').onclick = () => { staat.nu = null; bewaar(); $('#zon').hidden = false; $('#tijdhint').textContent = 'laat de jaren gaan'; klank.zwijg(); begin(); };
$('#ansicht').onclick = ansicht;
async function deel(b, tekst, bestand) {
  const url = Brief.link(b); try { if (navigator.share) { const f = bestand && navigator.canShare && navigator.canShare({ files: [bestand] }) ? { files: [bestand] } : {}; await navigator.share({ ...f, text: `${tekst} ${url}` }); return true; } } catch (e) { if (e.name === 'AbortError') return false; }
  if (bestand) { const a = document.createElement('a'); a.href = URL.createObjectURL(bestand); a.download = bestand.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); }
  try { await navigator.clipboard.writeText(`${tekst} ${url}`); $('#slottekst').textContent = 'De link staat op je klembord. Plak hem in een bericht.'; } catch { $('#slottekst').textContent = url; } return true;
}
async function ansicht() {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), m = 44, bw = W - 2 * m, bh = 960; g.fillStyle = '#f4f1f6'; g.fillRect(0, 0, W, H);
  { const oud = [beeld.cam, beeld.voetPx, beeld.zijPx], onder = antw.y0 + antw.hoog + land.haal * .4; canvas.width = bw; canvas.height = bh; beeld.voetPx = beeld.zijPx = 0; beeld.cam = { x: land.W / 2, z: onder / 2, zoom: 0, draai: 0, extra: onder - land.H }; beeld.teken(tijd); g.drawImage(canvas, m, m); [beeld.cam, beeld.voetPx, beeld.zijPx] = oud; maat(); beeld.teken(tijd); }
  const naam = volk.fles ? volk.fles.naam : ''; g.fillStyle = '#2c2748'; let y = m + bh + 66; if (naam) { g.font = '700 46px "Averia Serif Libre"'; g.fillText(`Voor ${naam}`, m, y); y += 58; }
  g.font = '400 35px "Averia Serif Libre"'; for (const t of [`Hier wonen mensen op het woord “${volk.woord}”.`, 'Ze weten dat nog maar net, en andere letters hebben ze niet.', 'Dit is wat ze na duizend jaar terugzeggen.']) { g.fillText(t, m, y); y += 47; }
  g.font = 'italic 400 33px "Averia Serif Libre"'; g.fillStyle = '#b8432f'; g.fillText(`${volk.familie.moa || volk.geleerden[5]}, in het jaar 1000`, m, y + 10);
  const f = await new Promise(ok => c.toBlob(b => ok(new File([b], `${kaal(volk.woord)}.png`, { type: 'image/png' })), 'image/png'));
  await deel({ woord: volk.woord, antwoord: volk.antwoord.tekst, naam }, naam ? `${naam}, ergens wonen mensen die je willen roepen. Ze komen letters tekort.` : 'Ergens wonen mensen die alleen de letters van één woord hebben. Je kunt ze er eentje geven.', f);
}

// ---------- zon en geluid ----------
const SVG = { zon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/></svg>', maan: '<svg viewBox="0 0 24 24"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg>', aan: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>', uit: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5zM16 9.500l5 5M21 9.500l-5 5"/></svg>' };
function zonneschijn() { const u = new Date().getHours(), buiten = u >= 21 || u < 6 ? 1 : 0; nachtDoel = volk && volk.jaar >= 975 ? 1 : zonHand ?? (TEST || volk && volk.jaar < 90 ? 0 : buiten); const jong = volk && volk.jaar < 90 && !staat.gesprek.length && zonHand === null; if (!TEST) $('#ogen').hidden = $('#zon').hidden = !!jong; $('#zon').innerHTML = nachtDoel ? SVG.zon : SVG.maan; $('#zon').setAttribute('aria-label', nachtDoel ? 'Maak het dag' : 'Maak het nacht'); }
$('#ogen').innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 10c2.500 3.600 5.500 5.300 9 5.300s6.500-1.700 9-5.300M6.300 13.600l-1.500 2.200M12 15.300v2.700M17.700 13.600l1.500 2.200"/></svg>';
const donker = new Donker({ el: (...a) => el(...a), volk: () => volk, land: () => land, get beeld() { return beeld; }, klank, wek: () => { if (staat.geluid && !klank.loopt) { klank.start(); geluidknop(); } }, klaar: n => { vorig = performance.now(); $('#ogen').focus({ preventScroll: true }); if (n > 1 && fase === 'leven' && volk.jaar > 12 && volk.jaar < 965 && !antw && !staat.nu.ingrepen.some(i => i.type === 'luister' && volk.jaar - i.jaar < 90)) ingreep({ type: 'luister' }); } });
$('#ogen').onclick = () => { if (fase !== 'leven' || toneel || volk.jaar < 1) return; laatLos(); sluit(); $('#kaartje').hidden = true; donker.open(); };
$('#zon').onclick = () => { deed('nacht'); zonHand = nachtDoel ? 0 : 1; zonneschijn(); };
function geluidknop() { const g = $('#geluid'); g.innerHTML = klank.aan ? SVG.aan : SVG.uit; g.setAttribute('aria-pressed', klank.aan); }
$('#geluid').onclick = () => { klank.aan ? klank.stop() : klank.start(); staat.geluid = klank.aan; bewaar(); geluidknop(); };

// ---------- vingers ----------
const vingers = new Map(); let knijp = null, druk = null, bui = null, bewogen = 0, begonX = 0, begonY = 0; const RUST = matchMedia('(pointer:coarse)').matches ? 16 : 9;
canvas.addEventListener('pointerdown', e => {
  if (fase !== 'leven' || toneel) return; if (antw && $('#slot').hidden && antw.klaar) $('#slot').hidden = false; canvas.setPointerCapture(e.pointerId); vingers.set(e.pointerId, [e.clientX, e.clientY]); if (vlucht && mensen.bezig(tijd)) hervat = vlucht.doel; vlucht = null; bewogen = 0; begonX = e.clientX; begonY = e.clientY; if (e.button === 2) { vingers.get(e.pointerId).rechts = true; return; } if (staat.geluid && !klank.loopt) { klank.start(); geluidknop(); }
  if (vingers.size === 1 && beeld.cam.zoom > .42 && volk.jaar < 958) { const q = beeld.raak(e.clientX, e.clientY), s = q && kudde.dichtst(q[0], q[1], land.haal * .16); if (s) kudde.begin(s); }
  if (vingers.size === 1) { const p = [e.clientX, e.clientY]; druk = setTimeout(() => { if (kudde.spoor) return; if (vingers.size === 1 && bewogen < RUST && volk.jaar < 975) { const q = beeld.raak(...p, true); if (q && opPlek(q)) { kudde.klaar(); waak = { t: tijd, q }; navigator.vibrate && navigator.vibrate(8); return; } if (q && opZee(q)) { kudde.klaar(); ademIn(q); return; } if (q) { kudde.klaar(); bui = { p: q, t: tijd, sp: p }; klank.bui(1); navigator.vibrate && navigator.vibrate(12); } } }, 380); } else { clearTimeout(druk); stopBui(); knijp = null; }
});
canvas.addEventListener('pointermove', e => {
  const o = vingers.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], dx = n[0] - o[0], dy = n[1] - o[1]; bewogen = Math.max(bewogen, Math.hypot(n[0] - begonX, n[1] - begonY)); // afstand, niet afgelegde weg: een trillende hand is geen veeg
  if (adem || waak) { vingers.set(e.pointerId, n); return; } if (bui) { bui.sp = n; vingers.set(e.pointerId, n); return; }
  if (kudde.spoor && !bui) { if (vingers.size > 1) kudde.klaar(); else { vingers.set(e.pointerId, n); if (bewogen > RUST) { clearTimeout(druk); kudde.scherm.push(n); const q = beeld.raak(...n); if (q) kudde.volg(...q); } return; } }
  if (vingers.size === 1) { if (bewogen > RUST) clearTimeout(druk); if (e.buttons === 2 || o.rechts || e.shiftKey) { n.rechts = o.rechts; beeld.cam.draai -= dx * .006; zoomNaar(beeld.cam.zoom - dy * .003); } else { const a = beeld.raak(...o, true), b = beeld.raak(...n, true); if (a && b) { const m = Math.hypot(a[0] - b[0], a[1] - b[1]), max = beeld.afst * .35, f = m > max ? max / m : 1; schuif((a[0] - b[0]) * f, (a[1] - b[1]) * f); } } }
  vingers.set(e.pointerId, n);
  if (vingers.size === 2) { const [p, q] = [...vingers.values()], k = { d: Math.hypot(p[0] - q[0], p[1] - q[1]), a: Math.atan2(q[1] - p[1], q[0] - p[0]), x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 }; if (knijp) { deed('zoom'); zoomNaar(beeld.cam.zoom + Math.log(k.d / knijp.d) * .42); let da = k.a - knijp.a; if (da > 3.14) da -= 6.283; if (da < -3.14) da += 6.283; beeld.cam.draai += da; const a = beeld.raak(knijp.x, knijp.y, true), b = beeld.raak(k.x, k.y, true); if (a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < beeld.afst * .4) schuif(a[0] - b[0], a[1] - b[1]); } knijp = k; }
});
const klem = (v, a, b) => Math.max(a, Math.min(b, v)), schuif = (x, z) => { const c = beeld.cam; c.x = klem(c.x + x, -20, land.W + 20); c.z = klem(c.z + z, noord - 20, land.H + (c.extra || 0) + 20); }, zoomMin = () => noord < 0 ? -Math.log(Math.max(1.02, (land.H - noord) / land.H * 1.05)) / Math.log(beeld.W * 2.2 / land.haal) : 0, zoomNaar = z => { const c = beeld.cam, a = c.zoom; c.zoom = klem(z, zoomMin(), 1.35); if (c.zoom < 0 && c.zoom < a) c.z += ((land.H + noord) / 2 - c.z) * Math.min(1, (a - c.zoom) * 9); };
function los(e) { if (waak) { waak = null; vingers.delete(e.pointerId); clearTimeout(druk); return; } if (!vingers.delete(e.pointerId)) return; clearTimeout(druk); if (hervat) { const h = hervat; hervat = null; if (bewogen < RUST && !adem && !bui) { knijp = null; vlieg(h, 4); return; } } knijp = null; if (adem) { const kort = tijd - adem.t < .5; ademUit(); if (kort) tik(e.clientX, e.clientY); return; } if (kudde.spoor && bewogen >= RUST) { const sp = kudde.klaar(); if (sp.length > 5) { kudde.tot = volk.jaar + 70; const l = leesSpoor(kudde.scherm); if (l) klank.blaat(volk.taal.V[0] || 'e'); ingreep({ type: 'schapen', l, x: Math.round(sp[0][0]), y: Math.round(sp[0][1]) }); } return; } kudde.klaar(); if (bui && tijd - bui.t < .5) { bui = null; klank.bui(0); tik(e.clientX, e.clientY); } else if (bui) stopBui(); else if (e.type === 'pointerup' && bewogen < RUST && !vingers.size) tik(e.clientX, e.clientY); }
canvas.addEventListener('pointerup', los); canvas.addEventListener('pointercancel', los); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); if (fase !== 'leven' || toneel) return; vlucht = null; deed('zoom'); const v = beeld.raak(e.clientX, e.clientY, true); zoomNaar(beeld.cam.zoom - e.deltaY * (e.ctrlKey ? .006 : .0009)); beeld.camera(); const n = beeld.raak(e.clientX, e.clientY, true); if (v && n && Math.hypot(v[0] - n[0], v[1] - n[1]) < beeld.afst * .4) schuif(v[0] - n[0], v[1] - n[1]); }, { passive: false });
// Elke letter die je indrukt is daar een beving. Het hele woord achter elkaar is een stilte.
let getypt = '', stilTot = 0;
function toets(l) {
  if (!volk || volk.jaar < 3 || volk.jaar > 940 || toneel) return; const I = staat.nu.ingrepen, ks = volk.gewesten.map((g, i) => i).filter(i => i !== volk.verdronken && kaal(volk.gewesten[i].letter)[0] === l), w = kaal(volk.woord); getypt = (getypt + l).slice(-w.length);
  if (getypt === w) { getypt = ''; stilTot = tijd + 4.4; klank.stilte = true; klank.zet({}); setTimeout(() => { klank.stilte = false; }, 4500); if (!I.some(i => i.type === 'stil')) ingreep({ type: 'stil' }); return; }
  if (!ks.length) { beeld.plons = [land.W * (.2 + .6 * Math.random()), land.H * (Math.random() < .5 ? .08 : .92), 0]; klank.los(l, 2, 90, .8); if (!I.some(i => i.type === 'klank' && i.l === l) && I.filter(i => i.type === 'klank').length < 4) ingreep({ type: 'klank', l }); return; }
  const k = ks[(toets.n = (toets.n || 0) + 1) % ks.length], G = land.letters[k]; schud(G.cx, G.cy, land.korps * .55); klank.los(l, 2.4, 120, 1); klank.klok(k); if (I.filter(i => i.type === 'beef').length < 4 && !I.some(i => i.type === 'beef' && i.k === k)) ingreep({ type: 'beef', k });
}
let beving = 0; const schud = (x, y, r) => { beving = rustig ? 0 : 1; beeld.beef = [x, y, r, beving]; klank.dreun(); navigator.vibrate && navigator.vibrate([20, 30, 40, 30, 20]); };
// Schud je de telefoon, dan schudt het land.
// Een iPhone wil eerst toestemming voor schudden, en alleen direct na een tik.
let schudVraag = typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function';
let schok = 0; addEventListener('devicemotion', e => { const a = e.accelerationIncludingGravity; if (a && a.x !== null) schudVraag = false; if (!a || fase !== 'leven' || !volk || open) return; const m = Math.hypot(a.x, a.y, a.z); if (m > 24) schok += 1; else schok = Math.max(0, schok - .04); if (schok > 4 && !beving && volk.jaar > 3 && volk.jaar < 940 && !toneel) { schok = 0; schud(land.W / 2, land.H / 2, land.W * 2); if (staat.nu.ingrepen.filter(i => i.type === 'beef' && i.k < 0).length < 2) ingreep({ type: 'beef', k: -1 }); } });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (donker.aan) { donker.dicht(); return; } sluit(); } if (fase !== 'leven' || toneel || e.target.tagName === 'INPUT' || e.target === tk || e.ctrlKey || e.metaKey || e.altKey) return; if (open && open !== 'dorp' && !breed()) return; if (e.key === ' ' && (e.target === body || e.target === canvas)) { e.preventDefault(); if (!e.repeat && !waak && volk.zonk && opPlek([land.letters[volk.zonk.k].cx, land.letters[volk.zonk.k].cy])) { const L = land.letters[volk.zonk.k]; waak = { t: tijd, q: [L.cx, L.cy] }; return; } if (!e.repeat && !waak && !adem && !antw) ademIn([land.W / 2, land.H + land.haal]); return; } if (/^[a-z]$/i.test(e.key) && !e.repeat) { toets(e.key.toLowerCase()); return; } if (!/^Arrow|^[+=-]$/.test(e.key) || e.target.closest('#inhoud') && !breed()) return; vlucht = null; if (e.shiftKey && e.key.startsWith('Arrow')) { if (e.key === 'ArrowLeft') beeld.cam.draai -= .1; if (e.key === 'ArrowRight') beeld.cam.draai += .1; if (e.key === 'ArrowUp') zoomNaar(beeld.cam.zoom + .05); if (e.key === 'ArrowDown') zoomNaar(beeld.cam.zoom - .05); return; } const s = beeld.afst * .06, d = beeld.cam.draai, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m) schuif(m[0] * Math.cos(d) + m[1] * Math.sin(d), -m[0] * Math.sin(d) + m[1] * Math.cos(d)); if (e.key === '+' || e.key === '=') zoomNaar(beeld.cam.zoom + .06); if (e.key === '-') zoomNaar(beeld.cam.zoom - .06); });
function ingreep(i) { if (toneel) return; deed(i.type); i.jaar = volk.jaar + 1; staat.nu.ingrepen.push(i); volk.ingrepen = staat.nu.ingrepen; volk.stap(); bouw.werkBij(beeld); laatsteBouw = volk.jaar; jaartal(); regelTijd = 0; nieuws(); bewaarNu(); }
// Wie niet loslaat, verliest een letter.
const breed = () => innerWidth >= 1100;
let wijst = null; // het dorp waar een kroniekregel over gaat
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || !volk || fase !== 'leven' || antw) return; let t = ''; for (const d of volk.leef) { const p = beeld.cam.zoom > .16 && beeld.projecteer(d.x, beeld.hoogte(d.x, d.y), d.y); if (p && Math.min(Math.hypot(p[0] - e.clientX, p[1] - e.clientY), Math.hypot(p[0] - e.clientX, p[1] - 22 - e.clientY)) < 26) { t = d; break; } } const q = !t && beeld.cam.zoom > .42 && beeld.raak(e.clientX, e.clientY); canvas.style.cursor = t ? 'pointer' : q && kudde.dichtst(q[0], q[1], land.haal * .16) ? 'grab' : beeld.cam.zoom < .2 ? 'zoom-in' : 'default'; wijst = t || null; });
// Houd je de open zee vast, dan houd je je klank aan. Zolang je niet loslaat, gaat de eeuw niet voorbij.
let adem = null;
const opZee = q => { const r = land.haal * .55; for (let y = -r; y <= r; y += r / 3) for (let x = -r; x <= r; x += r / 3) { const X = q[0] + x | 0, Y = q[1] + y | 0; if (X >= 0 && Y >= 0 && X < land.W && Y < land.H && land.tex[(Y * land.W + X) * 4] > 0) return false; } return true; };
// Waar een eiland lag, kun je je vinger laten liggen. Er komt geen knop en geen balkje. Er moet alleen iemand blijven.
let waak = null; const opPlek = q => { const z = volk.zonk; if (!z || volk.bleef || volk.jaar < 903 || volk.jaar > 955) return false; const L = land.letters[z.k]; return Math.hypot(q[0] - L.cx, q[1] - L.cy) < Math.max(land.haal * 2.4, (land.korps || 0) * .5); };
function waken(vk) { const t = tijd - waak.t, h = land.haal; vk.push(waak.q[0], h * .06, waak.q[1], h * (.2 + Math.min(1, t / 60) * .5), 1, .8, .5, Math.min(.9, .15 + t / 70)); if (t > 60) { waak = null; volk.bleef = 1; vingers.clear(); ingreep({ type: 'bleef', x: 0, y: 0 }); navigator.vibrate && navigator.vibrate(60); } }
function ademIn(q) { adem = { t: tijd, q, n: 0 }; klank.adem(true); navigator.vibrate && navigator.vibrate(12); }
function ademen() {
  const t = tijd - adem.t; beeld.plons = [adem.q[0], adem.q[1], (t * .45) % 1 * .8]; const e = (volk.perken || []).find(e => volk.jaar < e.tot), l = e && land.letters[e.i0]; if (l) { zang = null; beeld.zing = [l.cx, l.cy, .2 + (t * .5) % 1 * .6, Math.min(1, t)]; }
  if (t > 1.6 && adem.n === 0) { adem.n = 1; if (volk.jaar > 20 && volk.jaar < 890) toonRegel({ jaar: volk.jaar, tekst: volk.lang ? 'De wind houdt even aan, en gaat dan liggen. Eén keer kan het. Meer adem zit er niet in een woord.' : 'Het weer had moeten omslaan. Het slaat niet om.', g: 3 }); }
  if (t > 7) ademUit();
}
addEventListener('blur', () => { waak = null; ademUit(); });
addEventListener('keyup', e => { if (e.key === ' ') { waak = null; ademUit(); } });
function ademUit() { if (!adem) return; const s = tijd - adem.t; adem = null; klank.adem(false); if (s > 1.6 && volk && !volk.lang && volk.jaar > 20 && volk.jaar < 890) ingreep({ type: 'adem', s: s > 4.5 ? 2 : 1 }); }
let zinkT = null;
const SMEEK = [[3.4, d => `${d} staat blank.`], [6, d => `"Zo is het genoeg," roept iemand in ${d}. "Dank u. Genoeg."`], [9, d => `Laat los, nu het nog kan.`]];
function zwaar() {
  const t = tijd - bui.t, i = (bui.p[1] | 0) * land.W + (bui.p[0] | 0), k = land.gewest[i] ?? -1; mensen.bang = k >= 0 && t > 4.5 ? { k, p: bui.p, t: t - 4.5 } : null; if (k < 0) { bui.t = Math.max(bui.t, tijd - 3); bui.n = 0; return; } if (bui.k !== undefined && bui.k !== k) { bui.t = Math.max(bui.t, tijd - 3); bui.n = 0; } bui.k = k; const s = SMEEK[bui.n || 0], d = volk.leef.find(d => d.letter === k), n = d ? volk.naam(d) : volk.gewesten[k].naam;
  if (s && t > s[0]) { bui.n = (bui.n || 0) + 1; if (bui.n > 1 && !volk.magZinken(k)) { toonRegel({ jaar: volk.jaar, tekst: 'De regen aarzelt. Verder durft hij niet.', g: 2 }); bui.n = 9; return; } toonRegel({ jaar: volk.jaar, tekst: s[1](n), g: 3 }); navigator.vibrate && navigator.vibrate(30 * bui.n); }
  if (t > 13 && bui.n === 3 && volk.magZinken(k)) { bui = null; klank.bui(0); vingers.clear(); ingreep({ type: 'verdrink', letter: k, x: 0, y: 0 }); }
}
function stopBui() { ademUit(); if (!bui) return; const b = bui; bui = null; klank.bui(0); if (volk && volk.jaar < 975) ingreep({ type: 'regen', x: Math.round(b.p[0]), y: Math.round(b.p[1]), duur: +(tijd - b.t).toFixed(1) }); }
const doeOpen = () => { if (!klop.terug) return; klop.terug = null; if (!rustig) { const g = el('div', { id: 'deur' }); document.body.append(g); setTimeout(() => g.remove(), 2600); } ingreep({ type: 'open' }); };
const klop = new Klop({ mensen: () => mensen, stil: () => !staat.geluid && fase === 'leven' && !open && !toneel && !antw, beeld, klank, bouw: () => bouw, volk: () => volk, zeg: t => toonRegel({ jaar: volk.jaar, tekst: t, g: 2 }), ingreep: i => ingreep(i) });
const MENS = [p => `${p} springt op en doet daarna of er niets was.`, p => `${p} krabt even aan het hoofd, precies waar u tikte.`, p => `"Hé," zegt ${p}. Er is niemand. "Hé," zegt ${p}, iets zachter.`, p => `${p} kijkt omhoog. Heel even kijkt ${p} recht naar u. Dan komt er een vogel langs.`]; let mensN = 0;
// Bijna alles doet iets terug: daken, mensen, bomen, de zee.
function voel(x, y) {
  if (antw || volk.jaar < 1) return false; const label = volk.leef.some(d => { const p = beeld.projecteer(d.x, beeld.hoogte(d.x, d.y), d.y); return p && Math.abs(p[0] - x) < 46 && Math.abs(p[1] - 14 - beeld.cam.zoom * 10 - 5 - y) < 15; }); if (label) return false;
  const m = mensen.raak(x, y, beeld, tijd), k = klop.dak(x, y); if (m && (!k || m.a < k.a)) { m.m.hop = tijd; klank.tik(1); toonRegel({ jaar: volk.jaar, tekst: MENS[mensN++ % MENS.length](volk.taal.persoon(toeval('t' + Math.random()))), g: 2 }); return true; }
  if (k) { if (open) sluit(); klop.klop(k, tijd); return true; } return false;
}
function voel2(q) { // wat overblijft: ruïnes, bomen, open zee
  const h = land.haal, zeg = t => { toonRegel({ jaar: volk.jaar, tekst: t, g: 2 }); return true; }; if (!q || beeld.cam.zoom < .38) return false; if (beeld.hoogte(q[0], q[1]) <= 0) { beeld.plons = [q[0], q[1], 0]; klank.tik(1); return true; }
  if (volk.eerder && land.plekken.some(p => Math.hypot(p.x - q[0], p.y - q[1]) < h * .25)) return zeg('Een muur van vroeger. In de voegen groeit iets wat hier verder nergens groeit.'); if (land.bomen.some(b => Math.hypot(b[0] - q[0], b[1] - q[1]) < h * .07)) { klank.tik(1); return zeg(['Er valt een dennenappel. Verder is het windstil.', 'De boom schudt. Er vliegen twee vogels uit, en één vlieger van heel lang geleden.', 'De boom ritselt terug.'][mensN++ % 3]); } return false;
}
function tik(x, y) { voor.stop(); if (!$('#kaartje').hidden) { $('#niemand').click(); return; }
  if (klop.terug) { doeOpen(); return; }
  if (open && open !== 'dorp') { sluit(); return; } if (voel(x, y)) return; let b = null, bd = 44; for (const d of volk.leef) { const p = beeld.projecteer(d.x, beeld.hoogte(d.x, d.y), d.y); if (!p) continue; const a = Math.min(Math.hypot(p[0] - x, p[1] - y), Math.hypot(p[0] - x, p[1] - 22 - y)); if (a < bd) { bd = a; b = d; } }
  const grond = !antw && beeld.cam.zoom > .35 && beeld.raak(x, y), vondst = grond && vind(grond, { volk, beeld, bouw, kudde, klank, boten: bootNu }); if (vondst && (!b || bd > 26)) { toonRegel({ jaar: volk.jaar, tekst: vondst.tekst, g: 2 }); return; }
  if (b) { klank.speel(volk.naam(b), .9); toonDorp(b); vlieg({ x: b.x, z: b.y, zoom: Math.max(beeld.cam.zoom, .66) }, 2.2); } else if (open) sluit(); else if (!antw && voel2(grond)) return; else if (beeld.cam.zoom < .38 && !antw) { const p = beeld.raak(x, y); if (p) vlieg({ x: p[0], z: p[1], zoom: .6 }, 3); }
}

// ---------- bladen ----------
const el = (t, a = {}, ...k) => { const n = document.createElement(t); for (const [q, v] of Object.entries(a)) q === 'class' ? n.className = v : q.startsWith('on') || typeof v === 'function' ? n[q] = v : n.setAttribute(q, v); n.append(...k.filter(x => x != null).map(krul)); return n; };
let vanwaar = null;
function sluit() { const was = open; open = null; $('#blad').hidden = true; if (was && vanwaar && vanwaar.isConnected) vanwaar.focus({ preventScroll: true }); vanwaar = null; document.querySelectorAll('.knoppen button').forEach(b => b.removeAttribute('aria-current')); if (was) schil(); }
$('#dicht').onclick = sluit;
document.querySelectorAll('.knoppen button').forEach(b => b.onclick = () => open === b.dataset.blad ? sluit() : toonBlad(b.dataset.blad));
function vel(naam, ...k) { const i = $('#inhoud'), s = open === naam ? i.scrollTop : 0; open = naam; regel(''); i.replaceChildren(...k.filter(x => x != null)); if ($('#blad').hidden) { vanwaar = document.activeElement !== body ? document.activeElement : null; } const nieuw = $('#blad').hidden || s === 0 && i.dataset.naam !== naam; i.dataset.naam = naam; { const t = i.querySelector('h2'); if (t) $('#blad').setAttribute('aria-label', t.textContent); } $('#blad').dataset.blad = naam; $('#blad').dataset.stof = volk.jaar < 340 ? 'bast' : volk.jaar < 660 ? 'riet' : 'druk'; schil(); $('#blad').hidden = false; i.scrollTop = s; if (nieuw) i.focus({ preventScroll: true }); document.querySelectorAll('.knoppen button').forEach(b => b.dataset.blad === naam ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
function toonBlad(n) { if (toneel) return; ({ kroniek: bladKroniek, kaart: bladKaart, taal: bladTaal, museum: bladMuseum, gesprek: bladGesprek })[n](); }
const getuige = (k, veld = 'gezien') => { const N = staat.nu; if (!N || !k) return; const L = N[veld] = N[veld] || []; if (!L.includes(k)) { L.push(k); bewaarNu(); } };
// Na 906 mag u een regel wegvegen die niet klopt. Eronder staat wat u toen niet zag.
const veegbaar = e => { let x0 = null; const weg = q => { const li = q.currentTarget; li.classList.add('geveegd'); navigator.vibrate && navigator.vibrate(12); klank.tik(1); setTimeout(() => { getuige(e.sl, 'gewist'); const k = volk.kroniek.find(k => sleutel(k) === e.sl); li.replaceChildren(el('b', {}, String(k.jaar)), el('span', { class: 'terug' }, k.tekst)); li.classList.remove('geveegd', 'veeg'); li.classList.add('echt'); }, 650); };
  return { _weg: weg, onpointerdown: q => { x0 = q.clientX; }, onpointermove: q => { if (x0 !== null && q.buttons) { const d = q.clientX - x0; q.currentTarget.style.setProperty('--v', Math.min(1, Math.abs(d) / 110)); if (Math.abs(d) > 110) { x0 = null; weg(q); } } }, onpointerup: q => { x0 = null; q.currentTarget.style.setProperty('--v', 0); }, onpointercancel: q => { x0 = null; q.currentTarget.style.setProperty('--v', 0); } }; };
const lijst = k => el('ol', { class: 'kroniek' }, ...k.map(e => el('li', { class: 'g' + e.g + (e.vaag ? ' vaag' : e.gezien ? ' gezien' : e.terug ? ' echt' : e.bron && volk.jaar >= 906 ? ' veeg' : ''), ...(e.bron && volk.jaar >= 906 ? veegbaar(e) : volk.dorpen[e.dorp] && !volk.dorpen[e.dorp].weg ? { tabindex: 0, onkeydown: q => { if (q.key === 'Enter') q.currentTarget.click(); }, onpointerenter: () => { wijst = volk.dorpen[e.dorp]; }, onpointerleave: () => { wijst = null; }, onclick: () => { const d = volk.dorpen[e.dorp]; wijst = d; if (!breed()) sluit(); vlieg({ x: d.x, z: d.y, zoom: Math.max(.6, beeld.cam.zoom) }, 2.4); } } : {}) }, el('b', {}, String(e.jaar)), el('span', e.hand ? { 'data-hand': e.hand } : {}, ...(e.herzien ? [el('s', {}, e.tekst), ' ', el('ins', {}, e.herzien)] : []), e.herzien ? null : e.streep === 1 ? el('s', {}, e.tekst) : e.streep ? el('span', { class: 'was' }, e.tekst) : e.tekst, e.kant && volk.gelezen ? el('em', { class: 'kant' }, e.kant) : null, e.kruik ? el('em', { class: 'kant kruik' }, `Op een kruik uit dat jaar staat iets anders: “${e.kruik}”`) : null, e.bron && volk.jaar >= 906 ? el('button', { type: 'button', class: 'veegweg', 'aria-label': `Veeg weg wat er bij het jaar ${e.jaar} staat`, onclick: q => { q.stopPropagation(); q.currentTarget.closest('li')._weg({ currentTarget: q.currentTarget.closest('li') }); } }, 'klopt niet') : null))));
let kroniekN = 0, kroniekRood = false;
function bladKroniek() { kroniekN = volk.kroniek.length; kroniekRood = volk.gelezen; vel('kroniek', el('h2', {}, 'Wat er tot nu toe gebeurde'), volk.gelezen ? el('p', { class: 'klein' }, 'Sinds ze kunnen lezen waar ze wonen, heeft iemand de hele kroniek opnieuw doorgenomen. Met een rood potlood.') : null, volk.jaar >= 906 && volk.jaar < 1001 ? el('p', { class: 'klein' }, 'Bij de lege jaren staat met potlood: "U was erbij. Klopt het?" Veeg weg wat niet klopt. Wat u laat staan, is voortaan waar.') : null, lijst(geschreven(volk, new Set(staat.nu && staat.nu.gezien), new Set(staat.nu && staat.nu.gewist)).reverse())); }
function terugkomst(w) { const wacht = volk.komeet && volk.komeet.laatst, b = w.nieuw.filter(k => k.g >= 2).slice(-6).reverse(), s = b.length ? b : w.nieuw.slice(-3); s.forEach(k => verzonnen(k) && getuige(sleutel(k))); vel('terug', el('h2', {}, `Je was ${w.jaren} jaar weg.`), el('p', {}, s.length ? 'Dit heb je gemist.' : 'Er gebeurde niets. Ze hebben het je niet kwalijk genomen.'), wacht ? el('p', { class: 'wacht' }, el('span', {}, 'Verwacht in '), el('s', {}, String(wacht.wacht)), el('span', {}, ' gezien in '), el('b', {}, String(wacht.kwam)), el('small', {}, `Uit de almanak van ${volk.komeet.p}, hoofdstuk “${volk.komeet.naam}”`)) : null, lijst(s), volk.jaar >= 878 ? el('p', {}, 'Ze staan op het punt iets te ontdekken. Ze wachten ermee tot jij kijkt.') : null); }
function bladKaart() {
  const j = volk.jaar; if (j < 318) return vel('kaart', el('h2', {}, 'Er is nog geen kaart'), el('p', {}, 'Niemand op de eilanden heeft bedacht dat je land ook plat kunt opschrijven. Vraag het over een paar eeuwen nog eens.'), ...dorpenlijst());
  const c = el('canvas', { class: 'hunkaart', role: 'img', 'aria-label': 'Kaart van het land zoals de bewoners het zien' }); const voel = hunKaart(c, volk, j); let nat = true; c.style.touchAction = 'pan-y'; const tast = e => { const q = c.getBoundingClientRect(), h = voel((e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height); klank.tast(h); if ((h > 0) === nat) { nat = !nat; navigator.vibrate && navigator.vibrate(nat ? 6 : 22); } }; let inkt = null; const stop = () => { clearInterval(inkt); inkt = null; }; c.onpointerdown = e => { if (staat.geluid && !klank.loopt) klank.start(); c.setPointerCapture(e.pointerId); tast(e); // stilhouden op lege zee: er valt inkt
    const q = c.getBoundingClientRect(), u = (e.clientX - q.left) / q.width, v = (e.clientY - q.top) / q.height, z = j < 587 && voel.zee(u, v); stop(); if (z) { const t0 = performance.now(), g = c.getContext('2d'); inkt = setInterval(() => { if (!c.isConnected || open !== 'kaart') return stop(); const t = (performance.now() - t0 - 450) / 900; if (t > 0) druppel(g, u * c.width, v * c.height, Math.min(1, t) * 20, () => .5, '#1f1a35'); if (t >= 1) { stop(); klank.tik(1); navigator.vibrate && navigator.vibrate(18); if (volk.vlek || volk.jaar >= 588) return; ingreep({ type: 'vlek', x: Math.round(z[0]), y: Math.round(z[1]) }); bladKaart(); } }, 40); c._p = [e.clientX, e.clientY]; } }; c.onpointermove = e => { if (inkt && Math.hypot(e.clientX - c._p[0], e.clientY - c._p[1]) > 9) stop(); if (e.buttons) tast(e); }; c.onpointerup = c.onpointercancel = () => { stop(); klank.tast(0); }; const t = j < 460 ? 'De zee is ruim voorzien van dieren. Dat is waar men niets zeker weet.' : j < 600 ? 'De kust begint te kloppen. De landmeters zeggen dat hij "ergens op lijkt" en krijgen ruzie over waarop.' : j < 780 ? 'Alle eilanden staan op één vel. Men hangt het scheef op, dat vindt men mooier.' : j < 903 ? 'De kaart klopt tot op een schaap nauwkeurig. Niemand ziet wat er staat.' : 'Nu kunnen ze het lezen.';
  vel('kaart', el('h2', {}, `Het land, volgens het land, jaar ${j}`), c, el('p', {}, t), j < 903 ? el('p', { class: 'klein' }, 'Van boven zie jij allang wat er staat. Zij niet. Ze komen er elke eeuw iets dichterbij.') : null, el('p', { class: 'klein' }, 'Doe je ogen dicht en ga met je vinger over de kaart. Land bromt, zee zwijgt.' + (j < 588 && !volk.vlek ? ' Pas op als je stilhoudt: de inkt zit nog in de pen.' : '')), j < 587 && !volk.vlek ? el('button', { type: 'button', class: 'steel', onclick: () => { for (let i = 0; i < 400; i++) { const z = voel.zee(Math.random(), Math.random()); if (z && !volk.vlek) { ingreep({ type: 'vlek', x: Math.round(z[0]), y: Math.round(z[1]) }); bladKaart(); return; } } } }, 'Laat de pen even rusten') : null, ...dorpenlijst());
}
const dorpenlijst = () => [el('h3', {}, 'Dorpen'), el('div', { class: 'dorpen' }, ...volk.leef.map(d => el('button', { type: 'button', onclick: () => { toonDorp(d); vlieg({ x: d.x, z: d.y, zoom: .66 }, 2.2); } }, volk.naam(d))))];
function bladTaal() {
  const j = volk.jaar, T = volk.taal, k = [el('h2', {}, `Een taal van ${tel(T.letters.length)} letters`), el('p', {}, `Alle namen en woorden op de eilanden bestaan uit de letters ${T.letters.join(', ')}. Andere hebben ze niet. Raad eens waarom.`)];
  if (j >= 118) { const d = el('div', { class: 'letters' }), gez = new Set(); volk.gewesten.forEach((g, i) => { if (gez.has(g.letter) || i === volk.verdronken) return; gez.add(g.letter); const c = el('canvas', { 'aria-label': 'Schrijfteken' }); hunTeken(c, volk, i, j); d.append(el('figure', {}, c, el('figcaption', {}, g.naam))); }); k.push(el('h3', {}, j < 196 ? 'Brandmerken' : 'Het schrift'), el('p', { class: 'klein' }, 'Elk teken is de kust van een eiland.'), d); }
  if (j >= 700 && j < 1001) k.push(el('h3', {}, 'De Oervorm'), el('p', { class: 'oer' }, j >= 903 ? volk.leest : volk.oer(volk.leen.length)), el('p', { class: 'klein' }, j >= 903 ? 'Het sterretje kan eraf. Iemand heeft het wél gezegd.' : 'Het ene woord waar alle andere van afstammen, volgens de geleerden. Het sterretje betekent: door niemand ooit gehoord.' + (volk.leen.length && j < 880 ? ' Er zit een fout in. Dat komt door jouw gefluister.' : '')));
  const dw = volk.leef.map(d => T.verloop(d.bron, d.jaar, j, d.letter).length > 1 ? d : null).filter(Boolean).slice(0, 5), wt = T.wetten.filter(w => w.jaar <= j);
  if (wt.length) { k.push(el('h3', {}, 'Klankwetten')); wt.forEach(w => { const waar = volk.gewesten.filter((_, i) => i % 2 === w.gewest).map(g => g.naam); k.push(el('p', {}, el('b', {}, `${w.n} (${w.jaar}). `), w.u, w.gewest >= 0 && waar.length < volk.gewesten.length ? el('span', { class: 'klein' }, ` Alleen op ${waar.join(', ')}. Elders vindt men het aanstellerij.`) : null)); }); }
  if (dw.length) { k.push(el('h3', {}, 'Namen die versleten')); dw.forEach(d => k.push(keten(T.verloop(d.bron, d.jaar, j, d.letter)))); }
  if (volk.leen.length) { k.push(el('h3', {}, 'Uit de lucht gevallen')); volk.leen.forEach(l => { k.push(keten([{ v: l.bron, jaar: 'jij' }, ...T.verloop(l.vorm, l.jaar, j, volk.dorpen[l.dorp].letter)]), el('p', { class: 'klein' }, j - l.jaar > 24 ? `Betekent nu: ${l.bet}.` : 'Betekenis nog onbekend.')); }); }
  // aan de overkant zeggen ze het anders
  const wb = el('div'), zet = q => { const d = volk.leef.find(d => d.letter % 2 === q) || volk.leef[0], ander = volk.leef.find(e => e.letter % 2 !== q && Object.values(T.lex).some(w => T.nu(w, 0, j, e.letter) !== T.nu(w, 0, j, d.letter))); wb.replaceChildren(el('p', { class: 'klein' }, `Zoals men het zegt in ${volk.naam(d)}. Tik op een woord om het te horen.`), woordenrij(d), ander ? el('button', { type: 'button', class: 'steel', onclick: () => zet(1 - q) }, `Hoe klinkt het in ${volk.naam(ander)}?`) : ''); };
  if (volk.leef.length) { zet(volk.leef[0].letter % 2); k.push(el('h3', {}, 'Kleine woordenlijst'), wb); } vel('taal', ...k);
}
const zegt = (w, d) => { klank.start(); klank.los(w, 1.5, 120 + d.id * 37 % 90, .8); };
const woordenrij = (d, bij) => el('ul', { class: 'wb' }, ...Object.entries(volk.taal.lex).slice(-22).map(([n, w]) => { const v = volk.taal.nu(w, 0, volk.jaar, d.letter); return el('li', {}, el('button', { type: 'button', onclick: () => { zegt(v, d); bij && bij(v); } }, el('b', {}, v), ' ', el('i', {}, n))); }));
const keten = l => { const d = el('div', { class: 'keten' }); l.forEach((s, i) => { if (i) d.append(el('span', { 'aria-hidden': 'true' }, '→')); d.append(el('span', {}, el(i === l.length - 1 ? 'b' : 'span', {}, s.v), ' ', el('small', {}, String(s.jaar)))); }); return d; };
function zeepost() { const t = el('textarea', { 'aria-label': 'Een berichtje dat in zee mag', placeholder: 'Een appje, een boodschappenlijst, een briefje' }), f = el('form', { class: 'zeepost', onsubmit: e => { e.preventDefault(); if (!drijfgoed(t.value)) t.focus(); else if (!volk.drijf) sluit(); } }, el('h3', {}, 'Gooi iets in zee'), el('p', { class: 'klein' }, 'Het blijft op dit toestel en wordt niet bewaard. Alleen de letters die zij hebben, spoelen aan.'), t, el('button', { type: 'submit', class: 'steel' }, 'Laat maar drijven')); return f; }
function bladMuseum() {
  const j = volk.jaar, l = vondsten(volk).reverse(), z = el('div', { class: 'zaal' }), D = volk.dief, sok = sokkel(j);
  // de plank met alles wat jij aanraakte
  const A = Depot.aanrakingen(volk), plank = el('div', { class: 'plank', tabindex: 0, role: 'group', 'aria-label': 'Weerkamer' }), spoor = volk._veeg = volk._veeg || []; let aanw = null, veegT = 0;
  if (sok) { const c = el('canvas', { 'aria-hidden': 'true' }), b = el('b', {}, j >= 903 ? 'Nieuwste aanwinst' : 'Zonder titel'); if (j >= 903) { aanw = c; Depot.veeg(c, spoor); } else tekenSokkel(c, j); plank.append(el('figure', {}, c, el('figcaption', {}, b, el('span', { class: 'klein' }, j >= 903 ? spoor.length > 2 ? 'Vandaag gevonden op deze plank. Nog warm.' : 'Wordt vandaag verwacht. Ga gerust met uw vinger langs de plank.' : sok)))); }
  A.forEach(s => { const c = el('canvas', { 'aria-hidden': 'true' }); Depot.teken(c, s); plank.append(el('figure', {}, c, el('figcaption', {}, el('b', {}, s.n), el('span', { class: 'klein' }, `Jaar ${s.jaar}. ${s.f}`)))); });
  const raakt = e => { if (e.type === 'touchstart' || e.type === 'pointerdown') spoor.length = 0; const p = e.touches ? e.touches[0] : e; if (e.type === 'pointermove' && !e.buttons) return; spoor.push([p.clientX, p.clientY]); if (spoor.length > 160) spoor.shift(); if (aanw && spoor.length > 3 && performance.now() > veegT) { veegT = performance.now() + 60; Depot.veeg(aanw, spoor); aanw.nextSibling.lastChild.textContent = 'Vandaag gevonden op deze plank. Nog warm.'; } }; for (const t of ['touchstart', 'touchmove']) plank.addEventListener(t, raakt, { passive: true }); for (const t of ['pointerdown', 'pointermove']) plank.addEventListener(t, e => e.pointerType === 'mouse' && raakt(e));
  l.forEach(s => {
    const weg = D && D.stuk === s.n && !D.terug, c = el('canvas', { 'aria-hidden': 'true' }); if (weg) { tekenSokkel(c, 450); } else tekenStuk(c, s, volk); const oud = bordjes(s, volk), cap = el('figcaption', {}, el('b', {}, ...oud.slice(0, -1).concat(oud.length ? [s.n] : []).map(t => el('s', {}, t + ' ')), weg ? 'Hier lag: ' + s.n : oud.length ? oud[oud.length - 1] : s.n), el('span', { class: 'klein' }, weg ? 'Tijdelijk afwezig, zegt het bordje. Dat zegt het al even.' : `Jaar ${s.j}, ${s.m}${s.plek ? `, gevonden bij ${s.plek}` : ''}. ${uitleg(s, volk)}`));
    if (weg && j < 975) cap.append(el('button', { type: 'button', class: 'steel', onclick: () => { sluit(); ingreep({ type: 'terug', x: 0, y: 0 }); } }, 'Leg terug')); else if (!D && j < 960 && j > 200) cap.append(el('button', { type: 'button', class: 'steel', onclick: () => { sluit(); ingreep({ type: 'steel', stuk: s.n, x: 0, y: 0 }); } }, 'Neem mee'));
    z.append(el('figure', {}, c, cap)); });
  vel('museum', el('h2', {}, l.length ? `Museum met ${tel(l.length)} ${l.length === 1 ? 'vondst' : 'vondsten'}` : 'Het museum is nog leeg'), l.length ? null : el('p', {}, 'Er is nog niets oud genoeg.'), plank.children.length ? el('h3', {}, 'Weerkamer') : null, plank.children.length ? el('p', { class: 'klein' }, j >= 903 ? 'Vroeger: verschijnselen zonder oorzaak. De bordjes blijven hangen, uit piëteit.' : 'Verschijnselen zonder oorzaak.') : null, plank.children.length ? plank : null, l.length ? el('h3', {}, 'Grote zaal') : null, z, j > 20 && j < 880 && !volk.drijf ? zeepost() : null, schudVraag ? el('button', { type: 'button', class: 'steel', onclick: q => { const b = q.currentTarget; DeviceMotionEvent.requestPermission().catch(() => {}).then(() => { schudVraag = false; b.remove(); }); } }, 'Laat hen het voelen als je je telefoon schudt') : null);
}
// Wat gezegd is, is gezegd. Je kunt weggaan, maar het land blijft liggen.
function parkeer() { bewaarNu(); if (staat.nu && volk && volk.jaar < EINDE) staat.gesprek.push({ id: staat.nu.sinds, woord: volk.woord, antwoord: '', op: Date.now(), nu: staat.nu }); staat.nu = null; bewaar(); }
function gaTerug(i) { const g = staat.gesprek[i]; if (volk && volk.jaar < EINDE && staat.nu) parkeer(); staat.gesprek.splice(staat.gesprek.indexOf(g), 1); staat.nu = g.nu; bewaar(); sluit(); $('#zon').hidden = false; schep(g.woord, g.nu); }
function bladGesprek() {
  const k = [el('h2', {}, 'Het gesprek')], l = el('ol', { class: 'dialoog' }); staat.gesprek.forEach((g, i) => { l.append(el('li', {}, g.woord, el('small', {}, 'jij' + (gesleten(g.woord, g.woord, g.op || Date.now()) !== g.woord ? `. In zee staat inmiddels: ${gesleten(g.woord, g.woord, g.op)}` : '')))); if (!g.antwoord) { l.append(el('li', { class: 'zij wacht2' }, 'Hier wacht nog iemand.', el('small', {}, el('button', { type: 'button', class: 'steel', onclick: () => gaTerug(i) }, 'Ga terug naar dit land')))); return; } l.append(el('li', { class: 'zij' }, g.antwoord, el('small', {}, `zij, duizend jaar later`))); }); const nu = volk && volk.jaar < EINDE; if (nu) l.append(el('li', {}, volk.woord, el('small', {}, `jij, ${volk.jaar} jaar geleden`)));
  k.push(l); if (noord < 0) k.push(el('button', { type: 'button', class: 'vol', onclick: () => { sluit(); $('#slot').hidden = true; vlieg({ x: land.W / 2, z: (land.H + (beeld.cam.extra || 0) + noord) / 2, zoom: zoomMin(), draai: 0 }, 6); } }, 'Bekijk het hele gesprek van boven'));
  if (volk && volk.erf) k.push(el('p', { class: 'klein' }, `Uit eerdere landen meegenomen: ${[...volk.erf].join(', ')}. Bij elk gesprek komt er een letter bij, dus elk antwoord kan meer zeggen dan het vorige.`));
  if (nu) k.push(el('p', {}, volk.jaar < 903 ? 'Ze weten nog niet dat er iets gezegd is.' : 'Ze denken na over een antwoord.')); k.push(el('p', { class: 'klein' }, 'Een antwoord duurt ongeveer tien minuten kijken, korter als je de eeuwen laat gaan, en als je de app dichtdoet leven ze gewoon door. Alleen met de grote ontdekking, rond 903, wachten ze tot je er bent.')); 
  if (nu) { let zeker = false; const b = el('button', { type: 'button', class: 'vol' }, 'Verlaat dit land en zeg iets anders'); b.onclick = () => { if (!zeker) { zeker = true; b.textContent = 'Ga maar. Ze wachten hier op je'; return; } parkeer(); begin(); }; k.push(b); } vel('gesprek', ...k);
}
function toonDorp(d) { deed('tik');
  const j = volk.jaar, T = volk.taal, n = volk.naam(d), v = T.verloop(d.bron, d.jaar, j, d.letter), inp = el('input', { type: 'text', maxlength: 28, placeholder: 'een woord', 'aria-label': 'Fluister een woord', autocapitalize: 'none', autocomplete: 'off' });
  const aan = j > 5 && j < 957 ? el('button', { type: 'button', class: 'steel', onclick: () => { const p = bouw.plekken(d)[0]; if (p) klop.klop({ d, p }, tijd); } }, 'Klop aan. Een ritme mag ook.') : null;
  const f = el('form', { class: 'fluister', onsubmit: e => { e.preventDefault(); const w = inp.value.trim().toLowerCase(); if (kaal(w).length < 2) return; if (NOOD.test(kaal(w))) { const n = $('#nood').cloneNode(true); n.id = ''; n.className = 'nood'; n.hidden = false; f.replaceWith(n); return; } if ([GEWELD, THUIS, LIGGEN].some(x => x.test(kaal(w)))) { sluit(); return; } inp.blur(); sluit(); ingreep({ type: 'fluister', x: d.x, y: d.y, woord: w }); } }, inp, el('button', { type: 'submit' }, 'Fluister'));
  vel('dorp', el('h2', {}, n), el('p', { class: 'klein' }, `Op ${volk.gewest(d).naam}, gesticht in het jaar ${d.jaar}. ${Math.round(d.inw)} inwoners. ${TREK[aard(volk.gewest(d).letter)]}`), el('div', { class: 'keten' }, el('b', {}, d.va), el('small', {}, `"${d.a}"`), el('span', {}, '+'), el('b', {}, d.vb), el('small', {}, `"${d.b}"`)), v.length > 1 ? keten(v) : null, j - d.jaar > 60 ? el('p', { class: 'klein' }, `De bewoners zelf zweren dat het iets met "${T.volks(d, j)}" te maken heeft.`) : null,
    j < 903 ? el('div', {}, el('h3', {}, 'Wat men hier denkt dat het land is'), el('p', {}, `"${d.denk}"`)) : null, j < 975 ? el('div', {}, el('h3', {}, 'Fluister iets'), el('p', { class: 'klein' }, 'Jouw woorden horen ze vaag. Hun eigen woorden verstaan ze.'), f, el('details', { class: 'opvang' }, el('summary', {}, `Woorden die je in ${n} opvangt`), woordenrij(d, w => { const a = inp.value.trim().split(/\s+/).filter(Boolean); inp.value = [...(a.length > 2 ? [] : a), w].join(' '); })),el('button', { type: 'button', class: 'steel', onclick: () => { sluit(); ingreep({ type: 'regen', x: d.x, y: d.y, duur: 1 }); } }, 'Of laat het hier even regenen')) : null,
    aan, el('h3', {}, 'Uit de kroniek'), lijst(volk.kroniek.filter(k => k.dorp === d.id).slice(-8).reverse()));
}

// ---------- namen op het land ----------
// de boot die er al was, en de letters die een naam worden
const dobber = new Dobber(); let naamdoop = null, hervat = null, dobT = 0;
function vooraf(W, H) {
  const dt = Math.min(.2, Math.max(0, tijd - dobT)); dobT = tijd; if (fase === 'laden' || brief || !land && fase === 'leven' || fase === 'leven' && !(volk.jaar < 1 && beeld.cam.zoom < .3)) { if (fase === 'leven') dobber.weg(); naamdoop = null; return; }
  let doel = null; const L = beeld.L || {}; if (fase === 'leven' && mensen.aan) doel = beeld.projecteer(mensen.aan.boot[0], 0, mensen.aan.boot[1]); else if (typLetters && typLetters.length) { const l = typLetters[typLetters.length - 1]; doel = beeld.projecteer(l.cx, 0, l.cy + typKorps * .5); if (doel) doel = [klem(doel[0] - W * .04, 50, W - 50), doel[1]]; }
  if (fase === 'leven' && (dobber.x === null)) return; dobber.stap(dt, tijd, W, H, doel, rustig); dobber.teken(ng, tijd, W, fase === 'leven' ? klem(1 - beeld.cam.zoom / .22, 0, 1) : 1);
  if (naamdoop && fase === 'leven') { const q = (tijd - naamdoop.t) / 3.1, d = naamdoop.d, p = beeld.projecteer(d.x, beeld.hoogte(d.x, d.y), d.y); if (q > 1.05 || !p) naamdoop = null; else doop(ng, q, naamdoop.naam, naamdoop.bron.map(b => b && beeld.projecteer(b[0], beeld.hoogte(b[0], b[1]), b[1])), [p[0], p[1] - 26], W); }
}
function namen() {
  const d = nc._d, W = nc.width / d, H = nc.height / d; ng.setTransform(d, 0, 0, d, 0, 0); ng.clearRect(0, 0, W, H); vooraf(W, H); if (!volk || fase !== 'leven' || antw) return; const z = beeld.cam.zoom, bezet = [], nacht = beeld.nacht > .5; ng.textAlign = 'center'; ng.lineJoin = 'round';
  const zet = (t, x, y, f, a, k, spatie = 0) => { if (a <= .02) return; ng.font = f; ng.letterSpacing = spatie + 'px'; const w = ng.measureText(t).width / 2 + 5, h = 12; if (x < w || x > W - w || y < 14 || y > H - 80) return; if (bezet.some(b => Math.abs(b[0] - x) < b[2] + w && Math.abs(b[1] - y) < b[3] + h)) return; bezet.push([x, y, w, h]); ng.globalAlpha = a; ng.lineWidth = 4; ng.strokeStyle = nacht ? 'rgba(18,20,50,.85)' : 'rgba(255,250,236,.82)'; ng.strokeText(t, x, y); ng.fillStyle = k; ng.fillText(t, x, y); };
  const rmp = (v, a, b) => klem((v - a) / (b - a), 0, 1), ink = nacht ? '#ffe9c4' : '#2c2748';
  for (const v of volk.leef) { const p = beeld.projecteer(v.x, beeld.hoogte(v.x, v.y), v.y); if (!p) continue; const gr = klem(13 + v.inw / 260 + z * 3, 13, 20), a = rmp(z, .16, .28) * klem(1.7 - p[2] / (beeld.afst * 2.2), 0, 1); zet(volk.naam(v), p[0], p[1] - 14 - z * 10, `${v.inw > 700 ? 700 : 400} ${gr}px "Averia Serif Libre"`, a, ink); }
  if (volk.jaar > 40) for (const t of volk.toppen) { if (!volk.leef.some(q => q.letter === t.letter)) continue; const p = beeld.projecteer(t.x, beeld.hoogte(t.x, t.y), t.y); if (p) zet('▲ ' + t.naam, p[0], p[1] - 8, 'italic 400 14px "Averia Serif Libre"', rmp(z, .3, .45) * .9 * klem(1.6 - p[2] / (beeld.afst * 2.2), 0, 1), nacht ? '#c9c4ea' : '#6b4a3a'); }
  for (const t of volk.zeeen) { const p = beeld.projecteer(t.x, 0, t.y); if (p) zet(t.naam, p[0], p[1], 'italic 400 16px "Averia Serif Libre"', rmp(z, .22, .34), nacht ? '#9fc3e6' : '#23566f', 2); }
  if (wijst && !wijst.weg) { const p = beeld.projecteer(wijst.x, beeld.hoogte(wijst.x, wijst.y), wijst.y); if (p) { const q = 15 + 3 * Math.sin(tijd * 4); ng.globalAlpha = 1; ng.lineWidth = 5; ng.strokeStyle = 'rgba(44,39,72,.55)'; ng.beginPath(); ng.arc(p[0], p[1], q, 0, 7); ng.stroke(); ng.lineWidth = 2.5; ng.strokeStyle = '#ffd98c'; ng.stroke(); } }
  ng.globalAlpha = 1;
}

// 's Nachts volgen de vissers de vis. Alleen van recht boven zie je dat de vis kan spellen.
let schrift = null;
function nachtschrift(boten, vk) {
  const mag = beeld.nacht > .5 && !antw && volk.jaar > 230 && volk.jaar < 903; if (!mag) { schrift = null; return; }
  if (!schrift) { const k = volk.antwoord.kandidaten.filter(q => (q.t || q) !== volk.antwoord.tekst), t = k.length ? k[Math.floor(volk.jaar / 40) % k.length] : volk.lexNu(volk.leef[0].letter).maan; schrift = { ...vloot(land, volk, t, zetWoord, .5), t0: tijd }; }
  const t = tijd - schrift.t0; for (const b of schrift.boten) { const q = klem((t - b.t * 2) / 14, 0, 1), e = zacht(q); if (!q) continue; const x = b.x + (b.X - b.x) * e + Math.sin(tijd * .3 + b.f) * .8, y = b.y + (b.Y - b.y) * e + Math.cos(tijd * .27 + b.f) * .8; if (beeld.hoogte(x, y) > 0) continue; boten.push(x, y, land.haal * .06, b.f, 1, 1, 1, 2); vk.push(x, land.haal * .06, y, land.haal * .26, 1, .7, .36, .6 * beeld.nacht); }
}

// De letter zakt onder je vinger weg. Er blijft een lichte plek in het water.
function zinkend() {
  const z = volk.zonk, f = zacht(klem((tijd - zinkT) / 9, 0, 1)), T = beeld.tex; zinkend.n = (zinkend.n || 0) + 1; if (f < 1 && zinkend.n % 3) return; if (!z.doel) z.doel = z.cel.map(i => land.tex[i * 4]);
  if (T === land.tex) beeld.tex = Float32Array.from(land.tex); const B = beeld.tex; z.cel.forEach((i, n) => { for (let q = 0; q < 2; q++) { const h = z.oud[n * 3 + q]; B[i * 4 + q] = f >= 1 ? z.doel[n] : h * (1 - f) + (z.doel[n] - h * .35 * Math.sin(f * 3.14)) * f; } B[i * 4 + 2] = z.oud[n * 3 + 2] * (1 - f); }); if (f >= 1) { beeld.tex = land.tex; zinkT = null; } beeld.land({ ...land, tex: beeld.tex });
}

// ---------- beeldlus ----------
const zacht = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let raakT = 0; for (const t of ['pointerdown', 'wheel', 'keydown']) addEventListener(t, () => { raakT = tijd; }, { capture: true, passive: true });
const kadert = () => !TEST && raakT > 0 && tijd - raakT < 7; // jij bent zelf aan het kijken: dan blijft de camera van jou
let stappen = 0; const tel60 = { som: 0, n: 0 }, windstil = () => !TEST && !snel && fase === 'leven' && !toneel && !antw && tijd - raakT > 150 && raakT > 0; // na lange rust: minder beelden, zuiniger
let traag = 16, traagSinds = 0, stapVan = 0; // helpt een grover beeld niet (toestel op 30 beelden), dan terug naar scherp en ermee ophouden
function beeldje(nu) {
  if (!TEST) requestAnimationFrame(beeldje);
  if (adem) ademen(); const druk = vlucht || vingers.size || bui || snel || fase === 'begin' && (rijs < .98 || invoer.value) || antw && !antw.klaar || zinkT !== null, wil = TEST || druk ? 0 : open || !$('#kaartje').hidden ? 160 : windstil() ? mensen && mensen.stok.s ? 40 : 62 : 31; if (nu - vorig < wil) return;
  if (druk && !snel && nu - vorig < 200) { tel60.som += nu - vorig; if (++tel60.n > 400) { tel60.som /= 2; tel60.n /= 2; } }
  if (druk && !TEST) { const f = nu - vorig; traag = traag * .95 + Math.min(80, f) * .05; if (traag > 30 && fijnheid > .5 && nu - traagSinds > 2500) { if (stapVan && ++stappen >= 2 && traag > stapVan * .9) { fijnheid = Math.min(1, fijnheid / .82 / .82); traagSinds = 1 / 0; } else { stapVan = stapVan || traag; fijnheid *= .82; traagSinds = nu; } traag = 16; maat(); } }
  const dt = Math.min(TEST ? .4 : .17, (nu - vorig) / 1000); vorig = nu; tijd += dt;
  if (vlucht) { vlucht.t += dt; const t = klem(vlucht.t / vlucht.duur, 0, 1); if (vlucht.t > 0) { const e = zacht(t), c = beeld.cam, a = vlucht.van, b = vlucht.doel; for (const k of ['x', 'z', 'draai', 'extra']) c[k] = (a[k] || 0) * (1 - e) + (b[k] || 0) * e; const boog = Math.sin(t * Math.PI) * Math.min(.16, Math.hypot(a.x - b.x, a.z - b.z) / (beeld.W * 4)); c.zoom = klem(a.zoom * (1 - e) + b.zoom * e - (vlucht.duur > 1 ? boog : 0), Math.min(0, a.zoom, b.zoom), 1.35); } if (t >= 1) vlucht = null; }
  rijs += (1 - rijs) * Math.min(1, dt * (fase === 'begin' ? 5 : 1.1)); beeld.rijs = rijs; beeld.nacht += ((fase === 'begin' || fase === 'schepping' ? 0 : nachtDoel) - beeld.nacht) * Math.min(1, dt * (TEST ? 3 : .9));
  if (fase === 'leven' || fase === 'brief') {
    loop(dt); beeld.oud = klem(volk.jaar / 1100, 0, .92); beeld.dag = klem(volk.jaar / 960, 0, .985); beeld.goud = (beeld.goud || 0) + ((toneel && toneel.s ? 1 : volk.jaar >= 903 && volk.jaar < 916 ? .55 : 0) - (beeld.goud || 0)) * Math.min(1, dt * .5);
    // laat je het los, dan loopt de camera zelf langzaam verder
    if (!vlucht && !toneel && !antw && !open && !bui && !adem && !vingers.size && !rustig && !TEST && beeld.cam.zoom > .3 && tijd - raakT > 18 && !windstil()) beeld.cam.draai += dt * .014 * Math.min(1, (tijd - raakT - 18) / 6) * (mensen.stok.s ? 0 : Math.max(0, Math.min(1, (150 - tijd + raakT) / 20))) * (volk.woord.length % 2 ? 1 : -1); if (volk.jaar >= 972 && !nachtDoel) zonneschijn();
    if (zang) { const q = (tijd - zang.t) / zang.d; beeld.zing = [zang.x, zang.y, q * .75, q < 1 ? Math.sin(q * 3.14) : 0]; }
    if (bui) zwaar(); else mensen.bang = null;
    { const s = klop.stoot(tijd); if (s || canvas._s) { canvas._s = s; canvas.style.transform = s && !rustig ? `translateY(${-s * 7}px) scale(${1 + s * .012})` : ''; } } if (zinkT !== null) zinkend();
    if (bui) { const p = beeld.raak(...bui.sp); if (p) { bui.p[0] += (p[0] - bui.p[0]) * .12; bui.p[1] += (p[1] - bui.p[1]) * .12; } } const st = beeld.bui; if (bui) { st[0] = bui.p[0]; st[1] = bui.p[1]; } st[2] = land.haal * .95; st[3] += ((bui ? 1 : 0) - st[3]) * Math.min(1, dt * 5);
    const { boten, lichten } = bouw.varen(tijd, beeld), vk = beeld.nacht > .3 ? lichten.map((v, i) => i % 8 === 7 ? v * beeld.nacht : v) : [];
    nachtschrift(boten, vk); if (waak) waken(vk); { const k = mensen.stok.s ? "1" : ""; if (body.dataset.stok !== k) body.dataset.stok = k; } mensen.rust = !open && !toneel && !antw && !snel && !vlucht && !bui && raakT > 0 && tijd - raakT > (TEST ? 1e9 : 60) || mensen.rustTest; mensen.erbij = L => klop.loop(tijd, vk, L); if (toneel) speel(); boten.push(...mensen.toon(tijd, dt, beeld, !!toneel || tijd < stilTot)); if (toneel && toneel.s >= 2) { const t = tijd - toneel.t; mensen.punten(beeld, klem((t - 8) / 4, 0, 1) * klem((29 - t) / 3, 0, 1), vk); }
    if (antw) { const t = tijd - antw.t0; for (const b of antw.boten) { const q = klem((t - b.t - 1.5) / b.d, 0, 1), e = zacht(q), n = Math.sin(e * 3.14159) * b.k; if (t < b.t + 1.5) continue; const x = b.x + (b.X - b.x) * e + n, y = b.y + (b.Y - b.y) * e + Math.sin(tijd * .8 + b.f) * .25, h = Math.max(0, beeld.hoogte(x, y)) + land.haal * .06; boten.push(x, y, land.haal * .05, b.f, 1, 1, 1, 3); vk.push(x, h, y, land.haal * (.34 + .05 * Math.sin(tijd * 5 + b.f * 9)), 1, .66, .28, .85 * klem((t - b.t - 1.5) * 1.3, 0, 1) * (antw.wek ? klem((tijd - antw.wek - b.op) * 1.6, 0, 1) : 1)); } }
    if (volk.schaars && !antw) for (let i = 7; i < vk.length; i += 8) vk[i] *= .3; beeld.zet('boot', boten); beeld.zetVonken(vk); bootNu = boten; if (bouw.schapen !== kudde.bron) { kudde.bron = bouw.schapen; kudde.zet(bouw.schapen); } if (beeld.cam.zoom > .3) beeld.zet('schaap', kudde.data(tijd, dt, (x, y) => beeld.hoogte(x, y))); if (beeld.plons && (beeld.plons[2] += dt * .5) > 1) beeld.plons = null; if (kudde.tot && volk.jaar > kudde.tot) { kudde.tot = 0; kudde.vrij(); }
    if (lamp && !lamp.weg) { const q = Math.sin(tijd * 2.6); vk.push(lamp.x + q * land.haal * .035, beeld.hoogte(lamp.x, lamp.y) + land.haal * (.13 - Math.abs(q) * .02), lamp.y, land.haal * .3, 1, .7, .3, .95); beeld.zetVonken(vk); }
    if (volk.perken) klank.T = volk.perken; klank.stand.jaar = antw ? 1000 : volk.jaar; klank.stand.snel = snel;
    if (!toneel) kalender(); if (tijd > (loop.k || 0)) { loop.k = tijd + .4; schil(); const c = beeld.cam, D = volk.leef.map(d => [Math.hypot(d.x - c.x, d.y - c.z), d]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(a => volk.naam(a[1])); klank.weg = volk.zonk ? volk.zonk.k : -1; klank.zet({ zoom: c.zoom, nacht: beeld.nacht > .5, namen: D, woorden: Object.values(volk.taal.lex).slice(-22) }); }
    if (volk.jaar >= 90 && omhoog !== 2 && omhoog === 1) { omhoog = 2; zonneschijn(); }
    if (regelMin > 0) regelMin -= dt; toonStraks(); voor.loop(tijd); if (regelTijd > 0 && (regelTijd -= dt) <= 0) regel('');
    // één keer omhoog, zodat je weet waar je naar zat te kijken
    if (volk.jaar >= 33 && omhoog === null && !vlucht && !snel && !open && !toneel) { omhoog = 1; if (volk.jaar < 40 && !rustig && !TEST && beeld.cam.zoom > .3 && tijd - raakT > 6) { const c = { x: beeld.cam.x, z: beeld.cam.z, zoom: beeld.cam.zoom, draai: beeld.cam.draai }; vlieg({ x: land.W / 2, z: land.H / 2, zoom: 0, draai: 0 }, 5); omhoog = { t: tijd + 11, c }; } }
    if (omhoog && omhoog.t && tijd > omhoog.t) { if (raakT < omhoog.t - 11 && !open && !snel && beeld.cam.zoom < .1) vlieg(omhoog.c, 5); omhoog = 1; }
  }
  beeld.voetMax = antw && !$('#slot').hidden ? .84 : .72; voetDoel = open && !breed() ? $('#balk').offsetHeight + $('#blad').offsetHeight - 6 : fase === 'begin' || fase === 'laden' ? 0 : antw && !$('#slot').hidden ? $('#slot').offsetHeight + (fase === 'brief' ? 44 : $('#balk').offsetHeight + 18) : $('#balk').offsetHeight + (innerWidth < 820 ? $('#regel').classList.contains('aan') ? $('#regel').offsetHeight + 12 : 60 : 0); beeld.voetPx = (beeld.voetPx || 0) + (voetDoel - (beeld.voetPx || 0)) * Math.min(1, dt * 2);
  const zijDoel = open && innerWidth >= 820 ? $('#blad').offsetWidth + 20 : 0; beeld.zijPx = (beeld.zijPx || 0) + (zijDoel - (beeld.zijPx || 0)) * Math.min(1, dt * 4); if (beving) { beving = Math.max(0, beving - dt * .8); beeld.beef[3] = beving * beving; }
  if (!donker.aan) { beeld.teken(tijd); namen(); } if (TEST && !window.__stil) requestAnimationFrame(beeldje);
}

// Verlies van de grafische kaart: alles staat al opgeslagen, dus gewoon opnieuw openen.
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (fase === 'leven' && volk && !toneel && volk.jaar > 30 && volk.jaar < 965) ingreep({ type: 'knipper' }); bewaarNu(); }); canvas.addEventListener('webglcontextrestored', () => location.reload());

// Jouw batterij is hun lampolie.
if (navigator.getBattery) navigator.getBattery().then(b => {
  const kijk = () => { if (!volk || fase !== 'leven' || volk.jaar < 60 || volk.jaar > 940) return; const I = staat.nu.ingrepen; if (b.level < .2 && !b.charging && !volk.schaars) ingreep({ type: 'olie', x: 0, y: 0 }); else if (b.charging && volk.schaars) ingreep({ type: 'dageraad', x: 0, y: 0 }); };
  b.addEventListener('levelchange', kijk); b.addEventListener('chargingchange', kijk); setInterval(kijk, 2e4);
}).catch(() => {});

// ---------- start ----------
(async () => {
  await Promise.all(['400 20px "Averia Serif Libre"', '700 20px "Averia Serif Libre"', 'italic 400 20px "Averia Serif Libre"', '400 16px "Averia Sans Libre"'].map(f => document.fonts.load(f))).catch(() => {});
  geluidknop(); const w = param.get('woord'), post = Brief.lees(location.hash); if (post) { typ(); requestAnimationFrame(beeldje); await toonBrief(post); } else if (staat.nu && staat.nu.jaar >= 0 && !w) { typ(); requestAnimationFrame(beeldje); await schep(staat.nu.woord, staat.nu); } else { begin(w ? schoon(w) : ''); requestAnimationFrame(beeldje); }
  if ('serviceWorker' in navigator && !TEST) { // een nieuwe versie komt pas aan land als er niemand halverwege een woord is
    const had = !!navigator.serviceWorker.controller, vrij = () => fase === 'begin' && !invoer.value; let om = false; navigator.serviceWorker.register('sw.js').then(g => { const nu = () => g.waiting && had && vrij() && g.waiting.postMessage('nu'); nu(); g.onupdatefound = () => { const w = g.installing; w && (w.onstatechange = () => w.state === 'installed' && nu()); }; }).catch(() => {}); navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !om && vrij()) { om = true; location.reload(); } });
  }
  if (!TEST && 'caches' in window) opHetStrand().then(t => { briefje = t; if (param.has('strand')) history.replaceState(null, '', location.pathname); });
})();
if (TEST) window.__klok = () => tijd; if (TEST) window.__app = { get waak() { return waak; }, get vingers() { return vingers; }, opPlek, beeldje, klop, get bouw() { return bouw; }, doopTest(q) { const o = naamdoop || window.__nd; window.__nd = o; vlieg({}, 9, 99); beeld.cam.zoom = 0; beeld.cam.draai = 0; beeld.cam.x = land.W / 2; beeld.cam.z = land.H / 2; naamdoop = { ...o, t: tijd - q * 3.1 }; }, kudde, get mensen() { return mensen; }, lees() { lezing(volk.kroniek.find(k => k.soort === 'lezing') || volk.kroniek[0]); }, get toneel() { return toneel; }, get volk() { return volk; }, get land() { return land; }, get antw() { return antw; }, beeld, vlieg, toonBlad, toonDorp, ingreep, sluit, spring(j) { volk.tot(j); if (volk.vormen.anders) { bouw = new Bebouwing(volk); mensen = new Mensen(volk, bouw); beeld.land(land); } teller = volk.kroniek.length; regel(''); bouw.werkBij(beeld); jaartal(); if (volk.jaar >= EINDE) eindig(false); }, nacht(v) { zonHand = v; zonneschijn(); beeld.nacht = v; }, staat };
