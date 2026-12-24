// Zaaibaar toeval: hetzelfde woord geeft altijd dezelfde wereld.
export function hash(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
  return h >>> 0;
}
export function toeval(zaad) {
  let a = typeof zaad === 'string' ? hash(zaad) : zaad >>> 0;
  const r = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = n => Math.floor(r() * n);
  r.kies = l => l[Math.floor(r() * l.length)];
  r.kans = p => r() < p;
  r.tussen = (a, b) => a + (b - a) * r();
  r.schud = l => { const m = l.slice(); for (let i = m.length - 1; i > 0; i--) { const j = r.int(i + 1); [m[i], m[j]] = [m[j], m[i]]; } return m; };
  return r;
}
