// Het icoon is een echt land: de letter "a", van boven gezien.
import { createRequire } from 'module'; import { spawn } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), w = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const s = spawn('python3', ['-m', 'http.server', '8131', '-d', w], { stdio: 'ignore' }), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [n, m, r] of [['icon-512', 512, .055], ['icon-192', 192, .055], ['maskable-512', 512, .17]]) {
  const p = await b.newPage({ viewport: { width: m, height: m } }); await new Promise(o => setTimeout(o, 400)); await p.goto('http://localhost:8131/?test'); await p.evaluate(async r => {
    window.__stil = 1; const { zetWoord, vorm } = await import('./js/land.js'); await document.fonts.load('700 20px "Averia Serif Libre"'); const z = zetWoord('a', 512, r), l = { ...z, ...vorm(z, 'a') }, B = __app.beeld;
    document.body.style.background = '#000'; for (const e of document.querySelectorAll('body>*:not(#wereld)')) e.style.display = 'none'; B.land(l); B.rijs = 1; B.voetPx = 0; B.schets = false; B.zonhoek = .55; B.cam = { x: l.W / 2, z: l.H / 2, zoom: r < .1 ? .13 : .05, draai: 0 }; B.schets = false; await new Promise(o => setTimeout(o, 300)); B.teken(3); await new Promise(o => requestAnimationFrame(o));
  }, r); await p.screenshot({ path: `${w}/icons/${n}.png` }); await p.close();
} await b.close(); s.kill();
