// Ze dobberen er al. Eenenveertig mensen in een boot, op een zee zonder land, voordat iemand iets zegt.
const klem = (v, a, b) => Math.max(a, Math.min(b, v)), JAS = ['#c5543d', '#e9a64f', '#f4ecd8', '#5b6fa8', '#8a5a86', '#4f8a7a', '#d98a6a'];
export class Dobber {
  constructor() { this.x = null; this.h = -.25; this.v = 0; this.slag = 0; this.zog = []; this.zicht = 0; }
  weg() { this.x = null; this.zog = []; this.zicht = 0; }
  // doel: [x, y] op het scherm, of niets: dan drijven ze maar wat rond
  stap(dt, tijd, W, H, doel, rustig) {
    if (this.x === null) { this.x = W * .5; this.y = H * .56; } const rust = !doel, T = doel || [W * .5 + Math.sin(tijd * .11) * W * .09, H * .56 + Math.sin(tijd * .17 + 1) * H * .03]; this.zicht = Math.min(1, this.zicht + dt * .9);
    if (rustig) { this.x = T[0]; this.y = T[1]; return; }
    const dx = T[0] - this.x, dy = T[1] - this.y, a = Math.hypot(dx, dy), max = rust ? Math.max(7, Math.min(90, a * .5)) : 190, wil = a < 5 ? 0 : Math.min(max, a * 1.5); this.v += (wil - this.v) * Math.min(1, dt * 1.8);
    if (a > 9) { let q = Math.atan2(dy, dx) - this.h; q = Math.atan2(Math.sin(q), Math.cos(q)); this.h += q * Math.min(1, dt * (rust ? .5 : 2.8)); } const m = Math.min(a, this.v * dt); if (a > .1) { this.x += dx / a * m; this.y += dy / a * m; }
    this.slag += dt * klem(this.v * .05, 0, 5.4); if (this.v > 16) this.zog.push([this.x, this.y, this.h, 0]); for (const z of this.zog) z[3] += dt; this.zog = this.zog.filter(z => z[3] < 2.2).slice(-90);
  }
  teken(g, tijd, W, alfa = 1) {
    const a = alfa * this.zicht; if (a < .02 || this.x === null) return; const L = klem(W * .2, 66, 104), B = L * .17; g.save();
    for (const [x, y, h, t] of this.zog) { const q = t / 2.2, s = B * (.5 + q * 1.7); g.globalAlpha = a * (1 - q) * .2; g.fillStyle = '#eaf6fa'; for (const k of [-1, 1]) { g.beginPath(); g.arc(x - Math.sin(h) * s * k - Math.cos(h) * L * .3, y + Math.cos(h) * s * k - Math.sin(h) * L * .3, 1.4 + q * 2, 0, 7); g.fill(); } }
    g.globalAlpha = a; g.translate(this.x, this.y + Math.sin(tijd * 1.1) * 1.6); g.rotate(this.h + Math.sin(tijd * .8) * .035);
    const romp = (l, b) => { g.beginPath(); g.moveTo(l, 0); g.quadraticCurveTo(l * .45, -b * 1.25, -l * .5, -b); g.quadraticCurveTo(-l * .9, -b * .7, -l * .94, 0); g.quadraticCurveTo(-l * .9, b * .7, -l * .5, b); g.quadraticCurveTo(l * .45, b * 1.25, l, 0); g.closePath(); };
    g.save(); g.translate(3, 5); g.fillStyle = 'rgba(20,45,70,.3)'; romp(L * .54, B * 1.12); g.fill(); g.restore();
    const roei = klem(this.v / 30, 0, 1), z = Math.sin(this.slag * 1.6) * .5 * roei, diep = Math.cos(this.slag * 1.6) > 0 ? 1 : .55; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { const x = L * (-.3 + i * .115), h = roei < .05 ? 1.05 : .15 + z; g.strokeStyle = '#d9bd92'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, B * .8 * k); const ex = x - Math.sin(h) * L * .22, ey = k * (B * .8 + Math.cos(h) * L * .22); g.lineTo(ex, ey); g.stroke(); g.globalAlpha = a * diep; g.lineWidth = 3; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - Math.sin(h) * 4, ey + Math.cos(h) * 4 * k); g.stroke(); g.globalAlpha = a; }
    g.fillStyle = '#5a3a30'; romp(L * .52, B * 1.08); g.fill(); g.fillStyle = '#8f6248'; romp(L * .47, B * .86); g.fill();
    // precies eenenveertig
    let n = 0; const r = L * .019; for (let i = 0; i < 11 && n < 41; i++) { const rij = i === 10 ? 1 : 4, x = L * (-.37 + i * .072); for (let q = 0; q < rij; q++, n++) { const y = (q - (rij - 1) / 2) * B * (i > 7 ? .36 : i < 1 ? .36 : .46), s = (n * 37 % 7) / 7; g.fillStyle = JAS[n * 5 % 7]; g.beginPath(); g.ellipse(x + s, y, r * 1.05, r * 1.35, 0, 0, 7); g.fill(); g.fillStyle = n % 3 ? '#3a2a2c' : '#a8825a'; g.beginPath(); g.arc(x + s + .5 + Math.sin(tijd * .6 + n) * .3, y, r * .72, 0, 7); g.fill(); } }
    g.restore();
  }
}
// De naam van het eerste dorp: je ziet de letters van de eilanden komen. Meer uitleg krijgt niemand.
export function doop(g, q, naam, bron, plek, W) { // q 0..1
  const f = 26, L = [...naam]; g.save(); g.font = `700 ${f}px "Averia Serif Libre"`; g.textAlign = 'center'; g.lineJoin = 'round'; const br = L.map(l => g.measureText(l).width), tot = br.reduce((a, b) => a + b, 0); let x = klem(plek[0] - tot / 2, 12, W - tot - 12);
  L.forEach((l, i) => { const t = klem((q * 1.4 - i * .55 / L.length) / .55, 0, 1), e = t * t * (3 - 2 * t), b = bron[i], X = x + br[i] / 2, Y = plek[1]; x += br[i]; if (!b || t <= 0) return; const s = 2.1 + (1 - 2.1) * e, px = b[0] + (X - b[0]) * e, py = b[1] + (Y - b[1]) * e - Math.sin(e * 3.14) * 34; g.save(); g.translate(px, py); g.scale(s, s); g.globalAlpha = Math.min(1, t * 5) * klem((1.04 - q) * 14, 0, 1); g.lineWidth = 4; g.strokeStyle = 'rgba(255,250,236,.85)'; g.strokeText(l, 0, 8); g.fillStyle = '#2c2748'; g.fillText(l, 0, 8); g.restore(); }); g.restore();
}
