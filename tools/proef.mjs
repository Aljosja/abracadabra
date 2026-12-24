// Snelle proef zonder beeld: node tools/proef.mjs. Speelt veel woorden en ingrepen door en bewaakt de ijzeren regels.
import { Volk } from '../js/volk.js'; import { kaal } from '../js/taal.js'; import { vondsten, uitleg, bordjes } from '../js/museum.js'; import { antwoorden } from '../js/antwoord.js';
export function namaakland(w) {
  const ls = [...w], W = ls.length * 40, H = 40, gewest = new Int8Array(W * H), tex = new Float32Array(W * H * 4).fill(3); for (let i = 0; i < W * H; i++) gewest[i] = Math.floor((i % W) / 40);
  return { W, H, tex, gewest, haal: 20, bomen: [], letters: ls.map((l, k) => ({ l, k, cx: k * 40 + 20, cy: 20, x0: k * 40, x1: k * 40 + 38, top: { x: k * 40 + 20, y: 20, h: 9 }, opp: 500 })), plekken: ls.flatMap((_, k) => [0, 1, 2, 3].map(q => ({ x: k * 40 + 5 + q * 9, y: 10 + q * 5, letter: k, kust: true, rivier: q % 2 === 0, s: 1 }))).slice(0, 40), zeeen: [{ x: 5, y: 5, opp: 99, letter: 0 }] };
}
let fout = 0; const nee = (c, t) => { if (!c) { fout++; console.log('FOUT', t); } };
const W = process.argv[2] ? [process.argv[2]] : ['moeder', 'zee', 'ei', 'psst', 'abracadabra', 'kerstnacht', 'oma', 'liefde', 'één', 'xx', 'aai', 'vrijheid', 'stilte', 'boterhamworst', 'jij', 'café'];
for (const w of W) for (const soort of [0, 1, 2]) {
  const I = [[], [{ jaar: 30, type: 'regen', x: 10, y: 20, duur: 1 }, { jaar: 48, type: 'fles', x: 10, y: 20, naam: 'Anna-Sofie' }, { jaar: 200, type: 'fluister', x: 10, y: 20, woord: 'kaasfondue' }, { jaar: 300, type: 'regen', x: 10, y: 20, duur: 5 }, { jaar: 420, type: 'steel', stuk: 'Kam' }, { jaar: 800, type: 'terug' }, { jaar: 500, type: 'olie' }, { jaar: 505, type: 'schapen', l: 'o', x: 9, y: 9 }, { jaar: 506, type: 'schapen', l: 'q', x: 9, y: 9 }, { jaar: 510, type: 'dageraad' }], [{ jaar: 48, type: 'fles', x: 10, y: 20, naam: 'Xq' }, { jaar: 60, type: 'fluister', x: 10, y: 20, woord: 'zzz' }, { jaar: 250, type: 'verdrink', letter: 0 }, { jaar: 400, type: 'steel', stuk: 'Kruik' }]][soort];
  const v = new Volk(w, namaakland(w), I), v2 = new Volk(w, namaakland(w), I); v.tot(1000); v2.tot(333); v2.tot(1000); const t = `${w}/${soort}`;
  nee(v.jaar === 1000, t + ' eindigt niet'); nee(JSON.stringify(v.kroniek) === JSON.stringify(v2.kroniek), t + ' niet herhaalbaar'); nee(v.antwoord.tekst.length > 1, t + ' leeg antwoord');
  const mag = new Set(kaal(v.zonk && v.zonk.uniek ? v.rest : w)); for (const d of v.leef) nee([...kaal(v.naam(d))].every(c => mag.has(c)), `${t} vreemde letter in ${v.naam(d)}`); nee([...kaal(v.antwoord.tekst)].every(c => mag.has(c)), t + ' vreemde letter in antwoord ' + v.antwoord.tekst);
  for (const k of v.kroniek) nee(!/undefined|null|NaN|\$\{/.test(k.tekst + (k.kant || '')), t + ' ' + k.tekst); for (const s of vondsten(v)) nee(!/undefined|null|NaN/.test(uitleg(s, v) + bordjes(s, v)), t + ' museum ' + s.n);
  if (process.argv[3]) console.log(v.kroniek.map(k => `${k.jaar} ${k.soort} ${k.g} ${k.tekst}${k.kant ? ' [' + k.kant + ']' : ''}`).join('\n')); else if (!soort) console.log(t.padEnd(18), v.antwoord.tekst.padEnd(14), antwoorden(w).length, 'mogelijk,', v.kroniek.length, 'regels');
}
console.log(fout ? `${fout} fouten` : 'alles klopt'); process.exit(fout ? 1 : 0);
