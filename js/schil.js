// De knoppen zijn stenen op hun strand. Ze staan er al eeuwen, in hun eigen schrift.
import { schrijf } from './kaart.js';
import { toeval } from './toeval.js';
const STEEN = ['kroniek', 'kaart', 'taal', 'museum', 'gesprek'];
export function stenenWoord(volk, naam) { const S = volk._steen = volk._steen || {}; if (!S[naam]) { const r = toeval('steen' + naam + volk.woord), was = new Set(volk.taal.gebruikt); S[naam] = volk.eenklank ? volk.eenklank.repeat(2 + STEEN.indexOf(naam)) : volk.taal.wortel(r, 3, 5); volk.taal.gebruikt = was; } return volk.taal.nu(S[naam], 60, Math.max(60, volk.jaar), 0); }
export function strand(cv, deel, nacht, tijd) {
  const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
  const zand = nacht ? '#3a3458' : '#ead8b4', nat = nacht ? '#2b2647' : '#cdb48a', X = deel * W, kust = x => 11 + Math.sin(x * .021 + 1) * 3.4 + Math.sin(x * .053 + tijd * .25) * 1.6 + Math.sin(x * .11) * .9;
  g.fillStyle = zand; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 4; x += 4) g.lineTo(x, kust(x)); g.lineTo(W, H); g.fill();
  // de vloedlijn: zover de jaren gekomen zijn, is het zand nat
  const laag = x => kust(x) + 37 * Math.max(0, Math.min(1, (X - x) / 14 + .1)) * (1 + .06 * Math.sin(x * .08)); g.fillStyle = nat; g.beginPath(); g.moveTo(0, kust(0)); for (let x = 0; x <= X + 6; x += 3) g.lineTo(x, kust(x)); for (let x = X + 6; x >= 0; x -= 3) g.lineTo(x, laag(x)); g.fill();
  g.strokeStyle = nacht ? '#a9a2d0' : '#fffaf0'; g.lineWidth = 1.8; g.globalAlpha = .7; g.beginPath(); for (let x = 0; x <= X + 4; x += 3) g[x ? 'lineTo' : 'moveTo'](x, laag(x)); g.stroke(); g.lineWidth = 3; g.globalAlpha = .9; g.beginPath(); for (let x = 0; x <= W + 4; x += 4) g[x ? 'lineTo' : 'moveTo'](x, kust(x)); g.stroke(); g.globalAlpha = 1;
  const r = toeval('zand'); g.fillStyle = nacht ? 'rgba(255,255,255,.07)' : 'rgba(120,90,50,.16)'; for (let i = 0; i < W * .5; i++) g.fillRect(r() * W, 18 + r() * (H - 18), 1.4, 1.4);
}
export function steen(cv, volk, naam, open, nacht) {
  const key = `${volk.woord}|${Math.min(volk.jaar, 999) / 40 | 0}|${open}|${nacht}|${cv.clientWidth}`; if (cv._k === key) return; const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return; cv._k = key; cv.width = W * d; cv.height = H * d; const g = cv.getContext('2d'); g.scale(d, d);
  const r = toeval('steen' + naam), n = 13, P = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = .93 + r() * .1, m = 1 / Math.pow(Math.abs(Math.cos(a)) ** 3 + Math.abs(Math.sin(a)) ** 3, 1 / 3); return [W / 2 + Math.cos(a) * m * q * (W / 2 - 4), H / 2 - 1 + Math.sin(a) * m * q * (H / 2 - 5)]; });
  const pad = dy => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = P[i % n], b = P[(i + 1) % n]; g[i ? 'quadraticCurveTo' : 'moveTo'](...(i ? [a[0], a[1] + dy, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy])); } };
  pad(3); g.fillStyle = nacht ? '#1d1934' : '#b39a70'; g.fill(); pad(0); g.fillStyle = open ? '#2c2748' : nacht ? ['#6d668c', '#756a88', '#686590', '#706884', '#6a6a92'][STEEN.indexOf(naam)] : ['#b9b2c4', '#c4b6b4', '#aeb6c2', '#bfb9b0', '#b3b0c6'][STEEN.indexOf(naam)]; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(W * .4, H * .1, W * .5, H * .3, -.1, 0, 7); g.fill(); g.restore();
  const t = stenenWoord(volk, naam), kleur = open ? '#ffd98c' : nacht ? '#1a1630' : '#2c2748', rand = open ? '#2c2748' : nacht ? '#7d769c' : '#d3cdd6'; let m = 21; const breed = [...t].length * m * .62; if (breed > W - 22) m *= (W - 22) / breed; schrijf(g, volk, t, W / 2, H / 2 + m * .34, m, volk.jaar, kleur, rand);
}
export const maakSteen = b => { const c = document.createElement('canvas'), s = document.createElement('span'); s.textContent = b.textContent; c.setAttribute('aria-hidden', 'true'); b.replaceChildren(c, s); };
