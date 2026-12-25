// Drijfgoed: een berichtje van jou spoelt aan. Alleen hun letters overleven de zee. Het bericht zelf wordt nergens bewaard.
import { kaal, hoofd } from './taal.js';
import { toeval } from './toeval.js';
const LADE = 'strand-abracadabra';
export async function opHetStrand() { try { const c = await caches.open(LADE), r = await c.match('briefje'); if (!r) return ''; const t = await r.text(); await c.delete('briefje'); return t.slice(0, 4000); } catch { return ''; } }
// Wat blijft er over? Woorden verliezen elke letter die men op de eilanden niet heeft.
export function resten(tekst, letters) {
  const L = new Set(letters.map(l => kaal(l)[0])), al = new Set(), u = []; for (const w of tekst.replace(/https?:\S+/g, ' ').split(/[^\p{L}]+/u)) { const k = [...kaal(w)].filter(c => L.has(c)).join(''); if (k.length < 2 || k.length > 9 || al.has(k) || /^(de|het|een|en|of|is|te|er|in|op|van|ik|je|we|dat|die|met|aan|om|at|ee|nn)$/.test(k)) continue; al.add(k); u.push([k, k.length / Math.max(1, kaal(w).length)]); } return u.map((x, i) => [...x, i]).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, 5).sort((a, b) => a[2] - b[2]).map(x => x[0]);
}
export function spoelaan(v, i, r) {
  if (v.drijf || !i.r.length) return; const d = v.leef[r.int(v.leef.length)]; v.drijf = { r: i.r, jaar: v.jaar, d: d.id }; const t = i.r.join(' · ');
  v.meld('drijf', `Bij ${v.naam(d)} spoelt een vel aan, helemaal doorweekt. Het meeste is eraf gespoeld. Er staat nog: ${t}. Niemand heeft het geschreven, dat is nagevraagd.`, 4, d, { kant: 'Waren dit úw boodschappen?', op: [d.x, d.y] });
}
export function drijfstap(v, j) {
  const D = v.drijf; if (!D) return; const d = v.dorpen[D.d] && !v.dorpen[D.d].weg ? v.dorpen[D.d] : v.leef[0], n = v.naam(d), p = () => v.taal.persoon(toeval(`drijf${v.zaad}${j}`)), w = D.r, een = w[0], twee = w[1] || w[0], laat = w.at(-1), na = j - D.jaar;
  if (na === 12) v.meld('drijf', `Het vel is droog. ${p()} denkt dat het een recept is. De buurman denkt een routebeschrijving. Ze koken er een dag op en lopen er daarna achteraan. Beide keren komen ze ergens uit.`, 2, d);
  if (na === 55) v.meld('drijf', w.length > 1 ? `In ${n} bestaat nu een vereniging die zich afvraagt waarom ${twee} ná ${een} komt. Er zijn al twee stromingen. De ene vindt het logisch.` : `In ${n} bestaat nu een vereniging die zich afvraagt wat er vóór ${een} stond. Er zijn al twee stromingen.`, 2, d);
  if (na === 140) v.meld('drijf', `"${hoofd(een)}, ${laat}," zeggen moeders in ${n} als ze de deur uitgaan. Het betekent ongeveer: vergeet niets. Niemand weet meer waarom.`, 3, d);
  if (na === 260) v.meld('drijf', `Van het vel is alleen een hoekje over. Het ligt in een doosje met watten. Het doosje is inmiddels ook oud.`, 2, d);
  if (j === 911 && na > 14) v.meld('drijf', `Het hoekje is opnieuw bekeken, nu men beter leest. ${p()} denkt dat het gewoon een briefje was, van iemand die iets niet wilde vergeten. Het doosje krijgt nieuwe watten. "Juist dan," zegt ${p().split(' ')[0]}.`, 3, d);
}
