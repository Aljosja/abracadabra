import { vorm } from './land.js';
onmessage = e => { const u = vorm(e.data.z, e.data.woord); postMessage(u, [u.tex.buffer, u.gewest.buffer]); };
