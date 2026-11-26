import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {BLUE, Chip, Coins, COMIC, CYAN, Flash, NAVY, SANS, Sparkles, SpeedLines, Sticker} from './fx';

// Reel 2 (vídeo de CapCut) + onomatopeyas, etiquetas cómicas y sonidos.
// Los subtítulos del vídeo original ocupan y≈1100-1300, así que los rótulos van arriba (230-800) o abajo (1380-1500).
export const REEL2_SECONDS = 32.4;
const FPS = 30;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const outBack = Easing.bezier(0.34, 1.56, 0.64, 1);

// Golpes de cámara sobre el vídeo base: [segundo, intensidad]
const HITS: [number, number][] = [[0.15, 22], [2.0, 10], [7.35, 10], [8.1, 12], [11.05, 14], [13.1, 10], [14.05, 16], [16.0, 14], [26.0, 20], [28.0, 16], [29.05, 12]];

const Shaker: React.FC<{children: React.ReactNode}> = ({children}) => {
  const t = useCurrentFrame() / FPS;
  let dx = 0, dy = 0, s = 1;
  for (const [h, amp] of HITS) {
    const age = t - h;
    if (age >= 0 && age < 0.35) {
      const k = 1 - age / 0.35;
      dx += Math.sin(age * 90) * amp * k;
      dy += Math.cos(age * 77) * amp * 0.8 * k;
      s = Math.max(s, 1 + 0.05 * k);
    }
  }
  return <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${Math.max(s, 1.03)})`}}>{children}</AbsoluteFill>;
};

// Etiqueta con flecha que señala algo de la escena
const Tag: React.FC<{t0: number; t1: number; text: string; x: number; y: number; rot?: number; arrow?: 'left' | 'right' | 'down' | 'up' | null; bg?: string; ink?: string; size?: number}> = ({t0, t1, text, x, y, rot = -4, arrow = null, bg = '#FFFFFF', ink = NAVY, size = 46}) => {
  const t = useCurrentFrame() / FPS;
  if (t < t0 || t > t1 + 0.2) return null;
  const s = interpolate(t, [t0, t0 + 0.25], [0, 1], {...clamp, easing: outBack}) * interpolate(t, [t1, t1 + 0.18], [1, 0], clamp);
  const bob = Math.sin((t - t0) * 6) * 5;
  const a = 34;
  const tri: Record<string, React.CSSProperties> = {
    left: {left: -a + 6, top: '50%', marginTop: -a / 2, borderTop: `${a / 2}px solid transparent`, borderBottom: `${a / 2}px solid transparent`, borderRight: `${a}px solid ${ink}`},
    right: {right: -a + 6, top: '50%', marginTop: -a / 2, borderTop: `${a / 2}px solid transparent`, borderBottom: `${a / 2}px solid transparent`, borderLeft: `${a}px solid ${ink}`},
    down: {bottom: -a + 6, left: '50%', marginLeft: -a / 2, borderLeft: `${a / 2}px solid transparent`, borderRight: `${a / 2}px solid transparent`, borderTop: `${a}px solid ${ink}`},
    up: {top: -a + 6, left: '50%', marginLeft: -a / 2, borderLeft: `${a / 2}px solid transparent`, borderRight: `${a / 2}px solid transparent`, borderBottom: `${a}px solid ${ink}`},
  };
  return (
    <div style={{position: 'absolute', left: x, top: y + bob, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`}}>
      <div style={{position: 'relative', background: bg, border: `7px solid ${ink}`, borderRadius: 22, padding: '12px 26px', boxShadow: `0 10px 0 ${ink}`, fontFamily: SANS, fontWeight: 900, fontSize: size, color: ink, whiteSpace: 'nowrap', letterSpacing: 1}}>
        {text}
        {arrow ? <div style={{position: 'absolute', width: 0, height: 0, ...tri[arrow]}} /> : null}
      </div>
    </div>
  );
};

// Ráfaga de "¡DING!" alrededor del móvil
const Ding: React.FC<{t0: number; x: number; y: number; rot: number}> = ({t0, x, y, rot}) => <Sticker start={0} t0={t0} t1={t0 + 0.55} text="¡DING!" x={x} y={y} rot={rot} size={74} fill="#25D366" burst="#ffffff" />;

// Gotas de sudor/lágrimas que saltan
const Drops: React.FC<{t0: number; t1: number; x: number; y: number}> = ({t0, t1, x, y}) => {
  const t = useCurrentFrame() / FPS;
  if (t < t0 || t > t1) return null;
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const age = ((t - t0 + i * 0.18) % 0.7) / 0.7;
        const dir = i % 2 ? 1 : -1;
        return <div key={i} style={{position: 'absolute', left: x + dir * (40 + age * 110), top: y - 30 + age * 160 - Math.sin(age * Math.PI) * 120, width: 34, height: 46, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: CYAN, border: `5px solid ${NAVY}`, opacity: 1 - age, transform: `rotate(${dir * 30}deg)`}} />;
      })}
    </>
  );
};

// Contador rojo de mensajes sin leer
const Badge: React.FC<{t0: number; t1: number; x: number; y: number}> = ({t0, t1, x, y}) => {
  const t = useCurrentFrame() / FPS;
  if (t < t0 || t > t1 + 0.2) return null;
  const n = Math.min(99, Math.floor(interpolate(t, [t0, t0 + 0.8], [1, 99], clamp)));
  const s = interpolate(t, [t0, t0 + 0.2], [0, 1], {...clamp, easing: outBack}) * (1 + 0.08 * Math.abs(Math.sin((t - t0) * 12))) * interpolate(t, [t1, t1 + 0.15], [1, 0], clamp);
  return <div style={{position: 'absolute', left: x - 75, top: y - 75, width: 150, height: 150, borderRadius: 80, background: '#FF3B30', border: `8px solid #fff`, boxShadow: `0 0 0 6px ${NAVY}`, transform: `scale(${s})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 62, color: '#fff'}}>{n === 99 ? '+99' : n}</div>;
};

// [segundo, archivo, volumen]  (la voz original sigue mandando: efectos discretos)
const SFX: [number, string, number][] = [
  [0.12, 'sfx/impact', 0.5], [1.0, 'sfx2/stamp', 0.35],
  [2.0, 'sfx/laugh', 0.35], [3.0, 'sfx/pop', 0.25],
  [4.1, 'sfx2/glup', 0.4], [5.0, 'sfx/boing', 0.3],
  [6.2, 'sfx/pop', 0.25], [7.3, 'sfx2/puf', 0.4], [7.4, 'sfx/magic', 0.25], [8.05, 'sfx2/cork', 0.45], [8.6, 'sfx/cash', 0.3],
  [10.0, 'sfx/ding', 0.35], [10.25, 'sfx/ding', 0.35], [10.5, 'sfx/ding', 0.35],
  [11.0, 'sfx2/fiuu', 0.4], [11.6, 'sfx2/stamp', 0.4],
  [13.05, 'sfx/wind', 0.3], [13.15, 'sfx2/stamp', 0.35], [13.35, 'sfx2/cough', 0.3],
  [14.05, 'sfx2/buaa', 0.35],
  [15.95, 'sfx/tech', 0.45], [16.5, 'sfx/magic', 0.3], [16.9, 'sfx2/bipbip', 0.35],
  [17.4, 'sfx/pop', 0.25], [17.7, 'sfx/pop', 0.25], [18.0, 'sfx/pop', 0.25], [18.9, 'sfx/ding', 0.3], [19.8, 'sfx/ding', 0.3], [20.6, 'sfx/boing', 0.25],
  [22.05, 'sfx2/yuju', 0.4], [23.1, 'sfx2/clink', 0.35], [24.2, 'sfx/pop', 0.25],
  [26.0, 'sfx2/nooo', 0.4], [26.1, 'sfx/impact', 0.35], [27.1, 'sfx/wahwah', 0.25],
  [28.0, 'sfx/impact', 0.45], [29.05, 'sfx/magic', 0.35], [29.6, 'sfx/pop', 0.35], [30.4, 'sfx/cash', 0.3],
];

export const Reel2: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: NAVY}}>
    <Shaker>
      <Video src={staticFile('reel2/src.mp4')} style={{width: '100%', height: '100%'}} />
    </Shaker>

    {/* 0-2 s · gancho: la cartera vacía */}
    <Sticker start={0} t0={0.15} t1={0.95} text="¡ZAS!" x={800} y={330} rot={10} size={150} fill="#FFD43B" />
    <Tag t0={1.0} t1={1.95} text="CARTERA: 0 €" x={760} y={760} rot={6} arrow="down" bg="#FFE45C" />
    {/* 2-4 s · la competencia con la cesta */}
    <Sticker start={0} t0={2.0} t1={2.95} text="¡JA JA JA!" x={330} y={340} rot={-8} size={110} fill="#FF5A5F" />
    <Tag t0={3.0} t1={3.95} text="TU COMPETENCIA" x={330} y={330} rot={-5} arrow="right" />
    {/* 4-6 s · cuchicheo */}
    <Sticker start={0} t0={4.1} t1={4.95} text="¡GLUP!" x={250} y={310} rot={-8} size={120} fill="#4FD2FF" />
    <Drops t0={4.1} t1={5.9} x={330} y={620} />
    <Tag t0={5.0} t1={5.95} text="¡QUÉ DETALLE!" x={770} y={1250} rot={5} bg="#FF5A5F" ink={NAVY} />
    {/* 6-10 s · la chistera y el brindis */}
    <Sticker start={0} t0={6.2} t1={7.2} text="¿CLIENTES?" x={540} y={330} rot={-5} size={104} fill="#ffffff" burst={BLUE} />
    <Sticker start={0} t0={7.3} t1={7.95} text="¡PUF!" x={660} y={640} rot={10} size={140} fill="#ffffff" burst="#9AA6C2" />
    <Sparkles start={0} t0={7.3} t1={7.9} x={640} y={720} />
    <Sticker start={0} t0={8.05} t1={8.8} text="¡POP!" x={560} y={330} rot={-8} size={140} fill="#FFD43B" />
    <Coins start={0} t0={8.6} x={600} y={520} count={14} />
    <Tag t0={8.9} t1={9.9} text="VENTAS ↑↑↑" x={300} y={760} rot={-6} bg="#3BEA7A" />
    {/* 10-13 s · WhatsApp y cliente perdido */}
    <Ding t0={10.0} x={260} y={330} rot={-12} />
    <Ding t0={10.25} x={820} y={420} rot={10} />
    <Ding t0={10.5} x={250} y={1250} rot={-6} />
    <Badge t0={10.0} t1={10.95} x={880} y={250} />
    <SpeedLines start={0} t0={11.0} />
    <Sticker start={0} t0={11.0} t1={11.55} text="¡FIUUU!" x={540} y={330} rot={-6} size={120} fill="#ffffff" burst="#FF9F1C" />
    <Sticker start={0} t0={11.6} t1={12.9} text="¡ADIÓS!" x={560} y={1240} rot={-8} size={130} fill="#ffffff" ink="#B3001B" burst={null} stamp />
    {/* 13-14 s · presupuesto con telarañas */}
    <Sticker start={0} t0={13.15} t1={13.7} text={'PENDIENTE\nDESDE 2019'} x={540} y={420} rot={-10} size={90} fill="#ffffff" ink="#7A5A2B" burst={null} stamp />
    <Sticker start={0} t0={13.35} t1={13.75} text="¡COF!" x={820} y={1250} rot={8} size={90} fill="#E8DCC0" />
    {/* 14-16 s · el llanto */}
    <Sticker start={0} t0={14.05} t1={15.85} text="¡BUAAA!" x={540} y={330} rot={-6} size={150} fill="#4FD2FF" />
    <Drops t0={14.1} t1={15.9} x={540} y={800} />
    {/* 16-22 s · aparece la IA */}
    <Flash start={0} t0={15.98} color={CYAN} dur={0.35} />
    <Sticker start={0} t0={16.05} t1={16.85} text="¡TACHÁN!" x={540} y={330} rot={-6} size={140} fill="#ffffff" burst={BLUE} />
    <Sparkles start={0} t0={16.0} t1={17.5} x={540} y={640} spread={420} color={CYAN} count={26} />
    <Sticker start={0} t0={16.9} t1={17.6} text="¡BIP BIP!" x={860} y={950} rot={8} size={90} fill={CYAN} />
    <PlusOneRow />
    <Chip start={0} t0={18.9} x={540} y={300} text="Mensaje respondido" t1={19.7} />
    <Chip start={0} t0={19.8} x={540} y={300} text="Cita agendada" color={BLUE} t1={20.55} />
    <Sticker start={0} t0={20.6} t1={21.9} text="24/7" x={800} y={360} rot={8} size={150} fill="#ffffff" burst={BLUE} />
    {/* 22-26 s · celebración */}
    <Sticker start={0} t0={22.05} t1={22.95} text="¡YUJUU!" x={320} y={340} rot={-8} size={120} fill="#FFD43B" />
    <Sticker start={0} t0={23.1} t1={23.9} text="¡CLINK!" x={780} y={1240} rot={6} size={100} fill="#ffffff" burst="#FFD43B" />
    <Tag t0={24.2} t1={25.9} text="MODO: RELAX" x={540} y={330} rot={-4} bg="#3BEA7A" />
    {/* 26-29 s · competencia en pánico */}
    <Sticker start={0} t0={26.0} t1={27.0} text="¡NOOO!" x={540} y={330} rot={-8} size={150} fill="#FF5A5F" />
    <Drops t0={26.0} t1={28.0} x={540} y={700} />
    <Tag t0={27.0} t1={27.95} text="LA COMPETENCIA, HOY" x={540} y={300} rot={4} bg="#FFE45C" arrow="down" size={42} />
    <Flash start={0} t0={28.0} color="#ffffff" dur={0.3} />
    {/* 29-32 s · cierre */}
    <Sparkles start={0} t0={29.05} t1={32.2} x={540} y={760} spread={460} color={BLUE} count={26} />
    <Sticker start={0} t0={29.6} t1={32.3} text="¡PÍDELO HOY!" x={540} y={340} rot={-6} size={110} fill="#FFE45C" burst={BLUE} />

    {SFX.map(([t, f, v], i) => (
      <Sequence key={i} from={Math.round(t * FPS)} layout="none" name={f}>
        <Audio src={staticFile(`audio/${f}.wav`)} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

const PlusOneRow: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <>
      {[[17.4, 290, 330], [17.7, 790, 470], [18.0, 290, 610]].map(([t0, x, y], i) => {
        const age = t - t0;
        if (age < 0 || age > 1.1) return null;
        const s = interpolate(age, [0, 0.22], [0, 1], {...clamp, easing: outBack});
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y - age * 120, transform: `translate(-50%,-50%) scale(${s})`, opacity: interpolate(age, [0.8, 1.1], [1, 0], clamp), fontFamily: COMIC, fontSize: 74, color: '#3BEA7A', WebkitTextStroke: `12px ${NAVY}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
            +1 CLIENTE
          </div>
        );
      })}
    </>
  );
};
