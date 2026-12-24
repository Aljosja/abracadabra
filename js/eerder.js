// Zeg je een woord dat je al eens zei, dan komt er geen nieuw land. Het lag er nog.
import { kaal, Taal, hoofd } from './taal.js';
import { toeval } from './toeval.js';
export function zoek(gesprekken, woord) { // hoe vaak, wanneer het laatst, en wat ze toen antwoordden
  const l = gesprekken.flat().filter(g => g && g.antwoord && kaal(g.woord) === kaal(woord)); if (!l.length) return null; const g = l.sort((a, b) => a.op - b.op)[l.length - 1]; return { n: l.length, antwoord: g.antwoord, dagen: Math.max(0, Math.round((Date.now() - g.op) / 864e5)) };
}
// Zee en tijd hebben eraan gezeten: de kust is afgekalfd, de toppen zijn lager.
export function verweer(L, e, woord) {
  if (!e) return; const { W, H, tex, gewest, haal } = L, r = toeval(`verweer${woord}${e.n}`), kracht = Math.min(1, .45 + e.n * .15 + e.dagen / 200), G = 9, gx = Math.ceil(W / G) + 2, ruis = Float32Array.from({ length: gx * (Math.ceil(H / G) + 2) }, () => r());
  const N = (x, y) => { const a = x / G, b = y / G, i = a | 0, j = b | 0, u = a - i, v = b - j, q = (m, n) => ruis[(j + n) * gx + i + m]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (tex[i] <= 0) continue; const h = tex[i] * (1 - .3 * kracht) + (tex[i + 1] - tex[i]) * .25 - Math.max(0, N(x, y) - .42) * haal * .16 * kracht; const m = Math.abs(h) < .02 ? -.02 : h; tex[i] = m; tex[i + 1] = Math.min(tex[i + 1], m > 0 ? tex[i + 1] * (1 - .2 * kracht) : m); if (m <= 0) { gewest[y * W + x] = -1; tex[i + 2] = 0; } }
  const land = (x, y) => tex[((y | 0) * W + (x | 0)) * 4] > .25, P = L.plekken.filter(p => land(p.x, p.y)), hoog = (x, y) => tex[((y | 0) * W + (x | 0)) * 4];
  for (const k of new Set(L.plekken.map(p => p.letter))) if (!P.some(p => p.letter === k)) { // geen eiland raakt onbewoonbaar: schuif de beste plek naar het droge
    const eigen = L.plekken.filter(p => p.letter === k); let b = null, bd = 1e9; for (let y = 1; y < H - 1; y += 2) for (let x = 1; x < W - 1; x += 2) if (gewest[y * W + x] === k && hoog(x, y) > .25) { const d = Math.hypot(x - eigen[0].x, y - eigen[0].y); if (d < bd) { bd = d; b = [x, y]; } } if (b) P.push({ ...eigen[0], x: b[0], y: b[1] });
  }
  if (P.length >= 3 && P.some(p => p.kust)) L.plekken = P; L.bomen = L.bomen.filter(b => land(b[0], b[1]));
}
export function ruines(v) { if (!v.eerder) return []; const u = [], n = Math.max(2, 9 - v.jaar / 110 | 0), h = v.land.haal; for (const p of v.land.plekken) { const r = toeval(`ruine${p.x | 0}${p.y | 0}`); if (r() < .2 || v.leef.some(d => Math.hypot(d.x - p.x, d.y - p.y) < h * .45)) continue; for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * h * .3, x = p.x + Math.cos(a) * q, y = p.y + Math.sin(a) * q; if (v.land.tex[((y | 0) * v.land.W + (x | 0)) * 4] > .3) u.push(x, y, h * (.075 + r() * .03), r() * 6.28, 1.05, 1.02, 1.04, 0); } } return u; }
export function verhaal(v, j, r) {
  const e = v.eerder; if (!e) return; const d = v.leef[0], n = d && v.naam(d), p = () => v.taal.persoon(r), lang = e.dagen > 300 ? 'heel lang' : e.dagen > 20 ? 'lang' : 'nog niet zo lang', mag = [...kaal(e.antwoord)].filter(c => v.taal.letters.includes(c)).join('').slice(0, 9);
  if (j === 6) v.meld('eerder', `Er staan hier al muren. Geen daken, geen mensen. Op een drempel ligt een kinderschoen. "Er is iemand geweest," zegt ${p()}. Ze zetten hun hutten er netjes naast.`, 3, d, { kant: 'U had dit al eens gezegd.' });
  if (j === 31) v.meld('eerder', `Aan de rand van ${n} komt een plank uit de grond met letters erop: “${e.antwoord}”. Men houdt het voor een plaatsnaam.`, 3, d, { kant: 'Het was geen plaatsnaam. Het was een antwoord.' });
  if (j === 33 && mag.length > 1 && v.leef.length > 0) { const q = v.leef[v.leef.length - 1]; q.bron = mag; v._ns = ''; v.meld('eerder', `Voortaan heet het dorp ernaar: ${v.naam(q)}. Niemand weet wat het betekent, maar het klinkt alsof het ergens op slaat.`, 2, q); }
  if (j === 260) v.meld('eerder', `Onder de oude muren ligt nog een muur. Daaronder ook. ${p()} graaft tot het water komt en telt ${e.n > 1 ? `${e.n + 1} lagen` : 'twee lagen'}. "Wij zijn niet de eersten," staat in het verslag, en het wordt doorgestreept door de raad.`, 2);
  if (j === 618) v.meld('eerder', `In een ruïne vindt een kind een lantaarn van blik. Er zit nog een restje olie in. Hij brandt meteen.`, 2, null, { kant: 'Die hadden ze voor u aangestoken.' });
  if (j === 908) v.meld('eerder', `Nu ze het kunnen lezen, begrijpen ze ook de muren. Dit woord is al eens gezegd, ${lang} geleden. "Dan was het geen vergissing," zegt ${v.geleerden[5]}. "Dan meende u het."`, 3);
}
// Je zei het woord nog eens terwijl zij er nog op woonden.
export function herhaald(v, r) {
  const n = v.herhaald = (v.herhaald || 0) + 1, d = v.leef[r.int(v.leef.length)], w = d ? v.naam(d) : 'het hele land'; const t = n > 1 ? `Alweer. In ${w} zet men er de klok op gelijk.` : `Een ochtend dat alles even trilt, zachtjes, van strand tot strand. In ${w} zweert ${v.taal.persoon(r)} dat het geen onweer was. "Het werd nog eens gezegd," staat in het logboek. "Harder, menen sommigen."`;
  v.meld('herhaal', t, 3, d, { kant: 'U was ons even kwijt. Dat geeft niet. U zei precies hetzelfde.' });
}
// Woorden in zee slijten door, op jouw kalender.
export function gesleten(woord, tekst, op) { const weken = (Date.now() - op) / 6048e5; if (weken < 2) return tekst; const T = new Taal(woord), jaar = Math.min(900, 60 + weken * 22), u = tekst.split(' ').map(w => { const n = T.nu(kaal(w), 0, jaar, 0); return n.length > 1 ? n : w; }).join(' '); return u; }
