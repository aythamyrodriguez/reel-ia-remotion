// Sonidos cómicos extra para las onomatopeyas del reel 2 (sintetizados, sin samples de terceros).
// Uso: node scripts/gen-sfx2.mjs -> public/audio/sfx2/*.wav
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const OUT = 'public/audio/sfx2';
fs.mkdirSync(OUT, {recursive: true});
let seed = 777;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const buf = (s) => new Float32Array(Math.ceil(s * SR));

function save(name, o) {
  let peak = 0;
  for (const v of o) peak = Math.max(peak, Math.abs(v));
  const g = peak ? 0.89 / peak : 1;
  const b = Buffer.alloc(44 + o.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + o.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(o.length * 2, 40);
  o.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * g)) * 32767), 44 + i * 2));
  fs.writeFileSync(path.join(OUT, `${name}.wav`), b);
}

function tone(o, t, f0, dur, amp, {type = 'sine', f1 = f0, decay = 4, attack = 0.004, vib = 0} = {}) {
  const s = Math.floor(t * SR), n = Math.floor(dur * SR);
  let ph = 0;
  for (let i = 0; i < n && s + i < o.length; i++) {
    const x = i / n;
    const f = f0 * Math.pow(f1 / f0, x) * (1 + vib * Math.sin((2 * Math.PI * 7 * i) / SR));
    ph += (2 * Math.PI * f) / SR;
    const w = type === 'square' ? (Math.sin(ph) > 0 ? 0.6 : -0.6) : type === 'saw' ? ((ph / (2 * Math.PI)) % 1) * 2 - 1 : type === 'tri' ? (2 / Math.PI) * Math.asin(Math.sin(ph)) : Math.sin(ph);
    const env = Math.min(1, i / (attack * SR)) * Math.exp(-decay * x) * (i > n - 150 ? (n - i) / 150 : 1);
    o[s + i] += w * amp * env;
  }
}
function noise(o, t, dur, amp, {lp = 0.5, lp1 = lp, hp = 0, decay = 6} = {}) {
  const s = Math.floor(t * SR), n = Math.floor(dur * SR);
  let y = 0, prev = 0;
  for (let i = 0; i < n && s + i < o.length; i++) {
    const x = i / n, k = lp + (lp1 - lp) * x;
    y += k * (rnd() - y);
    let v = y;
    if (hp) { const h = v - prev; prev = v; v = h * hp + v * (1 - hp); }
    o[s + i] += v * amp * Math.exp(-decay * x) * Math.min(1, i / 60);
  }
}

// ¡GLUP! trago nervioso
{ const o = buf(0.5); tone(o, 0, 900, 0.12, 1, {f1: 250, decay: 3}); tone(o, 0.16, 700, 0.14, 0.8, {f1: 180, decay: 3}); save('glup', o); }
// ¡POP! corcho
{ const o = buf(0.6); noise(o, 0, 0.03, 1, {lp: 0.9, hp: 1, decay: 4}); tone(o, 0.005, 600, 0.18, 0.9, {f1: 1500, decay: 6}); noise(o, 0.05, 0.5, 0.25, {lp: 0.6, hp: 1, decay: 3}); save('cork', o); }
// ¡PUF! nube de humo
{ const o = buf(0.8); noise(o, 0, 0.75, 1, {lp: 0.35, lp1: 0.03, decay: 4}); tone(o, 0, 160, 0.4, 0.4, {f1: 60, decay: 5}); save('puf', o); }
// ¡BIP BIP!
{ const o = buf(0.5); tone(o, 0, 1760, 0.09, 0.6, {type: 'square', decay: 1}); tone(o, 0.16, 2093, 0.09, 0.6, {type: 'square', decay: 1}); save('bipbip', o); }
// ¡CLINK! brindis de tazas
{ const o = buf(1); [2637, 3951, 5274, 6645].forEach((f, k) => tone(o, k * 0.004, f, 0.9, 0.4 / (k + 1), {decay: 6})); noise(o, 0, 0.02, 0.6, {lp: 0.9, hp: 1}); save('clink', o); }
// Sello (golpe seco)
{ const o = buf(0.5); tone(o, 0, 180, 0.3, 1, {f1: 70, decay: 9}); noise(o, 0, 0.08, 0.8, {lp: 0.4, decay: 10}); save('stamp', o); }
// ¡COF COF! polvo
{ const o = buf(0.8); [0, 0.32].forEach((t) => { noise(o, t, 0.2, 1, {lp: 0.5, lp1: 0.15, decay: 5}); tone(o, t, 220, 0.15, 0.3, {f1: 150, decay: 6, type: 'saw'}); }); save('cough', o); }
// ¡YUJUU! subida alegre
{ const o = buf(0.9); tone(o, 0, 330, 0.35, 0.8, {type: 'tri', f1: 880, decay: 1, vib: 0.02}); tone(o, 0.35, 880, 0.45, 0.8, {type: 'tri', f1: 990, decay: 2, vib: 0.05}); save('yuju', o); }
// ¡BUAAA! llanto cómico (sierra con vibrato descendente)
{ const o = buf(1.5); tone(o, 0, 520, 1.4, 0.7, {type: 'saw', f1: 300, decay: 1.2, vib: 0.06, attack: 0.05}); save('buaa', o); }
// ¡NOOO! grito descendente
{ const o = buf(1.3); tone(o, 0, 700, 1.2, 0.7, {type: 'saw', f1: 220, decay: 1.5, vib: 0.04, attack: 0.03}); tone(o, 0, 1050, 1.2, 0.25, {type: 'square', f1: 330, decay: 2}); save('nooo', o); }
// ¡FIUUU! silbido de huida
{ const o = buf(0.7); tone(o, 0, 2400, 0.6, 0.5, {f1: 600, decay: 1.5}); noise(o, 0, 0.6, 0.4, {lp: 0.2, decay: 3}); save('fiuu', o); }
console.log('sfx2 listos');
