// Genera música y efectos 100 % sintetizados por código (sin samples de terceros).
// Uso: node scripts/gen-audio.mjs  ->  public/audio/music.wav + public/audio/sfx/*.wav
import fs from 'node:fs';
import path from 'node:path';

const SR = 44100;
const OUT = 'public/audio';
fs.mkdirSync(path.join(OUT, 'sfx'), {recursive: true});

// ---------- utilidades ----------
const buf = (sec) => new Float32Array(Math.ceil(sec * SR));
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function writeWav(file, chL, chR = chL) {
  // normaliza a -1 dBFS
  let peak = 0;
  for (let i = 0; i < chL.length; i++) peak = Math.max(peak, Math.abs(chL[i]), Math.abs(chR[i]));
  const g = peak > 0 ? 0.89 / peak : 1;
  const n = chL.length;
  const b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, chL[i] * g)) * 32767), 44 + i * 4);
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, chR[i] * g)) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(path.join(OUT, file), b);
}

// Karplus-Strong (pizzicato / pluck)
function pluck(out, t, freq, dur, amp, bright = 0.5) {
  const start = Math.floor(t * SR);
  const N = Math.max(2, Math.round(SR / freq));
  const ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = rnd();
  let idx = 0;
  const len = Math.floor(dur * SR);
  for (let i = 0; i < len && start + i < out.length; i++) {
    const a = ring[idx], b2 = ring[(idx + 1) % N];
    const v = (a * bright + b2 * (1 - bright)) * 0.996;
    ring[idx] = v;
    idx = (idx + 1) % N;
    const env = i < len - 400 ? 1 : (len - i) / 400;
    out[start + i] += a * amp * env;
  }
}

function tone(out, t, freq, dur, amp, {type = 'sine', attack = 0.005, decay = 4, glideTo = null, vib = 0} = {}) {
  const start = Math.floor(t * SR);
  const len = Math.floor(dur * SR);
  let ph = 0;
  for (let i = 0; i < len && start + i < out.length; i++) {
    const x = i / len;
    const f = (glideTo ? freq * Math.pow(glideTo / freq, x) : freq) * (1 + vib * Math.sin(2 * Math.PI * 6 * i / SR));
    ph += (2 * Math.PI * f) / SR;
    let s;
    if (type === 'sine') s = Math.sin(ph);
    else if (type === 'tri') s = (2 / Math.PI) * Math.asin(Math.sin(ph));
    else if (type === 'square') s = Math.sin(ph) > 0 ? 0.6 : -0.6;
    else s = ((ph / (2 * Math.PI)) % 1) * 2 - 1; // saw
    const env = Math.min(1, i / (attack * SR)) * Math.exp(-decay * x) * (i > len - 200 ? (len - i) / 200 : 1);
    out[start + i] += s * amp * env;
  }
}

function noise(out, t, dur, amp, {hp = 0, lpStart = 1, lpEnd = 1, decay = 6, attack = 0.002} = {}) {
  const start = Math.floor(t * SR);
  const len = Math.floor(dur * SR);
  let lp = 0, prev = 0;
  for (let i = 0; i < len && start + i < out.length; i++) {
    const x = i / len;
    const k = lpStart + (lpEnd - lpStart) * x; // coef 0..1
    const n = rnd();
    lp += k * (n - lp);
    let s = lp;
    if (hp) { const h = s - prev; prev = s; s = h * hp + s * (1 - hp); }
    const env = Math.min(1, i / (attack * SR)) * Math.exp(-decay * x);
    out[start + i] += s * amp * env;
  }
}

const kick = (o, t, a = 1) => tone(o, t, 140, 0.28, a, {glideTo: 42, decay: 7});
const hat = (o, t, a = 0.25) => noise(o, t, 0.05, a, {hp: 1, decay: 10});
const clap = (o, t, a = 0.5) => { noise(o, t, 0.12, a, {hp: 0.7, lpStart: 0.6, lpEnd: 0.3, decay: 9}); noise(o, t + 0.012, 0.1, a * 0.7, {hp: 0.7, decay: 10}); };

// ---------- MÚSICA ----------
const TOTAL = 32.6;
const SWITCH = 15.45; // aparece la solución
const BPM = 128, B = 60 / BPM;
const L = buf(TOTAL), R = buf(TOTAL);
const both = (fn) => { fn(L); fn(R); };

// Parte A: "pasos sigilosos" en La menor, pizzicato staccato
const progA = [[57, 60, 64], [57, 60, 64], [53, 57, 60], [52, 56, 59]]; // Am Am F E
for (let t = 0, bar = 0; t < SWITCH - 0.05; t += 4 * B, bar++) {
  const ch = progA[bar % 4];
  for (let beat = 0; beat < 4; beat++) {
    const tb = t + beat * B;
    if (tb >= SWITCH) break;
    pluck(L, tb, midi(ch[0] - 12), 0.35, 0.55, 0.35); pluck(R, tb, midi(ch[0] - 12), 0.35, 0.55, 0.35);
    const off = tb + B / 2;
    if (off < SWITCH) {
      const n = ch[(beat + 1) % 3] + 12;
      pluck(L, off, midi(n), 0.18, 0.32, 0.6);
      pluck(R, off + 0.004, midi(n), 0.18, 0.22, 0.6);
    }
    if (beat % 2 === 1) both((o) => hat(o, tb, 0.12));
  }
}
// Parte B: brillante, Do mayor, con bombo y palmas
const progB = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; // C G Am F
for (let t = SWITCH, bar = 0; t < 31.25; t += 4 * B, bar++) {
  const ch = progB[bar % 4];
  for (let beat = 0; beat < 4; beat++) {
    const tb = t + beat * B;
    if (tb >= 31.25) break;
    both((o) => kick(o, tb, beat % 2 === 0 ? 0.9 : 0.55));
    if (beat % 2 === 1) both((o) => clap(o, tb, 0.35));
    both((o) => tone(o, tb, midi(ch[0] - 24), B * 0.9, 0.5, {type: 'tri', decay: 3}));
    for (let e = 0; e < 2; e++) {
      const te = tb + e * B / 2;
      const n = ch[(beat * 2 + e) % 3] + 12;
      pluck(L, te, midi(n), 0.25, 0.3, 0.7);
      pluck(R, te + 0.006, midi(n + (e ? 7 : 0)), 0.25, 0.22, 0.7);
      both((o) => hat(o, te + B / 4, 0.08));
    }
  }
}
// Golpe final (CTA) + cola
both((o) => { [60, 64, 67, 72].forEach((n) => tone(o, 31.25, midi(n), 1.3, 0.22, {type: 'saw', decay: 3})); kick(o, 31.25, 1); });
// fade out final
for (let i = 0; i < L.length; i++) { const t = i / SR; const f = t > 31.9 ? Math.max(0, 1 - (t - 31.9) / 0.7) : 1; L[i] *= f; R[i] *= f; }
writeWav('music.wav', L, R);

// ---------- EFECTOS ----------
const sfx = (name, sec, fn) => { const o = buf(sec); fn(o); writeWav(`sfx/${name}.wav`, o); };

sfx('impact', 1.2, (o) => { tone(o, 0, 110, 1.1, 1, {glideTo: 32, decay: 4}); noise(o, 0, 0.5, 0.7, {lpStart: 0.5, lpEnd: 0.05, decay: 6}); });
sfx('whoosh', 0.55, (o) => { const len = o.length; let lp = 0; for (let i = 0; i < len; i++) { const x = i / len; const k = 0.03 + 0.5 * Math.sin(Math.PI * x); lp += k * (rnd() - lp); o[i] = lp * Math.sin(Math.PI * x) ** 2; } });
sfx('ding', 0.9, (o) => { tone(o, 0, 1318.5, 0.8, 0.6, {decay: 6}); tone(o, 0.09, 1760, 0.8, 0.6, {decay: 6}); tone(o, 0.09, 3520, 0.4, 0.1, {decay: 9}); });
sfx('cash', 1.0, (o) => { noise(o, 0, 0.04, 0.8, {hp: 1, decay: 8}); [2093, 3136, 4186, 5274].forEach((f, k) => tone(o, 0.05 + k * 0.012, f, 0.9, 0.35, {decay: 5})); tone(o, 0.2, 2637, 0.7, 0.3, {decay: 5}); });
sfx('pop', 0.25, (o) => tone(o, 0, 420, 0.2, 1, {glideTo: 1400, decay: 10}));
sfx('boing', 0.7, (o) => tone(o, 0, 180, 0.65, 0.9, {glideTo: 420, decay: 3, vib: 0.12, type: 'tri'}));
sfx('magic', 1.2, (o) => { for (let k = 0; k < 14; k++) tone(o, k * 0.06, midi(84 + ((k * 5) % 12)), 0.5, 0.25, {decay: 6}); });
sfx('wind', 1.6, (o) => { const len = o.length; let lp = 0; for (let i = 0; i < len; i++) { const x = i / len; const k = 0.02 + 0.03 * Math.sin(2 * Math.PI * 1.5 * x) ** 2; lp += k * (rnd() - lp); o[i] = lp * Math.sin(Math.PI * x); } tone(o, 0.1, 520, 1.3, 0.06, {glideTo: 380, decay: 1, vib: 0.03}); });
sfx('fail', 0.9, (o) => { tone(o, 0, 520, 0.35, 0.6, {type: 'square', glideTo: 260, decay: 2}); tone(o, 0.35, 260, 0.5, 0.6, {type: 'square', glideTo: 120, decay: 2}); });
sfx('tech', 1.3, (o) => { [72, 76, 79, 84, 88, 91].forEach((n, k) => tone(o, k * 0.07, midi(n), 0.35, 0.3, {type: 'square', decay: 7})); tone(o, 0, 200, 1.2, 0.25, {glideTo: 1600, decay: 2, type: 'saw'}); noise(o, 0, 1.2, 0.08, {hp: 1, decay: 2}); });
sfx('wahwah', 2.2, (o) => { [[311, 0.42], [293, 0.42], [277, 0.42], [262, 0.9]].reduce((t, [f, d], k) => { tone(o, t, f, d, 0.7, {type: 'saw', decay: 1, vib: k === 3 ? 0.03 : 0.01, attack: 0.04}); return t + d; }, 0); });
// "Risa" cómica sintetizada: pulsos glotales filtrados en /a/ con aspiración
sfx('laugh', 1.6, (o) => {
  for (let k = 0; k < 6; k++) {
    const t0 = k * 0.2, d = 0.15, f0 = 260 - k * 14;
    noise(o, t0, 0.04, 0.25, {hp: 0.8, decay: 4});
    const s = Math.floor((t0 + 0.03) * SR), len = Math.floor(d * SR);
    let ph = 0, y1 = 0, y2 = 0, z1 = 0, z2 = 0;
    const res = (f, r) => [2 * r * Math.cos(2 * Math.PI * f / SR), -r * r];
    const [a1, a2] = res(800, 0.97), [b1, b2] = res(1250, 0.96);
    for (let i = 0; i < len; i++) {
      ph += f0 * (1 - 0.15 * i / len) / SR;
      const pulse = (ph % 1) < 0.08 ? 1 : 0;
      const y = pulse + a1 * y1 + a2 * y2; y2 = y1; y1 = y;
      const z = pulse + b1 * z1 + b2 * z2; z2 = z1; z1 = z;
      const env = Math.sin(Math.PI * i / len);
      o[s + i] += (y * 0.06 + z * 0.04) * env;
    }
  }
});
console.log('Audio generado en', OUT);
