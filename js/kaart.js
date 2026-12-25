// De kaart die zij van zichzelf tekenen. Elke eeuw klopt er iets meer van.
import { toeval, hash } from './toeval.js';
import { kaal } from './taal.js';
export function hunKaart(cv, volk, jaar) {
  const L = volk.land, { W, H } = L, schaal = Math.min(720 / W, 720 / H), w = cv.width = Math.round(W * schaal), h = cv.height = Math.round(H * schaal), g = cv.getContext('2d');
  const k = Math.max(0, Math.min(1, (jaar - 300) / 590)), fout = Math.pow(1 - k, 1.4), z = hash(volk.woord), r = toeval('kaart' + volk.woord + Math.floor(jaar / 60));
  const tijd = jaar < 430 ? 0 : jaar < 588 ? 1 : jaar < 800 ? 2 : 3, inkt = ['#4a2c22', '#3a2f55', '#2f3a5c', '#2c2748'][tijd], papier = ['#d9b88c', '#ece3d0', '#e9e2cc', '#f1ede2'][tijd]; g.fillStyle = papier; g.fillRect(0, 0, w, h);
  // Vier manieren om te weten waar je bent: een huid met je eigen dorp in het midden, een perkament zonder afgesproken noorden, geplakte vellen, en een net van lijnen.
  const thuis = volk.leef.slice().sort((a, b) => a.jaar - b.jaar)[0], nk = W > H * 1.3 ? 3 : 2, nr = H > W * 1.3 ? 3 : 2, scheef = [...Array(nk * nr)].map((_, i) => [(hash(volk.woord + 'v' + i) % 9 - 4) * L.haal * .06, (hash(volk.woord + 'w' + i) % 9 - 4) * L.haal * .06]);
  const hs = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + z | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b; };
  const amp = fout * L.haal * 3.4, f = 1 / (L.haal * 2.6), ruis = (x, y) => [x + (vn(x * f, y * f) - .5) * 2 * amp + (vn(x * f * 2.7 + 9, y * f * 2.7) - .5) * amp * .7, y + (vn(x * f + 40, y * f + 40) - .5) * 2 * amp + (vn(x * f * 2.7 + 70, y * f * 2.7) - .5) * amp * .7];
  const warp = (x, y) => {
    if (tijd === 0 && thuis) { const a = x - thuis.x, b = y - thuis.y, d = Math.hypot(a, b), R = L.haal * 5, m = d < R ? .55 + .45 * d / R : 1; [x, y] = ruis(thuis.x + a * m, thuis.y + b * m); return [x, y]; }
    if (tijd === 2) { const v = scheef[Math.min(nr - 1, y / H * nr | 0) * nk + Math.min(nk - 1, x / W * nk | 0)]; x += v[0]; y += v[1]; } return ruis(x, y);
  };
  const bekend = new Set(); for (const d of volk.leef) if (d.jaar <= jaar) bekend.add(d.letter);
  const land = new Int8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [X, Y] = warp(x / schaal, y / schaal), i = (Math.max(0, Math.min(H - 1, Y)) | 0) * W + (Math.max(0, Math.min(W - 1, X)) | 0); land[y * w + x] = x > 20 && y > 20 && x < w - 20 && y < h - 20 && L.gewest[i] >= 0 && bekend.has(L.gewest[i]) ? L.gewest[i] + 1 : 0; }
  const im = g.getImageData(0, 0, w, h), D = im.data, verf = [[[196, 150, 104], [190, 142, 98], [204, 160, 112], [186, 146, 104], [198, 154, 100]], [[226, 190, 170], [208, 206, 164], [186, 202, 200], [224, 208, 150], [206, 186, 206]], [[232, 196, 178], [206, 214, 176], [184, 206, 210], [232, 216, 160], [208, 192, 214]], [[240, 226, 200], [236, 222, 198], [240, 226, 200], [236, 222, 198], [240, 226, 200]]][tijd], KU = [[74, 44, 34], [58, 47, 85], [47, 58, 92], [44, 39, 72]][tijd];
  const rand = (x, y, a) => { for (let q = -a; q <= a; q += a) for (let p = -a; p <= a; p += a) { const X = x + p, Y = y + q; if (X >= 0 && Y >= 0 && X < w && Y < h && land[Y * w + X]) return true; } return false; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, q = land[i], ko = q && (!land[i - 1] || !land[i + 1] || !land[i - w] || !land[i + w]); let c = null;
    if (ko) c = KU; else if (q) { c = verf[(q * 2) % 5]; if ((x + y) % 6 === 0 && land[i + 5] === 0) c = [120, 100, 120]; } else if (tijd && rand(x, y, 5) && (tijd === 3 || y % 3 === 0)) c = tijd === 3 ? [196, 212, 220] : [120, 130, 165]; else if (tijd && rand(x, y, 11) && (tijd === 3 || y % 6 === 0)) c = tijd === 3 ? [216, 226, 228] : [165, 170, 185]; if (!c && tijd === 0 && hs(x >> 2, y) > .93) c = [200, 166, 122];
    if (c) { const v = .93 + .1 * hs(x >> 1, y >> 1); D[i * 4] = c[0] * v; D[i * 4 + 1] = c[1] * v; D[i * 4 + 2] = c[2] * v; }
  }
  g.putImageData(im, 0, 0);
  // waar ligt iets op hún kaart? zoek de plek die er het dichtst bij uitkomt
  const net = []; for (let y = 22; y < h - 22; y += 5) for (let x = 22; x < w - 22; x += 5) net.push([x, y, land[y * w + x], ...warp(x / schaal, y / schaal)]);
  const terug = (x, y, zee) => { let u = null, bd = 1e9; for (const q of net) { if (!zee && !q[2]) continue; const d = (q[3] - x) ** 2 + (q[4] - y) ** 2; if (d < bd) { bd = d; u = q; } } return u ? [u[0], u[1]] : [x * schaal, y * schaal]; };
  if (tijd === 2) { for (let i = 1; i < nk; i++) plak(g, i * w / nk, 0, i * w / nk, h); for (let i = 1; i < nr; i++) plak(g, 0, i * h / nr, w, i * h / nr); }
  if (tijd === 3) { g.strokeStyle = 'rgba(44,39,72,.16)'; g.lineWidth = 1; for (let x = 12; x < w; x += 72) lijn(g, x, 12, x, h - 12); for (let y = 12; y < h; y += 72) lijn(g, 12, y, w - 12, y); }
  const V = volk.vlek && volk.vlek.jaar <= jaar ? volk.vlek : null, vd = V && V.dorp != null && terug(V.x, V.y), vp = V && (vd || [Math.max(40, Math.min(w - 40, V.x * schaal)), Math.max(40, Math.min(h - 40, V.y * schaal))]);
  g.fillStyle = inkt; g.strokeStyle = papier; g.lineJoin = 'round'; g.textAlign = 'center';
  const vak = []; if (vp) vak.push([vp[0] - 34, vp[1] - 26, vp[0] + 34, vp[1] + 30]);
  const leeg = b => b[0] > 20 && b[1] > 20 && b[2] < w - 20 && b[3] < h - 20 && !vak.some(v => b[0] < v[2] && b[2] > v[0] && b[1] < v[3] && b[3] > v[1]);
  for (const t of volk.toppen) if (tijd < 3 && bekend.has(t.letter)) { const [x, y] = terug(t.x, t.y); g.strokeStyle = inkt; g.lineWidth = 1.6; for (const [a, b, s] of [[0, 0, 11], [-12, 5, 8], [11, 6, 7]]) { g.beginPath(); g.moveTo(x + a - s, y + b + s * .7); g.lineTo(x + a, y + b - s * .8); g.lineTo(x + a + s, y + b + s * .7); g.stroke(); g.beginPath(); g.moveTo(x + a, y + b - s * .8); g.lineTo(x + a + s * .3, y + b + s * .6); g.stroke(); } }
  for (const d of volk.leef) if (d.jaar <= jaar && !(vd && d.id === V.dorp)) {
    const [x, y] = terug(d.x, d.y), eigen = tijd === 0 && d === thuis; g.fillStyle = '#b8432f'; g.beginPath(); g.arc(x, y, eigen ? 9 : 3.4, 0, 7); g.fill(); if (jaar >= 903) continue; const n = volk.naam(d, jaar), hw = n.length * (eigen ? 9 : 6.6), hh = eigen ? 34 : 21; let b = null, bm = 1e9;
    // namen horen in de zee, met een lijntje; het land moet leesbaar blijven
    for (const R of tijd < 2 ? [0, 26] : [26, 44, 66, 92, 124]) for (let q = 0; q < 12; q++) { const X = x + Math.cos(q * .5236) * (R + (R && hw * Math.abs(Math.cos(q * .5236)))), Y = y - (R ? 0 : 7) + Math.sin(q * .5236) * R, v = [X - hw, Y - hh, X + hw, Y + 5]; if (!leeg(v)) continue; let m = R * .02; if (tijd > 1) for (let i = 0; i <= 6; i++) for (let j = 0; j <= 2; j++) if (land[Math.round(v[1] + j * hh / 2) * w + Math.round(v[0] + i * hw / 3)]) m++; if (m < bm) { bm = m; b = [X, Y, v, R]; } if (!R) break; }
    if (!b || tijd > 1 && bm > 5) continue; vak.push(b[2]); if (tijd > 1) { g.strokeStyle = inkt; g.lineWidth = 1; const X = Math.max(b[2][0], Math.min(b[2][2], x)), Y = Math.max(b[2][1], Math.min(b[2][3], y)); lijn(g, x, y, X, Y); } schrijf(g, volk, n, b[0], b[1], eigen ? 34 : 21, jaar, inkt, papier);
  }
  if (V) vlek(g, vp[0], vp[1], V, jaar, hs, inkt, volk, papier);
  if (volk.zonk && volk.zonk.jaar <= jaar) { const l = L.letters[volk.zonk.k]; g.font = 'italic 400 19px "Averia Serif Libre"'; g.fillStyle = '#6f7ba3'; jaar < 903 && g.fillText(jaar - volk.zonk.jaar > 300 ? 'ondiep' : 'hier stond iets', l.cx * schaal, l.cy * schaal); }
  // wat men niet weet, vult men met dieren
  if (k < .75) { const n = k < .3 ? 3 : 2; for (let q = 0; q < n; q++) for (let p = 0; p < 90; p++) { const x = 50 + r.int(w - 100), y = 45 + r.int(h - 90); const m = 58; let vrij = leeg([x - m, y - m, x + m, y + m]); for (let q = -m; q <= m && vrij; q += 9) for (let p = -m; p <= m; p += 9) { const X = x + p, Y = y + q; if (X < 16 || Y < 16 || X > w - 16 || Y > h - 16 || land[Y * w + X]) { vrij = false; break; } } if (!vrij) continue; vak.push([x - m, y - m, x + m, y + m]); vis(g, x, y, 26 + r() * 16, r, inkt); break; } }
  const hoek = (b, a) => { for (const [x, y] of [[w - b, h - a], [b, h - a], [w - b, a], [b, a]]) { let vrij = leeg([x - b + 22, y - a + 22, x + b - 22, y + a - 22]); for (let q = -a + 20; q < a && vrij; q += 8) for (let p = -b + 20; p < b; p += 8) if (land[Math.round(y + q) * w + Math.round(x + p)]) { vrij = false; break; } if (vrij) return [x, y]; } return null; };
  if (tijd === 1 || tijd === 2) { const p = hoek(70, 70); if (p) roos(g, p[0], p[1], 34, tijd === 1 ? hash(volk.woord) % 628 / 100 : 0, inkt, tijd === 1); }
  if (tijd === 3) { const p = hoek(120, 48); if (p) { g.strokeStyle = g.fillStyle = inkt; g.lineWidth = 1.4; const n = 5, q = 26; lijn(g, p[0] - 65, p[1], p[0] + 65, p[1]); for (let i = 0; i <= n; i++) lijn(g, p[0] - 65 + i * q, p[1] - 5, p[0] - 65 + i * q, p[1] + 5); g.font = '400 15px "Averia Serif Libre"'; g.fillText(`${n * 100} schapen, achter elkaar`, p[0], p[1] + 20); for (let i = 0; i < n; i++) { const X = p[0] - 52 + i * q; g.beginPath(); g.ellipse(X, p[1] - 10, 6, 4, 0, 0, 7); g.stroke(); lijn(g, X - 3, p[1] - 6, X - 3, p[1] - 3); lijn(g, X + 3, p[1] - 6, X + 3, p[1] - 3); g.beginPath(); g.arc(X + 7, p[1] - 12, 2, 0, 7); g.fill(); } } }
  if (tijd === 0) { g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.283, c = Math.cos(a), s = Math.sin(a), m = Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), -.2) * (.97 + .03 * Math.sin(a * 4 + 1) + .016 * hs(i % 90, 3)); g.lineTo(w / 2 + c * m * w / 2, h / 2 + s * m * h / 2); } g.fill(); g.globalCompositeOperation = 'source-over'; }
  else { g.strokeStyle = inkt; g.lineWidth = 2; g.strokeRect(7, 7, w - 14, h - 14); g.lineWidth = 1; g.strokeRect(12, 12, w - 24, h - 24); }
  const zee = (x, y) => { const X = Math.round(x * w), Y = Math.round(y * h), m = 30; if (V || X < m + 8 || Y < m + 8 || X > w - m - 8 || Y > h - m - 8) return null; for (let q = -m; q <= m; q += 6) for (let p = -m; p <= m; p += 6) if (land[(Y + q) * w + X + p]) return null; return [X / schaal, Y / schaal]; };
  const tast = (x, y) => { const X = Math.round(x * w), Y = Math.round(y * h), k = X >= 0 && Y >= 0 && X < w && Y < h ? land[Y * w + X] : 0; if (!k) return 0; let d = 1; while (d < 16 && land[Y * w + X + d] && land[Y * w + X - d] && land[(Y + d) * w + X] && land[(Y - d) * w + X]) d++; return .2 + d / 12; }; // voor de tast
  tast.zee = zee; return tast;
}
const lijn = (g, a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
function plak(g, a, b, c, d) { const v = a === c; for (const [o, k] of [[-5, 'rgba(255,250,235,.5)'], [0, 'rgba(60,45,80,.28)'], [2, 'rgba(60,45,80,.1)']]) { g.strokeStyle = k; g.lineWidth = o === -5 ? 9 : 1.5; lijn(g, a + (v ? o : 0), b + (v ? 0 : o), c + (v ? o : 0), d + (v ? 0 : o)); } }
function roos(g, x, y, R, a, inkt, los) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = g.fillStyle = inkt; g.lineWidth = 1.3; g.beginPath(); g.arc(0, 0, R * .55, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const l = i % 2 ? R * .62 : R; g.save(); g.rotate(i * .785); g.beginPath(); g.moveTo(0, -l); g.lineTo(R * .13, -R * .16); g.lineTo(0, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, -l); g.lineTo(-R * .13, -R * .16); g.lineTo(0, 0); g.stroke(); g.restore(); } if (!los) { g.fillStyle = '#b8432f'; g.beginPath(); g.arc(0, -R - 7, 3.4, 0, 7); g.fill(); } g.restore(); }
// Jouw vlek. Eerst nat, dan een eiland, dan een feit.
export function druppel(g, x, y, R, hs, kleur) { g.fillStyle = kleur; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, m = R * (.82 + .2 * Math.sin(a * 3 + 1) * hs(1, 2) + .16 * Math.sin(a * 5 + 2) + .1 * hs(i % 40, 7)); g.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m); } g.closePath(); g.fill(); }
function vlek(g, x, y, V, jaar, hs, inkt, volk, papier) {
  const na = jaar - V.jaar; if (na < 9 || V.dorp != null) { druppel(g, x, y, 20, hs, '#1f1a35'); for (const [a, b, c] of [[26, -9, 3], [-20, 19, 4], [14, 27, 2]]) { g.beginPath(); g.arc(x + a, y + b, c, 0, 7); g.fill(); } return; }
  druppel(g, x, y, 20, hs, inkt); druppel(g, x, y, 17.6, hs, '#d9c79a'); if (na < 130) { g.strokeStyle = inkt; g.lineWidth = 1.4; for (const a of [-6, 5]) { g.beginPath(); g.moveTo(x + a - 5, y + 4); g.lineTo(x + a, y - 6); g.lineTo(x + a + 5, y + 4); g.stroke(); } } if (jaar < 903) schrijf(g, volk, V.naam, x, y + 40, 21, jaar, inkt, papier);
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
