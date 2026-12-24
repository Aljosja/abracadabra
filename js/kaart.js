// De kaart die zij van zichzelf tekenen. Elke eeuw klopt er iets meer van.
import { toeval, hash } from './toeval.js';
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
  for (const d of volk.leef) if (d.jaar <= jaar) { const [x, y] = terug(d.x, d.y); g.fillStyle = '#b8432f'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.font = 'italic 400 17px "Averia Serif Libre"'; g.lineWidth = 4; g.strokeStyle = papier; g.fillStyle = inkt; const n = volk.naam(d, jaar); g.strokeText(n, x, y - 8); g.fillText(n, x, y - 8); }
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
// Een teken zoals het in dat jaar geschreven werd: eerst een kustlijn, later een haal.
export function hunTeken(cv, volk, k, jaar) {
  const L = volk.land, l = L.letters[k], S = cv.width = cv.height = 96, g = cv.getContext('2d'), z = L.masker, m = Math.max(l.x1 - l.x0, L.korps * .8) * 1.12, x0 = l.cx - m / 2, y0 = l.cy - m / 2;
  const slijt = Math.max(0, Math.min(1, (jaar - 130) / 700)), im = g.createImageData(S, S), at = (x, y) => { const X = Math.round(x0 + x / S * m), Y = Math.round(y0 + y / S * m); return X >= 0 && Y >= 0 && X < L.W && Y < L.H && X >= l.x0 - 2 && X <= l.x1 + 2 ? L.gewest[Y * L.W + X] === k : false; };
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const w = (1 - slijt) * 1.5, X = x + Math.sin(y * .33) * w, Y = y + Math.cos(x * .37) * w, i = at(X, Y), r = i && (!at(X - 2, Y) || !at(X + 2, Y) || !at(X, Y - 2) || !at(X, Y + 2)); const a = slijt > .45 ? i : r; if (a) { const q = (y * S + x) * 4; im.data[q + 3] = 255; } }
  g.putImageData(im, 0, 0);
}
