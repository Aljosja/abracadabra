// De kaart die zij van zichzelf tekenen. Elke eeuw klopt er iets meer van.
import { toeval, hash } from './toeval.js';
import { kaal } from './taal.js';
export function hunKaart(cv, volk, jaar) {
  const L = volk.land, { W, H } = L, schaal = Math.min(720 / W, 720 / H), w = cv.width = Math.round(W * schaal), h = cv.height = Math.round(H * schaal), g = cv.getContext('2d');
  const k = Math.max(0, Math.min(1, (jaar - 300) / 590)), fout = Math.pow(1 - k, 1.4), z = hash(volk.woord), r = toeval('kaart' + volk.woord + Math.floor(jaar / 60));
  const inkt = '#3a2f55', papier = '#ece3d0'; g.fillStyle = papier; g.fillRect(0, 0, w, h);
  const hs = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + z | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b; };
  const amp = fout * L.haal * 3.4, f = 1 / (L.haal * 2.6), warp = (x, y) => [x + (vn(x * f, y * f) - .5) * 2 * amp + (vn(x * f * 2.7 + 9, y * f * 2.7) - .5) * amp * .7, y + (vn(x * f + 40, y * f + 40) - .5) * 2 * amp + (vn(x * f * 2.7 + 70, y * f * 2.7) - .5) * amp * .7];
  const bekend = new Set(); for (const d of volk.leef) if (d.jaar <= jaar) bekend.add(d.letter);
  const land = new Int8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [X, Y] = warp(x / schaal, y / schaal), i = (Math.max(0, Math.min(H - 1, Y)) | 0) * W + (Math.max(0, Math.min(W - 1, X)) | 0); land[y * w + x] = L.gewest[i] >= 0 && bekend.has(L.gewest[i]) ? L.gewest[i] + 1 : 0; }
  const im = g.getImageData(0, 0, w, h), D = im.data, verf = [[226, 190, 170], [208, 206, 164], [186, 202, 200], [224, 208, 150], [206, 186, 206]];
  const rand = (x, y, a) => { for (let q = -a; q <= a; q += a) for (let p = -a; p <= a; p += a) { const X = x + p, Y = y + q; if (X >= 0 && Y >= 0 && X < w && Y < h && land[Y * w + X]) return true; } return false; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, q = land[i], ko = q && (!land[i - 1] || !land[i + 1] || !land[i - w] || !land[i + w]); let c = null;
    if (ko) c = [58, 47, 85]; else if (q) { c = verf[(q * 2) % 5]; if ((x + y) % 6 === 0 && land[i + 5] === 0) c = [120, 100, 120]; } else if (rand(x, y, 5) && y % 3 === 0) c = [120, 130, 165]; else if (rand(x, y, 11) && y % 6 === 0) c = [165, 170, 185];
    if (c) { const v = .93 + .1 * hs(x >> 1, y >> 1); D[i * 4] = c[0] * v; D[i * 4 + 1] = c[1] * v; D[i * 4 + 2] = c[2] * v; }
  }
  g.putImageData(im, 0, 0);
  const terug = (x, y) => { let X = x, Y = y; for (let i = 0; i < 8; i++) { const [a, b] = warp(X, Y); X += (x - a) * .7; Y += (y - b) * .7; } return [X * schaal, Y * schaal]; };
  g.fillStyle = inkt; g.strokeStyle = papier; g.lineJoin = 'round'; g.textAlign = 'center';
  for (const t of volk.toppen) if (bekend.has(t.letter)) { const [x, y] = terug(t.x, t.y); g.strokeStyle = inkt; g.lineWidth = 1.6; for (const [a, b, s] of [[0, 0, 11], [-12, 5, 8], [11, 6, 7]]) { g.beginPath(); g.moveTo(x + a - s, y + b + s * .7); g.lineTo(x + a, y + b - s * .8); g.lineTo(x + a + s, y + b + s * .7); g.stroke(); g.beginPath(); g.moveTo(x + a, y + b - s * .8); g.lineTo(x + a + s * .3, y + b + s * .6); g.stroke(); } }
  const vak = []; for (const d of volk.leef) if (d.jaar <= jaar) { const [x, y] = terug(d.x, d.y); g.fillStyle = '#b8432f'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); const n = volk.naam(d, jaar), b = [x - n.length * 5.4, y - 24, x + n.length * 5.4, y - 3]; if (vak.some(v => b[0] < v[2] && b[2] > v[0] && b[1] < v[3] && b[3] > v[1])) continue; vak.push(b); schrijf(g, volk, n, x, y - 7, 21, jaar, inkt, papier); }
  if (volk.zonk && volk.zonk.jaar <= jaar) { const l = L.letters[volk.zonk.k]; g.font = 'italic 400 19px "Averia Serif Libre"'; g.fillStyle = '#6f7ba3'; g.fillText(jaar - volk.zonk.jaar > 300 ? 'ondiep' : 'hier stond iets', l.cx * schaal, l.cy * schaal); }
  // wat men niet weet, vult men met dieren
  if (k < .75) { const n = k < .3 ? 3 : 2; for (let q = 0; q < n; q++) for (let p = 0; p < 40; p++) { const x = 50 + r.int(w - 100), y = 45 + r.int(h - 90); if (land[y * w + x] || rand(x, y, 38)) continue; vis(g, x, y, 26 + r() * 16, r, inkt); break; } }
  g.strokeStyle = inkt; g.lineWidth = 2; g.strokeRect(7, 7, w - 14, h - 14); g.lineWidth = 1; g.strokeRect(12, 12, w - 24, h - 24);
  return (x, y) => { const X = Math.round(x * w), Y = Math.round(y * h), k = X >= 0 && Y >= 0 && X < w && Y < h ? land[Y * w + X] : 0; if (!k) return 0; let d = 1; while (d < 16 && land[Y * w + X + d] && land[Y * w + X - d] && land[(Y + d) * w + X] && land[(Y - d) * w + X]) d++; return .2 + d / 12; }; // voor de tast
}
function vis(g, x, y, s, r, inkt) {
  g.save(); g.translate(x, y); if (r.kans(.5)) g.scale(-1, 1); g.strokeStyle = inkt; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * .2, -s * .85, s * .6, -s * .1); g.lineTo(s, -s * .5); g.quadraticCurveTo(s * .85, 0, s, s * .4); g.lineTo(s * .6, 0); g.quadraticCurveTo(-s * .2, s * .6, -s, 0); g.stroke();
  g.beginPath(); g.arc(-s * .6, -s * .1, 2.4, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-s * .3 + i * s * .2, -s * .08, s * .17, -.9, .9); g.stroke(); }
  g.beginPath(); g.moveTo(-s * .5, -s * .45); g.bezierCurveTo(-s * .6, -s, -s * .3, -s, -s * .35, -s * 1.25); g.moveTo(-s * .5, -s * .45); g.bezierCurveTo(-s * .4, -s * .9, -s * .8, -s, -s * .75, -s * 1.15); g.stroke(); g.restore();
}
const grens = (volk, k) => { const L = volk.land, C = L._gr = L._gr || {}; if (C[k]) return C[k]; let a = 1e9, b = -1, c = 1e9, d = -1; for (let i = 0; i < L.gewest.length; i++) if (L.gewest[i] === k) { const x = i % L.W, y = i / L.W | 0; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return C[k] = b < 0 ? { x0: 0, x1: 9, y0: 0, y1: 9 } : { x0: a, x1: b, y0: c, y1: d, m: L.gewest.slice() }; };
// Het gereedschap bepaalt de letter: eerst het brandijzer (hoekig), dan riet (dik en dun), dan een hand met haast.
export function haal(volk, k, jaar) {
  const L = volk.land, soort = jaar < 340 ? 0 : jaar < 660 ? 1 : 2, l0 = kaal(L.letters[k].l)[0], los = volk.vormen.los && jaar >= volk.vormen.los && 'ij'.includes(l0), key = `${k}|${soort}|${los}`, C = L._ha = L._ha || {}; if (C[key]) return C[key];
  const l = grens(volk, k), hoog = 60, s = hoog / (L.korps * .74), w = Math.max(6, Math.ceil((l.x1 - l.x0) * s)) + 12, y0 = L.letters[k].cy - L.korps * .5, h = Math.ceil(L.korps * s) + 12, bit = new Uint8Array(w * h); let punt = null;
  if (los && volk.vormen.punt) punt = volk.vormen.punt.y0 ?? null;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = Math.round(l.x0 + (x - 6) / s), Y = Math.round(y0 + (y - 6) / s); if (X >= 0 && Y >= 0 && X < L.W && Y < L.H && l.m && l.m[Y * L.W + X] === k && !(punt && Y < punt)) bit[y * w + x] = 1; }
  const dun = new Uint8Array(w * h), R = soort === 0 ? 2 : 3; for (let y = R; y < h - R; y++) for (let x = R; x < w - R; x++) { const i = y * w + x; let a = 0; if (bit[i]) { let q = 0; for (; q < R; q++) if (!bit[i - q * w] || !bit[i + q * w] || !bit[i - q] || !bit[i + q]) break; a = q; } if (a >= R || a > 0 && !bit[i - w * 2] !== !bit[i + w * 2] && a >= R - 1) dun[i] = 1; }
  const c = document.createElement('canvas'); c.width = w + (soort === 2 ? 14 : 0); c.height = h; const g = c.getContext('2d'); g.fillStyle = '#000';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (dun[y * w + x]) { if (soort === 0) { g.beginPath(); g.moveTo(x - 3.5, y); g.lineTo(x, y - 3.5); g.lineTo(x + 3.5, y); g.lineTo(x, y + 3.5); g.fill(); } else if (soort === 1) { g.beginPath(); g.moveTo(x - 4, y + 2.2); g.lineTo(x + 3.4, y - 3); g.lineTo(x + 4, y - 2); g.lineTo(x - 3.4, y + 3); g.fill(); } else { g.beginPath(); g.arc(x + (h * .72 - y) * .2 + 3, y, 1.5, 0, 7); g.fill(); } }
  return C[key] = c;
}
// Schrijft een naam met de eilandvormen zelf.
export function schrijf(g, volk, tekst, x, y, maat, jaar, kleur, rand) {
  const n = [...kaal(tekst)].map(c => volk.gewesten.findIndex((q, i) => i !== volk.verdronken && kaal(q.letter)[0] === c)), hs = n.map(k => k < 0 ? null : haal(volk, k, jaar)), s = maat / 60, W = hs.reduce((a, h) => a + (h ? (h.width - (jaar < 660 ? 9 : 24)) * s : maat * .4), 0), c = document.createElement('canvas'); c.width = Math.ceil(W * 2) + 24; c.height = Math.ceil(maat * 3.4); const q = c.getContext('2d'); let X = 10; q.scale(2, 2); X = 5;
  hs.forEach((h, i) => { if (!h) { X += maat * .4; return; } q.drawImage(h, X - 4 * s, 0, h.width * s, h.height * s); if (jaar >= 660 && i < hs.length - 1 && hs[i + 1]) { q.lineWidth = 1.1; q.beginPath(); q.moveTo(X + (h.width - 24) * s, 62 * s); q.quadraticCurveTo(X + (h.width - (jaar < 660 ? 9 : 24)) * s, 68 * s, X + (h.width - 19) * s, 52 * s); q.stroke(); } X += (h.width - (jaar < 660 ? 9 : 24)) * s; });
  q.globalCompositeOperation = 'source-in'; q.fillStyle = rand; q.fillRect(0, 0, c.width, c.height); const px = x - c.width / 4, py = y - 66 * s; for (let a = 0; a < 8; a++) g.drawImage(c, px + Math.cos(a * .785) * 2, py + Math.sin(a * .785) * 2, c.width / 2, c.height / 2);
  q.fillStyle = kleur; q.fillRect(0, 0, c.width, c.height); g.drawImage(c, px, py, c.width / 2, c.height / 2);
}
// Een teken zoals het in dat jaar geschreven werd: eerst een kustlijn, later een haal.
export function hunTeken(cv, volk, k, jaar) {
  const L = volk.land, S = cv.width = cv.height = 96, g = cv.getContext('2d'), l = grens(volk, k), m = Math.max(l.x1 - l.x0, l.y1 - l.y0, L.korps * .62) * 1.16, x0 = (l.x0 + l.x1 - m) / 2, y0 = (l.y0 + l.y1 - m) / 2;
  if (jaar >= 340) { const h = haal(volk, k, jaar), s = 84 / Math.max(h.width, h.height); g.drawImage(h, 48 - h.width * s / 2, 48 - h.height * s / 2, h.width * s, h.height * s); return; }
  const slijt = Math.max(0, Math.min(1, (jaar - 130) / 700)), im = g.createImageData(S, S), at = (x, y) => { const X = Math.round(x0 + x / S * m), Y = Math.round(y0 + y / S * m); return X >= 0 && Y >= 0 && X < L.W && Y < L.H && X >= l.x0 - 2 && X <= l.x1 + 2 ? L.gewest[Y * L.W + X] === k : false; };
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const w = (1 - slijt) * 1.5, X = x + Math.sin(y * .33) * w, Y = y + Math.cos(x * .37) * w, i = at(X, Y), r = i && (!at(X - 2, Y) || !at(X + 2, Y) || !at(X, Y - 2) || !at(X, Y + 2)); const a = slijt > .45 ? i : r; if (a) { const q = (y * S + x) * 4; im.data[q + 3] = 255; } }
  g.putImageData(im, 0, 0);
}
