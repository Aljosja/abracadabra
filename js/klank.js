// Het eiland zingt zijn eigen woord, duizenden keren vertraagd.
import { hash } from './toeval.js';
import { kaal } from './taal.js';
const FORM = { a: [800, 1250, 2600], e: [460, 1900, 2550], i: [290, 2250, 2950], o: [430, 820, 2500], u: [320, 1500, 2300], y: [300, 1900, 2500] };
const SIS = { s: 6200, z: 5000, f: 3800, v: 3000, c: 5200, x: 4200, h: 1500, g: 1100, k: 1900, t: 4200, p: 900, b: 500, d: 2600, j: 2300, q: 1500, w: 700 };
export class Klank {
  constructor() { this.aan = false; }
  start() {
    if (this.ac) { this.ac.resume(); this.m.gain.setTargetAtTime(.8, this.ac.currentTime, .6); this.aan = true; return; }
    const ac = this.ac = new (window.AudioContext || window.webkitAudioContext)(), m = this.m = ac.createGain(); m.gain.value = 0; m.gain.setTargetAtTime(.8, ac.currentTime, 1.2);
    const comp = ac.createDynamicsCompressor(); m.connect(comp).connect(ac.destination); this.aan = true;
    const n = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = n.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; } this.ruis = n;
    // galm
    const ir = ac.createBuffer(2, ac.sampleRate * 3.5, ac.sampleRate); for (let k = 0; k < 2; k++) { const c = ir.getChannelData(k); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / c.length, 2.6); }
    const galm = this.galm = ac.createConvolver(); galm.buffer = ir; const gg = ac.createGain(); gg.gain.value = .5; galm.connect(gg).connect(m);
    const bron = (f, type, q) => { const s = ac.createBufferSource(); s.buffer = n; s.loop = true; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(m); s.start(Math.random()); return { b, g }; };
    const zee = bron(420, 'lowpass', .3); zee.g.gain.value = .07; const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .09; lg.gain.value = .045; lfo.connect(lg).connect(zee.g.gain); lfo.start();
    this.regen = bron(3200, 'highpass', .4); this.sis = bron(4000, 'bandpass', 2.5); this.sis.g.connect(galm);
    this.koor = ac.createGain(); this.koor.gain.value = 0; this.koor.connect(galm); const dr = ac.createGain(); dr.gain.value = .35; this.koor.connect(dr).connect(m);
    this.filters = [0, 1, 2].map(i => { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = [7, 11, 13][i]; const g = ac.createGain(); g.gain.value = [1, .6, .28][i]; f.connect(g).connect(this.koor); return f; });
    this.stemmen = [1, 1.004, .5, 1.498].map((v, i) => { const o = ac.createOscillator(); o.type = 'sawtooth'; const g = ac.createGain(); g.gain.value = [.16, .14, .2, .07][i]; const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 4.2 + i * .37; vg.gain.value = 1.1; vib.connect(vg).connect(o.detune); vg.gain.value = 9; vib.start(); o.connect(g); this.filters.forEach(f => g.connect(f)); o.start(); return { o, v }; });
    this.woord && this.zing(this.woord);
  }
  stop() { if (this.ac) this.m.gain.setTargetAtTime(0, this.ac.currentTime, .3); this.aan = false; }
  zing(woord) {
    this.woord = woord; clearTimeout(this.t); if (!this.ac) return; const k = kaal(woord) || 'a', grond = 98 * Math.pow(2, [0, 2, 3, 5, 7, 8, 10][hash(k) % 7] / 12), schaal = [0, 0, 3, 5, 7, 3, 0, -2]; let i = 0;
    const volg = () => {
      const l = k[i % k.length], t = this.ac.currentTime, f = FORM[l]; let duur = 5200;
      if (f) { this.filters.forEach((b, j) => b.frequency.setTargetAtTime(f[j], t, 1.1)); this.koor.gain.setTargetAtTime(.34, t, 1.3); this.sis.g.gain.setTargetAtTime(0, t, .4); }
      else { duur = 1900; const nas = 'mnlr'.includes(l); if (nas) this.filters.forEach((b, j) => b.frequency.setTargetAtTime([250, 1100, 2300][j], t, .5)); this.koor.gain.setTargetAtTime(nas ? .22 : .05, t, .6); if (SIS[l]) { this.sis.b.frequency.setValueAtTime(SIS[l], t); this.sis.g.gain.setTargetAtTime(.022, t, .35); this.sis.g.gain.setTargetAtTime(0, t + .8, .4); } }
      const no = schaal[(i + hash(k)) % schaal.length]; this.stemmen.forEach(s => s.o.frequency.setTargetAtTime(grond * s.v * Math.pow(2, no / 12), t, .5));
      i++; if (i % k.length === 0) duur += 2600; this.t = setTimeout(volg, duur);
    }; volg();
  }
  bui(v) { if (this.ac) this.regen.g.gain.setTargetAtTime(v * .11, this.ac.currentTime, .15); }
  tik(g = 1) { // gebeurtenis
    if (!this.ac || !this.aan) return; const t = this.ac.currentTime, k = hash(this.woord || 'a'), f = 196 * Math.pow(2, [0, 3, 5, 7, 10, 12, 15][(this.n = (this.n || k) * 7 + 3 >>> 0) % 7] / 12);
    for (const [m, a, d] of [[1, .05, 1.8], [2.76, .018, .7], [5.4, .007, .3]]) { const o = this.ac.createOscillator(), e = this.ac.createGain(); o.frequency.value = f * m; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * (.6 + g * .35), t + .006); e.gain.exponentialRampToValueAtTime(1e-4, t + d * (1 + g * .4)); o.connect(e); e.connect(this.galm); e.connect(this.m); o.start(t); o.stop(t + d * 3); }
  }
}
