// Zij doen het voor. Er staat nergens wat je kunt doen; je ziet het iemand doen, en probeert het zelf.
const SOORT = { tik: 'tik', fluister: 'tik', klop: 'tik', regen: 'houd', adem: 'houd', vlek: 'houd', schapen: 'sleep', zoom: 'knijp', nacht: 'tik' };
export class Voordoen {
  constructor(o) { this.o = o; this.a = null; }
  stop() { if (this.a) { this.a.el.remove(); this.a = null; } }
  // plek: [x, y] op het land, of een knop op het scherm
  toon(w, plek, tijd, sec = 13) { this.stop(); const s = SOORT[w]; if (!s || !plek) return; const el = document.createElement('div'); el.className = 'voor ' + s; el.setAttribute('aria-hidden', 'true'); for (let i = 0; i < (s === 'knijp' ? 2 : 1); i++) el.append(document.createElement('i')); document.body.append(el); this.a = { el, plek, t: tijd + 1.6, sec }; el.style.opacity = 0; }
  loop(tijd) { const a = this.a; if (!a) return; if (tijd - a.t > a.sec) { this.stop(); return; } let p; if (a.plek.getBoundingClientRect) { const r = a.plek.getBoundingClientRect(); p = [r.left + r.width / 2, r.top + r.height / 2]; } else { const b = this.o.beeld; p = b.projecteer(a.plek[0], Math.max(0, b.hoogte(a.plek[0], a.plek[1])), a.plek[1]); } const uit = !p || tijd < a.t || p[1] < 10 || p[1] > innerHeight || p[0] < 0 || p[0] > innerWidth; a.el.style.opacity = uit ? 0 : 1; if (p) a.el.style.transform = `translate(${p[0]}px,${p[1]}px)`; }
}
