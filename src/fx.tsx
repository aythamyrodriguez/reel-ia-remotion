import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadBangers} from '@remotion/google-fonts/Bangers';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {FPS} from './timeline';

export const {fontFamily: COMIC} = loadBangers('normal', {weights: ['400'], subsets: ['latin']});
export const {fontFamily: SANS} = loadMontserrat('normal', {weights: ['800', '900'], subsets: ['latin']});

export const BLUE = '#1E9BFF';
export const CYAN = '#4FD2FF';
export const NAVY = '#06173A';
export const W = 1080;
export const H = 1920;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const smooth = Easing.bezier(0.65, 0, 0.35, 1);
const outBack = Easing.bezier(0.34, 1.56, 0.64, 1);

// Tiempo absoluto (s) dentro de una escena que empieza en `start`
export const useT = (start: number) => start + useCurrentFrame() / FPS;

export const ramp = (t: number, t0: number, t1: number, a = 0, b = 1, ease = smooth) =>
  interpolate(t, [t0, t1], [a, b], {...clamp, easing: ease});

// ---------------- Cámara ----------------
export type CamKey = {t: number; x: number; y: number; z: number};
export type Shake = {t: number; amp: number; dur: number};

const camAt = (keys: CamKey[], t: number) => {
  if (t <= keys[0].t) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) {
      const p = smooth((t - a.t) / Math.max(0.001, b.t - a.t));
      return {t, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, z: a.z + (b.z - a.z) * p};
    }
  }
  return keys[keys.length - 1];
};

export const Camera: React.FC<{
  start: number;
  src: string;
  keys: CamKey[];
  shakes?: Shake[];
  children?: React.ReactNode; // capas en espacio-imagen (coordenadas 0..1)
}> = ({start, src, keys, shakes = [], children}) => {
  const t = useT(start);
  const c = camAt(keys, t);
  const z = Math.max(1.04, c.z);
  let tx = Math.min(0, Math.max(W - W * z, W / 2 - c.x * W * z));
  let ty = Math.min(0, Math.max(H - H * z, H / 2 - c.y * H * z));
  for (const s of shakes) {
    if (t >= s.t && t < s.t + s.dur) {
      const k = 1 - (t - s.t) / s.dur;
      tx += Math.sin(t * 95) * s.amp * k;
      ty += Math.cos(t * 83) * s.amp * k * 0.8;
    }
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: NAVY}}>
      <div style={{position: 'absolute', width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})`}}>
        <Img src={staticFile(src)} style={{width: W, height: H, display: 'block'}} />
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Personaje "marioneta": región difuminada de la propia imagen que se mueve sola
export const Puppet: React.FC<{
  start: number;
  src: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  from?: number;
  to?: number;
  motion: (t: number) => {s?: number; r?: number; dx?: number; dy?: number};
}> = ({start, src, cx, cy, rx, ry, from = -1, to = 999, motion}) => {
  const t = useT(start);
  if (t < from || t > to) return null;
  const m = motion(t);
  const mask = `radial-gradient(ellipse ${rx * 100}% ${ry * 100}% at ${cx * 100}% ${cy * 100}%, #000 55%, transparent 100%)`;
  return (
    <Img
      src={staticFile(src)}
      style={{
        position: 'absolute', inset: 0, width: W, height: H,
        WebkitMaskImage: mask, maskImage: mask,
        transformOrigin: `${cx * 100}% ${cy * 100}%`,
        transform: `translate(${m.dx ?? 0}px, ${m.dy ?? 0}px) rotate(${m.r ?? 0}deg) scale(${m.s ?? 1})`,
      }}
    />
  );
};

export const laugh = (t0: number) => (t: number) => ({
  s: 1 + 0.03 * Math.abs(Math.sin((t - t0) * 13)),
  r: Math.sin((t - t0) * 6.5) * 2.2,
  dy: -Math.abs(Math.sin((t - t0) * 13)) * 6,
});
export const shiver = (t: number) => ({dx: Math.sin(t * 70) * 2.5, dy: Math.cos(t * 55) * 1.5});
export const bob = (t: number) => ({dy: Math.sin(t * 5) * 9, r: Math.sin(t * 2.5) * 2});

// ---------------- Rótulos cómicos ----------------
const burstPath = (n: number, r1: number, r2: number, seed: string) => {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 ? r1 : r2 * (0.88 + random(`${seed}${i}`) * 0.24);
    pts.push(`${Math.cos(a) * r},${Math.sin(a) * r}`);
  }
  return `M${pts.join('L')}Z`;
};

export const Sticker: React.FC<{
  start: number;
  t0: number;
  t1: number;
  text: string;
  x: number;
  y: number;
  rot?: number;
  size?: number;
  fill?: string;
  ink?: string;
  burst?: string | null;
  stamp?: boolean;
}> = ({start, t0, t1, text, x, y, rot = -6, size = 120, fill = '#FFD43B', ink = NAVY, burst = '#ffffff', stamp = false}) => {
  const t = useT(start);
  if (t < t0 - 0.01 || t > t1 + 0.25) return null;
  const pop = stamp
    ? interpolate(t, [t0, t0 + 0.12], [2.6, 1], {...clamp, easing: Easing.in(Easing.quad)})
    : interpolate(t, [t0, t0 + 0.28], [0, 1], {...clamp, easing: outBack});
  const out = interpolate(t, [t1, t1 + 0.2], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});
  const wob = Math.sin((t - t0) * 9) * 2.5;
  const lines = text.split('\n');
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + wob}deg) scale(${pop * out})`, opacity: stamp ? interpolate(t, [t0, t0 + 0.06], [0, 1], clamp) : 1}}>
      {burst ? (
        <svg width={size * 8} height={size * 5} viewBox={`${-size * 4} ${-size * 2.5} ${size * 8} ${size * 5}`} style={{position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', overflow: 'visible'}}>
          <path d={burstPath(14, size * 0.95, size * 1.6, text)} transform={`scale(${0.75 + Math.max(...lines.map((l) => l.length)) * 0.075}, 1)`} fill={burst} stroke={NAVY} strokeWidth={10} strokeLinejoin="round" />
        </svg>
      ) : null}
      <div
        style={{
          position: 'relative', fontFamily: COMIC, fontSize: size, lineHeight: 0.95, color: fill, textAlign: 'center', whiteSpace: 'nowrap',
          WebkitTextStroke: `${size * 0.11}px ${ink}`, paintOrder: 'stroke fill', letterSpacing: 2,
          textShadow: `0 ${size * 0.08}px 0 ${ink}`,
          ...(stamp ? {border: `${size * 0.09}px solid ${fill}`, padding: `${size * 0.08}px ${size * 0.25}px`, borderRadius: size * 0.16, boxShadow: `0 0 0 ${size * 0.06}px ${ink}`} : {}),
        }}
      >
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
    </div>
  );
};

// ---------------- Transiciones / overlays de pantalla ----------------
export const Flash: React.FC<{start: number; t0: number; color?: string; dur?: number}> = ({start, t0, color = '#fff', dur = 0.3}) => {
  const t = useT(start);
  const o = interpolate(t, [t0 - 0.04, t0, t0 + dur], [0, 0.95, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{backgroundColor: color, opacity: o}} />;
};

export const SpeedLines: React.FC<{start: number; t0: number; dur?: number; color?: string}> = ({start, t0, dur = 0.45, color = '#ffffff'}) => {
  const t = useT(start);
  const o = interpolate(t, [t0 - 0.05, t0 + 0.05, t0 + dur], [0, 0.9, 0], clamp);
  if (o <= 0) return null;
  const lines = Array.from({length: 46}, (_, i) => {
    const a = (i / 46) * Math.PI * 2 + random(`a${i}`) * 0.1;
    const r0 = 380 + random(`r${i}`) * 260 + (t - t0) * 600;
    const len = 400 + random(`l${i}`) * 500;
    return {a, r0, len, w: 4 + random(`w${i}`) * 10};
  });
  return (
    <AbsoluteFill style={{opacity: o}}>
      <svg width={W} height={H}>
        {lines.map((l, i) => (
          <line key={i} x1={W / 2 + Math.cos(l.a) * l.r0} y1={H / 2 + Math.sin(l.a) * l.r0} x2={W / 2 + Math.cos(l.a) * (l.r0 + l.len)} y2={H / 2 + Math.sin(l.a) * (l.r0 + l.len)} stroke={color} strokeWidth={l.w} strokeLinecap="round" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export type Enter = 'whipL' | 'whipR' | 'punch' | 'none';

// Envoltorio de escena con entrada animada (látigo con desenfoque, golpe de zoom…)
export const Enterer: React.FC<{start: number; type: Enter; children: React.ReactNode}> = ({start, type, children}) => {
  const t = useT(start) - start;
  const D = 0.24;
  let transform = 'none';
  let blur = 0;
  if (type === 'whipL' || type === 'whipR') {
    const dir = type === 'whipL' ? 1 : -1;
    const x = interpolate(t, [0, D], [dir * W, 0], {...clamp, easing: Easing.out(Easing.cubic)});
    blur = interpolate(t, [0, D], [40, 0], clamp);
    transform = `translateX(${x}px) skewX(${dir * interpolate(t, [0, D], [-12, 0], clamp)}deg)`;
  } else if (type === 'punch') {
    const s = interpolate(t, [0, D], [1.6, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    blur = interpolate(t, [0, D], [30, 0], clamp);
    transform = `scale(${s}) rotate(${interpolate(t, [0, D], [-6, 0], clamp)}deg)`;
  }
  return <AbsoluteFill style={{transform, filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>{children}</AbsoluteFill>;
};

// ---------------- Partículas y efectos ----------------
export const Sparkles: React.FC<{start: number; t0: number; t1: number; x: number; y: number; spread?: number; color?: string; count?: number}> = ({start, t0, t1, x, y, spread = 260, color = '#FFE066', count = 18}) => {
  const t = useT(start);
  if (t < t0 || t > t1 + 0.6) return null;
  return (
    <>
      {Array.from({length: count}, (_, i) => {
        const birth = t0 + random(`b${i}${x}`) * (t1 - t0);
        const age = t - birth;
        if (age < 0 || age > 0.7) return null;
        const a = random(`sa${i}${x}`) * Math.PI * 2;
        const d = spread * (0.3 + random(`sd${i}`) * 0.7) * (0.4 + age);
        const s = Math.sin((age / 0.7) * Math.PI) * (24 + random(`ss${i}`) * 30);
        return (
          <svg key={i} width={s * 2} height={s * 2} viewBox="-1 -1 2 2" style={{position: 'absolute', left: x + Math.cos(a) * d - s, top: y + Math.sin(a) * d - s, transform: `rotate(${age * 300}deg)`}}>
            <path d="M0,-1 L0.22,-0.22 L1,0 L0.22,0.22 L0,1 L-0.22,0.22 L-1,0 L-0.22,-0.22Z" fill={color} />
          </svg>
        );
      })}
    </>
  );
};

export const Coins: React.FC<{start: number; t0: number; x: number; y: number; count?: number}> = ({start, t0, x, y, count = 12}) => {
  const t = useT(start);
  const age = t - t0;
  if (age < 0 || age > 1.4) return null;
  return (
    <>
      {Array.from({length: count}, (_, i) => {
        const vx = (random(`cx${i}`) - 0.5) * 900;
        const vy = -900 - random(`cy${i}`) * 700;
        const px = x + vx * age;
        const py = y + vy * age + 2200 * age * age;
        const spin = Math.cos(age * 14 + i);
        return (
          <div key={i} style={{position: 'absolute', left: px, top: py, width: 70, height: 70, transform: `scaleX(${spin})`, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #FFF3B0, #F5B700 55%, #B57F00)', border: `5px solid ${NAVY}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 36, color: '#8A5A00'}}>
            €
          </div>
        );
      })}
    </>
  );
};

export const Notification: React.FC<{start: number; t0: number; t1?: number; i: number; x: number; y: number}> = ({start, t0, t1 = 999, i, x, y}) => {
  const t = useT(start);
  if (t < t0 || t > t1 + 0.2) return null;
  const s = interpolate(t, [t0, t0 + 0.25], [0, 1], {...clamp, easing: outBack}) * interpolate(t, [t1, t1 + 0.15], [1, 0], clamp);
  const shake = Math.sin((t - t0) * 40) * Math.max(0, 1 - (t - t0) * 2) * 8;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 620, height: 128, transform: `translateX(${shake}px) scale(${s})`, transformOrigin: 'right center', background: 'rgba(255,255,255,0.97)', borderRadius: 34, border: `6px solid ${NAVY}`, boxShadow: '0 18px 40px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', boxSizing: 'border-box'}}>
      <div style={{width: 78, height: 78, borderRadius: 22, background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width="48" height="48" viewBox="0 0 24 24"><path d="M4 4h16v11H8l-4 4z" fill="#fff" /><circle cx="9" cy="9.5" r="1.3" fill="#25D366" /><circle cx="12.5" cy="9.5" r="1.3" fill="#25D366" /><circle cx="16" cy="9.5" r="1.3" fill="#25D366" /></svg>
      </div>
      <div style={{fontFamily: SANS, color: NAVY, flex: 1}}>
        <div style={{fontWeight: 900, fontSize: 36}}>Cliente {i}</div>
        <div style={{fontWeight: 800, fontSize: 28, opacity: 0.6}}>{['¿Me pasas precio?', '¿Hola? ¿Hay alguien?', 'Vale, pregunto a otro…'][i - 1]}</div>
      </div>
      <div style={{width: 56, height: 56, borderRadius: 28, background: '#FF3B30', color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i}</div>
    </div>
  );
};

// Telaraña que se dibuja (coordenadas en espacio-imagen, px sobre 1080x1920)
export const Cobweb: React.FC<{start: number; t0: number; cx: number; cy: number; r: number}> = ({start, t0, cx, cy, r}) => {
  const t = useT(start);
  const p = ramp(t, t0, t0 + 1.1, 0, 1, Easing.out(Easing.cubic));
  if (p <= 0) return null;
  const spokes = 10;
  const rings = 5;
  const pt = (a: number, rr: number) => `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr * 0.6}`;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g stroke="#ffffff" strokeOpacity={0.9} fill="none" strokeWidth={3}>
        {Array.from({length: spokes}, (_, i) => {
          const a = (i / spokes) * Math.PI * 2;
          return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * r * p} y2={cy + Math.sin(a) * r * 0.6 * p} />;
        })}
        {Array.from({length: rings}, (_, k) => {
          const rr = (r * (k + 1)) / rings;
          const prog = Math.max(0, Math.min(1, p * rings - k * 0.6));
          const pts = Array.from({length: spokes + 1}, (_, i) => pt((i / spokes) * Math.PI * 2, rr * (0.92 + 0.08 * Math.sin(i * 1.7))));
          const len = 2 * Math.PI * rr * 1.3;
          return <polyline key={k} points={pts.join(' ')} strokeDasharray={len} strokeDashoffset={len * (1 - prog)} />;
        })}
      </g>
    </svg>
  );
};

export const Dust: React.FC<{start: number; t0: number; t1: number}> = ({start, t0, t1}) => {
  const t = useT(start);
  if (t < t0 || t > t1) return null;
  const o = Math.min(ramp(t, t0, t0 + 0.4), 1 - ramp(t, t1 - 0.3, t1));
  return (
    <AbsoluteFill style={{opacity: o}}>
      {Array.from({length: 40}, (_, i) => {
        const x = random(`dx${i}`) * W + Math.sin(t * 0.8 + i) * 30;
        const y = ((random(`dy${i}`) * H - (t - t0) * (30 + random(`dv${i}`) * 50)) % H + H) % H;
        const s = 4 + random(`ds${i}`) * 9;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, background: '#E8DCC0', opacity: 0.55}} />;
      })}
    </AbsoluteFill>
  );
};

export const Glow: React.FC<{start: number; t0: number; x: number; y: number; r: number; color?: string}> = ({start, t0, x, y, r, color = CYAN}) => {
  const t = useT(start);
  const o = ramp(t, t0, t0 + 0.4) * (0.55 + 0.25 * Math.sin(t * 6));
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity: o, mixBlendMode: 'screen'}} />;
};

export const Ring: React.FC<{start: number; t0: number; x: number; y: number; color?: string}> = ({start, t0, x, y, color = '#3BEA7A'}) => {
  const t = useT(start);
  const age = t - t0;
  if (age < 0 || age > 0.8) return null;
  const s = 40 + age * 260;
  return <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', border: `${10 * (1 - age / 0.8)}px solid ${color}`, opacity: 1 - age / 0.8}} />;
};

export const Chip: React.FC<{start: number; t0: number; t1?: number; x: number; y: number; text: string; color?: string}> = ({start, t0, t1 = 999, x, y, text, color = '#18C964'}) => {
  const t = useT(start);
  if (t < t0 || t > t1 + 0.2) return null;
  const s = interpolate(t, [t0, t0 + 0.3], [0, 1], {...clamp, easing: outBack}) * interpolate(t, [t1, t1 + 0.15], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: '#fff', border: `6px solid ${NAVY}`, borderRadius: 60, padding: '14px 30px 14px 18px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: `0 10px 0 ${NAVY}`, whiteSpace: 'nowrap'}}>
      <div style={{width: 58, height: 58, borderRadius: 30, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width="36" height="36" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 40, color: NAVY}}>{text}</div>
    </div>
  );
};

export const LogoBug: React.FC<{start: number; t0: number}> = ({start, t0}) => {
  const t = useT(start);
  const s = interpolate(t, [t0, t0 + 0.35], [0, 1], {...clamp, easing: outBack});
  return (
    <div style={{position: 'absolute', left: 64, top: 236, transform: `scale(${s})`, transformOrigin: 'left top', background: 'rgba(255,255,255,0.92)', borderRadius: 26, padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,30,80,0.35)'}}>
      <Img src={staticFile('img/logo.png')} style={{width: 150, display: 'block'}} />
    </div>
  );
};
