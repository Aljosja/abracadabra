// Ogen dicht. Je voelt de kust, en in het donker zeggen mensen dingen die ze bij licht niet zeggen.
import { toeval } from './toeval.js';
const VOOR = [
  (p, n) => `Ik heb die perenboom omgezaagd. Niet de wind.`,
  (p, n) => `Als iedereen slaapt, zet ik haar stoel nog even recht.`,
  (p, n) => `Ik ben burgemeester van ${n} en ik weet niet hoe het moet.`,
  (p, n) => `Welterusten, zee. Welterusten, berg. Welterusten, wat er nog meer is.`,
  (p, n) => `Ze denken dat ik doof ben. Ik vind het gewoon zo rustig.`,
  (p, n) => `Vandaag heeft hij mijn naam gezegd. Fout, maar mijn naam.`,
  (p, n) => `Ik tel de treden naar huis hardop. Zo lijk ik met meer.`,
  (p, n) => `Het brood was verbrand. Ze aten het op en zeiden niets. Allemaal.`,
  (p, n) => `Moeder zegt dat het donker niets is. Maar niets kan niet zo groot zijn.`,
  (p, n) => `Ik zou best eens weg willen. Niet ver. Alleen om terug te komen.`,
  (p, n) => `Schuif eens op. Nee, laat maar. Zo is het ook goed.`,
  (p, n) => `Ik ben ${p}. Ik wou het even hardop zeggen.`,
  (p, n) => `Morgen zeg ik sorry. Dat zeg ik elke nacht.`,
  (p, n) => `Er brandt nog licht aan de overkant. Daar is dus ook iemand op.`,
  (p, n) => `Hoor je dat? Precies. Zo stil was het vroeger altijd.`,
  (p, n) => `Ik kan het liedje nog wel, maar niet meer wie het zong.`,
  (p, n) => `De baby slaapt. Ik durf niet op te staan. Mijn arm slaapt ook.`,
  (p, n) => `In het donker heeft iedereen in ${n} hetzelfde huis.`,
];
const NA = [
  (p, n) => `Slaapt u? Mooi. Dan durf ik het wel. Dank u.`,
  (p, n) => `Ik zwaaide vandaag niet. Ik had mijn handen vol. Ik dacht: ik zeg het even.`,
  (p, n) => `Bent u ook weleens zo moe van het kijken?`,
  (p, n) => `Als u ooit een ander woord zegt, zegt u dit dan ook nog af en toe?`,
  (p, n) => `Mijn dochter vraagt of u weet dat wij uw letters niet gekozen hebben. Ik zei: wij de hare ook niet.`,
  (p, n) => `U hoeft niets te doen. Ik wou alleen dat er iemand was die het niet doorvertelt.`,
  (p, n) => `Wij hebben het goed in ${n}. Voor het geval u zich dat afvroeg.`,
];
// Hen vind je op geen kaart en nergens in beeld. Alleen hier.
const ONDER = [
  (p, n) => `Wij zijn er nog. Het is hier alleen wat stiller.`, (p, n) => `Je wordt er niet nat van, hoor. Dat dacht ik ook altijd.`, (p, n) => `Boven missen ze ons. Dat voel je hier als een soort warme stroom.`, (p, n) => `Ik ben ${p}. Dat schrijf je met de letter die jullie niet meer hebben.`, (p, n) => `We zetten 's avonds nog lampen uit. Zie je ze? Nee. Maar je luistert.`, (p, n) => `Zeg tegen hen dat ze niet om hoeven te varen.`, (p, n) => `De kinderen hebben vissen aan een touwtje. Dat ging eigenlijk vanzelf.`,
];
export class Donker {
  constructor(o) { this.o = o; this.aan = false; }
  open() {
    const { el, volk, land, beeld } = this.o, v = volk(), L = land(); if (this.aan || !v) return; this.aan = true; this.oud = { ...beeld.cam }; this.gehoord = 0; this.stip = []; this.nu = null; this.r = toeval(`donker${v.woord}${v.jaar}`); this.rij = this.r.schud(v.gelezen ? [...NA, ...VOOR.slice(0, 6)] : VOOR);
    const c = this.c = el('canvas', {}), t = this.t = el('p', { role: 'status', 'aria-live': 'polite' }, 'Je ogen zijn dicht. Ga met je vinger over het donker.'), b = el('button', { type: 'button', onclick: () => this.dicht() }, 'Ogen open');
    const w = this.w = el('div', { id: 'donker', tabindex: 0, role: 'application', 'aria-label': 'Het land in het donker. Met de pijltjes loop je van dorp naar dorp.' }, c, t, b); document.body.append(w); const s = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * s; c.height = innerHeight * s; this.g = c.getContext('2d'); this.g.scale(s, s); w.focus({ preventScroll: true });
    // van recht boven, precies passend: wat je voelt is een woord
    const k = this.k = Math.min(innerWidth * .92 / L.W, innerHeight * .62 / L.H); this.x0 = (innerWidth - L.W * k) / 2; this.y0 = Math.max(70, innerHeight * .42 - L.H * k / 2); let nat = null;
    const voel = e => { if (e.target !== c) return; const x = (e.clientX - this.x0) / k, y = (e.clientY - this.y0) / k, h = this.hoogte(x, y), land = h > 0; this.o.klank.tast(land ? .3 + h / L.haal * 3 : 0); if (land !== nat) { nat = land; navigator.vibrate && navigator.vibrate(land ? 22 : 6); } if (land) this.punt(e.clientX, e.clientY); this.bij(x, y); };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); this.o.wek(); voel(e); }; c.onpointermove = e => { if (e.buttons || e.pointerType === 'mouse') voel(e); }; c.onpointerup = c.onpointercancel = c.onpointerleave = () => { this.o.klank.tast(0); nat = null; };
    w.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); this.dicht(); return; } const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); this.o.wek(); this.loop(d); };
  }
  hoogte(x, y) { const L = this.o.land(); x |= 0; y |= 0; return x < 0 || y < 0 || x >= L.W || y >= L.H ? -1 : L.tex[(y * L.W + x) * 4]; }
  get diep() { const v = this.o.volk(), z = v.zonk; if (!z) return []; return v.dorpen.filter(d => d.letter === z.k && d.weg === z.jaar).slice(0, 5); }
  punt(x, y) { const s = this.stip; if (s.some(q => Math.hypot(q[0] - x, q[1] - y) < 5)) return; s.push([x, y]); this.g.fillStyle = 'rgba(233,166,79,.6)'; this.g.beginPath(); this.g.arc(x, y, 1.5, 0, 7); this.g.fill(); }
  bij(x, y) { const v = this.o.volk(), H = this.o.land().haal; let b = null, bd = H * .42; for (const d of [...v.leef, ...this.diep]) { const q = Math.hypot(d.x - x, d.y - y); if (q < bd) { bd = q; b = d; } } if (b && b !== this.nu) this.zeg(b); else if (!b && this.nu && Math.hypot(this.nu.x - x, this.nu.y - y) > H * .8) this.nu = null; }
  loop([dx, dy]) { const v = this.o.volk(), a = this.plek || v.leef[0]; if (!this.plek) { this.zeg(a, 1); return; } let b = null, bs = 1e9; for (const d of [...v.leef, ...this.diep]) { if (d === a) continue; const x = d.x - a.x, y = d.y - a.y, m = x * dx + y * dy, z = Math.abs(x * dy) + Math.abs(y * dx); if (m <= 0) continue; const s = m + z * 2.2; if (s < bs) { bs = s; b = d; } } if (b) { const n = 24; for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; if (this.hoogte(x, y) > 0) this.punt(this.x0 + x * this.k, this.y0 + y * this.k); } this.zeg(b, 1); } else this.t.textContent = 'Hier houdt het land op. Je hoort alleen water.'; }
  zeg(d, stap) {
    if (!stap && this.wacht > performance.now()) return; this.nu = this.plek = d; this.wacht = performance.now() + 1500; const v = this.o.volk(), onder = !!d.weg, n = onder ? v.kaleNaam(d, d.weg - 1) : v.naam(d), p = v.taal.persoon(this.r).split(' ')[0], i = this.gehoord++, z = onder ? ONDER[(this.od = (this.od ?? -1) + 1) % ONDER.length](p, n) : this.rij[i % this.rij.length](p, n); this.t.replaceChildren(this.o.el('small', {}, onder ? `${n}, onder water` : `${n}, op de ${v.gewesten[d.letter].letter}`), `“${z}”`);
    const pan = Math.max(-1, Math.min(1, d.x / this.o.land().W * 2 - 1)); this.o.klank.los(`${n} ${v.lexNu(d.letter).slaap || n}`, 1.6, (onder ? 70 : 105) + (d.id * 37 % 110) * (onder ? .4 : 1), onder ? .3 : .5, 0, pan); if (onder) this.o.klank.adem && navigator.vibrate && navigator.vibrate([8, 60, 8]);
  }
  dicht() { if (!this.aan) return; this.aan = false; this.o.klank.tast(0); this.w.remove(); this.o.klaar(this.gehoord); }
}
