// Van woord naar land: letters worden eilanden, halen worden bergruggen, ogen worden binnenzeeën.
import { toeval, hash } from './toeval.js';

const KLINKERS = 'aeiouyàáâäèéêëìíîïòóôöùúûü';
export const isKlinker = c => KLINKERS.includes(c);

// Breek lange woorden af zodat de archipel ook op een staand scherm leesbaar blijft.
export function regels(woord) {
  if (woord.includes(' ')) return zinRegels(woord);
  const n = woord.length;
  if (n <= 5) return [woord];
  const rijen = n <= 10 ? 2 : 3;
  const uit = []; let rest = woord;
  for (let r = rijen; r > 1; r--) {
    const doel = rest.length / r; let best = Math.round(doel), score = 1e9;
    for (let i = 2; i <= rest.length - 2; i++) {
      const voor = rest[i - 1], na = rest[i], naa = rest[i + 1] || '';
      let s = Math.abs(i - doel) * 1.1;
      if (isKlinker(na)) s += 3; if (isKlinker(voor) && isKlinker(na)) s += 2;
      if (!isKlinker(na) && !isKlinker(naa) && !'rl'.includes(naa) && !(na === 'c' && naa === 'h')) s += 1.6;
      if (voor === 'c' && na === 'h') s += 4;
      if (s < score) { score = s; best = i; }
    }
    uit.push(rest.slice(0, best)); rest = rest.slice(best);
  }
  uit.push(rest);
  return uit;
}
function zinRegels(zin) {
  const uit = []; let r = '';
  for (const w of zin.split(' ')) { if (r && (r + ' ' + w).length > 9) { uit.push(r); r = w; } else r = r ? r + ' ' + w : w; }
  uit.push(r); return uit;
}

export const LETTERTYPE = '"Averia Serif Libre"';

// Zet het woord op een raster. Geeft masker plus de plek van elke letter.
export function zetWoord(woord, N = 512, marge = 0.13) {
  const rijen = regels(woord || ' ');
  const c = document.createElement('canvas'); let g = c.getContext('2d');
  const F = 200; g.font = `700 ${F}px ${LETTERTYPE}`;
  const spatie = 0.035 * F;
  const br = rijen.map(r => [...r].reduce((s, l) => s + g.measureText(l).width + spatie, -spatie));
  const mw = Math.max(...br, F * 0.9), rh = F * 0.98, mh = rh * rijen.length;
  const schaal = N * (1 - 2 * marge) / Math.max(mw, mh);
  const W = Math.round((mw * schaal + 2 * marge * N) / 8) * 8, H = Math.round((mh * schaal + 2 * marge * N) / 8) * 8;
  c.width = W; c.height = H; g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.font = `700 ${F * schaal}px ${LETTERTYPE}`;
  const letters = [];
  rijen.forEach((r, ri) => {
    let x = (W - br[ri] * schaal) / 2; const y = H / 2 + (ri - (rijen.length - 1) / 2) * rh * schaal + F * schaal * 0.27;
    for (const l of r) {
      const w = g.measureText(l).width; g.fillText(l, x, y);
      if (l !== ' ') letters.push({ l, rij: ri, x0: x, x1: x + w, cx: x + w / 2, cy: y - F * schaal * 0.24 });
      x += w + spatie * schaal;
    }
  });
  const px = g.getImageData(0, 0, W, H).data, masker = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) masker[i] = px[i * 4 + 3] / 255;
  return { W, H, masker, letters, haal: F * schaal * 0.17, rijen, korps: F * schaal };
}

function edt1(f, d, v, z, n) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
function edt(bron, W, H) {
  const m = Math.max(W, H), f = new Float64Array(m), d = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1), u = new Float32Array(W * H);
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = bron[y * W + x]; edt1(f, d, v, z, H); for (let y = 0; y < H; y++) u[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = u[y * W + x]; edt1(f, d, v, z, W); for (let x = 0; x < W; x++) u[y * W + x] = Math.sqrt(d[x]); }
  return u;
}
export function afstand(masker, W, H) { // + binnen, − buiten
  const a = new Float32Array(W * H), b = new Float32Array(W * H), G = 1e10;
  for (let i = 0; i < W * H; i++) { const m = masker[i]; a[i] = m > .5 ? G : 0; b[i] = m > .5 ? 0 : G; }
  const A = edt(a, W, H), B = edt(b, W, H);
  for (let i = 0; i < W * H; i++) A[i] = A[i] - B[i] + (masker[i] - .5) * .9;
  return A;
}

function ruis(zaad) {
  const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + zaad | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const v = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b);
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - w) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * w;
  };
  const fbm = (x, y, o = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * v(x, y); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; } return s / t; };
  return { v, fbm };
}

// Snelle versie: terwijl je typt stijgen de letters als zandbanken op.
export function schets(woord) {
  const z = zetWoord(woord, 256, 0.13), { W, H, haal } = z, s = afstand(z.masker, W, H), n = ruis(7);
  const d = new Float32Array(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const x = i % W, y = (i / W) | 0, v = s[i] + (n.fbm(x * .12, y * .12, 3) - .5) * haal * .5;
    const h = v > 0 ? Math.min(v, haal * .6) * .42 + .2 : v * .5;
    d[i * 4] = d[i * 4 + 1] = h; d[i * 4 + 3] = 1;
  }
  return { ...z, tex: d, schets: true };
}

// Volledige wording. Draait in een worker; `stap` meldt voortgang.
export function vorm(z, woord) {
  const { W, H, masker, haal } = z, N = W * H, r = toeval('land:' + woord), n = ruis(hash(woord));
  const sd = afstand(masker, W, H), f = 1 / haal;
  const s = new Float32Array(N), h = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = haal * .34, wx = x + (n.fbm(x * f * 1.3, y * f * 1.3, 4) - .5) * 2 * a, wy = y + (n.fbm(x * f * 1.3 + 50, y * f * 1.3 + 50, 4) - .5) * 2 * a;
    const X = Math.max(0, Math.min(W - 1.01, wx)), Y = Math.max(0, Math.min(H - 1.01, wy)), i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = j * W + i;
    s[y * W + x] = (sd[k] * (1 - u) + sd[k + 1] * u) * (1 - v) + (sd[k + W] * (1 - u) + sd[k + W + 1] * u) * v + (n.fbm(x * f * 4, y * f * 4, 3) - .5) * haal * .16;
  }
  const piek = haal * .95;
  for (let i = 0; i < N; i++) {
    const x = i % W, y = (i / W) | 0, d = s[i] / haal;
    if (d <= 0) { h[i] = d * haal * .5; continue; }
    const b = Math.min(1, d / .52), rug = 1 - Math.abs(2 * n.fbm(x * f * 2.2 + 9, y * f * 2.2, 5) - 1);
    const vlak = .35 + .95 * Math.pow(n.fbm(x * f * .55 + 80, y * f * .55 + 3, 2), 1.2);
    h[i] = .25 + piek * vlak * Math.pow(b, 1.45) * (.35 + .75 * rug * rug) + piek * .05 * b * n.fbm(x * f * 7, y * f * 7, 3);
  }
  slijt(h, W, H, Math.round(N * .22), r, .35);
  const h0 = Float32Array.from(h);
  slijt(h, W, H, Math.round(N * .3), r, .5);
  for (let k = 0; k < 3; k++) zak(h, W, H, .55);
  for (let i = 0; i < N; i++) if (h[i] > 0) h[i] = Math.max(.12, h[i] * .8);
  // rivieren op het jonge land
  const water = rivieren(h0, W, H);
  const licht = hemel(h0, W, H);
  const tex = new Float32Array(N * 4), bomen = [];
  const bos = new Float32Array(N);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, q = h0[i] / haal; if (q < .025 || q > .42 || water[i] > .2) continue;
    const st = Math.hypot(h0[i + 1] - h0[i - 1], h0[i + W] - h0[i - W]) / 2;
    const b = Math.min(1, Math.max(0, (n.fbm(x * f * 2.4 + 200, y * f * 2.4, 4) - .47) * 9)) * Math.min(1, Math.max(0, (.95 - st) * 3)) * Math.min(1, (.42 - q) * 8); bos[i] = b;
    if (b > .35 && r() < b * 700 / (haal * haal)) bomen.push([x + r(), y + r(), r()]);
  }
  for (let i = 0; i < N; i++) {
    if (s[i] <= 0) { h0[i] = h[i] = Math.min(-.02, s[i] * .5); }
    else { h0[i] = Math.max(.1, h0[i]); h[i] = Math.max(.08, h[i]); const w = Math.min(1, water[i]); h0[i] -= Math.min(h0[i] * .5, w * .5); h[i] -= Math.min(h[i] * .5, w * .5); }
    tex[i * 4] = h0[i]; tex[i * 4 + 1] = h[i]; tex[i * 4 + 2] = water[i] > .2 ? water[i] : -bos[i]; tex[i * 4 + 3] = licht[i];
  }
  return { tex, bomen, ...kenmerken(z, h0, water, W, H) };
}

function slijt(h, W, H, druppels, r, kracht) {
  const traag = .06, cap = 5, min = .008, zet = .28, damp = .02, zw = 4;
  for (let q = 0; q < druppels; q++) {
    let x = 1 + r() * (W - 3), y = 1 + r() * (H - 3), dx = 0, dy = 0, v = 1, w = 1, sed = 0;
    if (h[(y | 0) * W + (x | 0)] <= .3) continue;
    for (let t = 0; t < 34; t++) {
      const i = x | 0, j = y | 0, k = j * W + i, u = x - i, o = y - j;
      const a = h[k], b = h[k + 1], c = h[k + W], d = h[k + W + 1];
      const gx = (b - a) * (1 - o) + (d - c) * o, gy = (c - a) * (1 - u) + (d - b) * u;
      dx = dx * traag - gx * (1 - traag); dy = dy * traag - gy * (1 - traag);
      const l = Math.hypot(dx, dy); if (l < 1e-6) break; dx /= l; dy /= l;
      const oud = a * (1 - u) * (1 - o) + b * u * (1 - o) + c * (1 - u) * o + d * u * o;
      x += dx; y += dy; if (x < 1 || y < 1 || x >= W - 2 || y >= H - 2) break;
      const i2 = x | 0, j2 = y | 0, k2 = j2 * W + i2, u2 = x - i2, o2 = y - j2;
      const nw = h[k2] * (1 - u2) * (1 - o2) + h[k2 + 1] * u2 * (1 - o2) + h[k2 + W] * (1 - u2) * o2 + h[k2 + W + 1] * u2 * o2;
      const dh = nw - oud, ca = Math.max(-dh, min) * v * w * cap;
      if (sed > ca || dh > 0) {
        const dep = dh > 0 ? Math.min(dh, sed) : (sed - ca) * zet; sed -= dep;
        h[k] += dep * (1 - u) * (1 - o); h[k + 1] += dep * u * (1 - o); h[k + W] += dep * (1 - u) * o; h[k + W + 1] += dep * u * o;
      } else {
        const er = Math.min((ca - sed) * kracht, -dh); sed += er;
        h[k] -= er * (1 - u) * (1 - o); h[k + 1] -= er * u * (1 - o); h[k + W] -= er * (1 - u) * o; h[k + W + 1] -= er * u * o;
      }
      if (nw < 0) break;
      v = Math.sqrt(Math.max(0, v * v - dh * zw)); w *= 1 - damp;
    }
  }
}
function zak(h, W, H, sterk) {
  const o = Float32Array.from(h);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x; if (o[k] <= 0) continue;
    const g = (o[k - 1] + o[k + 1] + o[k - W] + o[k + W]) * .15 + (o[k - W - 1] + o[k - W + 1] + o[k + W - 1] + o[k + W + 1]) * .1;
    h[k] = o[k] * (1 - sterk) + g * sterk;
  }
}

// Prioriteitsvloed: elk dal loopt over naar zee, en onderweg telt het water op.
function rivieren(h, W, H) {
  const N = W * H, ouder = new Int32Array(N).fill(-1), gezien = new Uint8Array(N), vol = Float32Array.from(h), volg = new Int32Array(N); let nv = 0;
  const hp = new Int32Array(N + 1); let n = 0;
  const op = i => { let k = n++; while (k > 0) { const p = (k - 1) >> 1; if (vol[hp[p]] <= vol[i]) break; hp[k] = hp[p]; k = p; } hp[k] = i; };
  const af = () => { const t = hp[0], l = hp[--n]; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && vol[hp[c + 1]] < vol[hp[c]]) c++; if (vol[hp[c]] >= vol[l]) break; hp[k] = hp[c]; k = c; } hp[k] = l; return t; };
  const D = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1];
  for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (h[i] <= 0) { gezien[i] = 1; if (x && y && x < W - 1 && y < H - 1) for (const d of D) if (h[i + d] > 0) { op(i); break; } } }
  while (n) {
    const i = af(); if (h[i] > 0) volg[nv++] = i;
    const x = i % W, y = (i / W) | 0; if (!x || !y || x === W - 1 || y === H - 1) continue;
    for (const d of D) { const j = i + d; if (gezien[j]) continue; gezien[j] = 1; ouder[j] = i; vol[j] = Math.max(h[j], vol[i] + 1e-4); op(j); }
  }
  const som = new Float32Array(N).fill(1);
  for (let k = nv - 1; k >= 0; k--) { const i = volg[k]; if (ouder[i] >= 0) som[ouder[i]] += som[i]; }
  const uit = new Float32Array(N), dr = 95;
  for (let k = 0; k < nv; k++) { const i = volg[k]; if (som[i] > dr) uit[i] = Math.min(1.4, .45 + Math.log(som[i] / dr) * .4); }
  return uit;
}
function hemel(h, W, H) { // grove hemelzichtbaarheid
  const uit = new Float32Array(W * H).fill(1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, b = Math.max(0, h[k]); let s = 0;
    for (let a = 0; a < 8; a++) {
      const ex = [1, .7, 0, -.7, -1, -.7, 0, .7][a], ey = [0, .7, 1, .7, 0, -.7, -1, -.7][a]; let m = 0;
      for (const t of [1.5, 3, 6, 11]) { const X = Math.round(x + ex * t), Y = Math.round(y + ey * t); if (X < 0 || Y < 0 || X >= W || Y >= H) break; m = Math.max(m, (h[Y * W + X] - b) / t); }
      s += 1 - m / Math.sqrt(1 + m * m);
    }
    uit[k] = s / 8;
  }
  return uit;
}

function kenmerken(z, h, water, W, H) {
  const N = W * H, L = z.letters, gew = new Int8Array(N).fill(-1);
  for (let i = 0; i < N; i++) if (h[i] > 0) {
    const x = i % W, y = (i / W) | 0; let b = 0, bd = 1e9;
    L.forEach((l, k) => { const dx = Math.max(l.x0 - x, 0, x - l.x1), dy = Math.abs(y - l.cy) * .9, d = dx * dx * 4 + dy * dy; if (d < bd) { bd = d; b = k; } }); gew[i] = b;
  }
  const letters = L.map((l, k) => ({ ...l, k, top: null, opp: 0 }));
  for (let i = 0; i < N; i++) if (gew[i] >= 0) { const l = letters[gew[i]]; l.opp++; if (!l.top || h[i] > l.top.h) l.top = { x: i % W, y: (i / W) | 0, h: h[i] }; }
  // binnenzeeën: water dat de open zee nooit heeft gezien
  const g = new Uint8Array(N), st = [0]; g[0] = 1;
  const vul = (st, f) => { while (st.length) { const i = st.pop(); f && f(i); const x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !g[j] && h[j] <= 0) { g[j] = 1; st.push(j); } } };
  vul(st);
  const zeeen = [];
  for (let i = 0; i < N; i++) if (!g[i] && h[i] <= 0) { let a = 0, sx = 0, sy = 0; g[i] = 1; vul([i], j => { a++; sx += j % W; sy += (j / W) | 0; }); if (a > 40) { const x = sx / a, y = sy / a; let b = letters[0], bd = 1e9; for (const l of letters) { const d = Math.hypot(l.cx - x, (l.cy - y) * .8); if (d < bd) { bd = d; b = l; } } zeeen.push({ x, y, opp: a, letter: b.k }); } }
  // vestigingsplekken
  const r = toeval('plek:' + L.map(l => l.l).join('')), plekken = [], ds = z.haal;
  const kand = [];
  for (let q = 0; q < 9000; q++) {
    const x = 4 + r.int(W - 8), y = 4 + r.int(H - 8), i = y * W + x; if (h[i] < .3 || h[i] > ds * .45) continue;
    const st = Math.hypot(h[i + 2] - h[i - 2], h[i + 2 * W] - h[i - 2 * W]) / 4; if (st > .5) continue;
    let kust = 0, riv = 0; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const j = i + a * W + b; if (h[j] <= 0) kust = 1; riv = Math.max(riv, water[j] || 0); }
    kand.push({ x, y, letter: gew[i], kust: !!kust, rivier: riv > .5, s: kust * .9 + riv * 1.2 - st * 1.2 + r() * .6 });
  }
  kand.sort((a, b) => b.s - a.s);
  for (const k of kand) { if (plekken.length >= 40) break; if (plekken.every(p => Math.hypot(p.x - k.x, p.y - k.y) > ds * (.95 + p.s * .1)) && plekken.filter(p => p.letter === k.letter).length < 4) plekken.push(k); }
  return { letters, gewest: gew, zeeen, plekken };
}
