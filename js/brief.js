// Een kaart die je kunt beantwoorden met precies één letter. Alles past in de link zelf; er is geen server.
import { kaal, hoofd } from './taal.js';
import { antwoorden } from './antwoord.js';

const heen = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), terug = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export const link = b => location.origin + location.pathname + '#z=' + heen(JSON.stringify([b.woord, b.antwoord, b.naam || '', b.erbij || '']));
export function lees(hash) { // alles wat van buiten komt eerst nameten
  const m = /^#z=([\w-]{4,400})$/.exec(hash || ''); if (!m) return null;
  try { const [w, a, n, l] = JSON.parse(terug(m[1])), kort = (t, x) => typeof t === 'string' ? t.slice(0, x) : ''; const woord = kort(w, 14).toLowerCase().replace(/[^\p{L}]/gu, ''); if (kaal(woord).length < 2) return null; return { woord, antwoord: kort(a, 24).toLowerCase().replace(/[^\p{L} ]/gu, ''), naam: kort(n, 24).replace(/[^\p{L} '-]/gu, ''), erbij: [...new Set(kaal(kort(l, 26)))].join('') }; } catch { return null; }
}
export const letters = b => new Set(kaal(b.woord) + b.erbij);
export const mist = b => [...new Set(kaal(b.naam))].filter(l => !letters(b).has(l));
// De naam, voor zover ze hem al kunnen zeggen. Een puntje voor elke letter die ze niet hebben.
export const roep = b => [...b.naam.toLowerCase()].map(c => { const k = kaal(c); return !k ? ' ' : [...k].every(l => letters(b).has(l)) ? c : '·'; }).join('').trim();
export function nieuw(b, l) { const voor = new Set(antwoorden(b.woord, '', b.erbij).map(a => a.t)), na = antwoorden(b.woord, '', b.erbij + l).filter(a => !voor.has(a.t) && a.t !== b.antwoord); return na[0] ? na[0].t : ''; }
export const opsom = L => { const l = [...L]; return l.length > 1 ? l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1] : l[0] || ''; };
export { hoofd };
