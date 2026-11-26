import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile} from 'remotion';
import {
  BLUE, Camera, Chip, Cobweb, Coins, CYAN, Dust, Enterer, Flash, Glow, H, laugh, bob, shiver, LogoBug, NAVY,
  Notification, Puppet, ramp, Ring, SANS, Sparkles, SpeedLines, Sticker, useT, W,
} from './fx';
import {SCENES as S, wordStart} from './timeline';

type P = {start: number};
const px = (n: number) => n * W;
const py = (n: number) => n * H;

// 1 · Gancho: la competencia le "regala" la cesta
export const Hook: React.FC<P> = ({start}) => (
  <>
    <Enterer start={start} type="punch">
      <Camera
        start={start}
        src="img/1.webp"
        keys={[
          {t: 0, x: 0.27, y: 0.43, z: 1.5},
          {t: 1.05, x: 0.27, y: 0.43, z: 1.6},
          {t: 1.32, x: 0.7, y: 0.38, z: 1.25},
          {t: 2.9, x: 0.7, y: 0.38, z: 1.3},
          {t: 3.35, x: 0.5, y: 0.45, z: 1.05},
          {t: 4.35, x: 0.5, y: 0.45, z: 1.08},
          {t: 4.9, x: 0.57, y: 0.36, z: 1.45},
          {t: 6, x: 0.57, y: 0.36, z: 1.52},
        ]}
        shakes={[{t: 0.25, amp: 26, dur: 0.45}, {t: 4.9, amp: 10, dur: 0.3}]}
      >
        <Puppet start={start} src="img/1.webp" cx={0.27} cy={0.44} rx={0.17} ry={0.1} to={1.3} motion={shiver} />
        <Puppet start={start} src="img/1.webp" cx={0.8} cy={0.25} rx={0.2} ry={0.12} from={1.2} motion={laugh(1.2)} />
        <Glow start={start} t0={4.6} x={px(0.55)} y={py(0.3)} r={330} color="#FFE9A0" />
        <Sparkles start={start} t0={4.7} t1={5.9} x={px(0.55)} y={py(0.28)} spread={300} />
      </Camera>
    </Enterer>
    <SpeedLines start={start} t0={1.2} />
    <Sticker start={start} t0={1.9} t1={2.95} text="¡MIL GRACIAS!" x={400} y={380} rot={-7} size={96} />
    <Sticker start={start} t0={4.95} t1={5.9} text="¡CON CARIÑO!" x={560} y={330} rot={-6} size={92} fill="#FF5A5F" />
  </>
);

// 2 · Esperando clientes por arte de magia
export const Magia: React.FC<P> = ({start}) => (
  <>
    <Enterer start={start} type="whipL">
      <Camera
        start={start}
        src="img/2.webp"
        keys={[
          {t: S.magia, x: 0.27, y: 0.55, z: 1.4},
          {t: 6.75, x: 0.3, y: 0.56, z: 1.45},
          {t: 7.25, x: 0.6, y: 0.66, z: 1.6},
          {t: 8.2, x: 0.6, y: 0.64, z: 1.7},
          {t: 8.5, x: 0.82, y: 0.44, z: 1.75},
          {t: 9.8, x: 0.82, y: 0.44, z: 1.85},
        ]}
        shakes={[{t: 8.5, amp: 12, dur: 0.3}]}
      >
        <Puppet start={start} src="img/2.webp" cx={0.2} cy={0.55} rx={0.17} ry={0.1} to={7.3} motion={(t) => ({r: Math.sin(t * 3) * 1.8, dy: Math.sin(t * 3) * 4})} />
        <Puppet start={start} src="img/2.webp" cx={0.86} cy={0.43} rx={0.1} ry={0.08} from={8.3} motion={laugh(8.3)} />
        <Sparkles start={start} t0={7.0} t1={8.1} x={px(0.6)} y={py(0.62)} spread={220} />
        <Glow start={start} t0={7.0} x={px(0.6)} y={py(0.62)} r={260} color="#FFD87A" />
      </Camera>
    </Enterer>
    <Sticker start={start} t0={7.95} t1={8.4} text="¡PUF!" x={600} y={1000} rot={-10} size={150} fill="#ffffff" burst="#9AA6C2" />
    <Coins start={start} t0={8.75} x={W * 0.62} y={H * 0.48} count={14} />
    <Sticker start={start} t0={8.85} t1={9.75} text="¡A REVENTAR!" x={560} y={430} rot={6} size={112} />
  </>
);

// 3 · WhatsApp sin responder → cliente perdido
export const Whatsapp: React.FC<P> = ({start}) => (
  <>
    <Enterer start={start} type="punch">
      <Camera
        start={start}
        src="img/3.webp"
        keys={[
          {t: S.whatsapp, x: 0.6, y: 0.6, z: 1.35},
          {t: 11.3, x: 0.62, y: 0.62, z: 1.45},
          {t: 11.6, x: 0.6, y: 0.31, z: 1.5},
          {t: 12.7, x: 0.62, y: 0.31, z: 1.58},
        ]}
        shakes={[{t: 10.0, amp: 8, dur: 0.2}, {t: 10.35, amp: 8, dur: 0.2}, {t: 10.7, amp: 8, dur: 0.2}, {t: 11.6, amp: 18, dur: 0.35}]}
      >
        <Puppet start={start} src="img/3.webp" cx={0.3} cy={0.6} rx={0.18} ry={0.1} to={11.6} motion={shiver} />
        <Puppet start={start} src="img/3.webp" cx={0.46} cy={0.33} rx={0.12} ry={0.18} from={11.5} motion={(t) => ({dy: -Math.abs(Math.sin(t * 9)) * 9, r: Math.sin(t * 9) * 1.5})} />
        <Puppet start={start} src="img/3.webp" cx={0.83} cy={0.3} rx={0.12} ry={0.13} from={11.5} motion={laugh(11.5)} />
      </Camera>
    </Enterer>
    <Notification start={start} t0={10.0} i={1} x={400} y={430} t1={11.5} />
    <Notification start={start} t0={10.35} i={2} x={400} y={580} t1={11.5} />
    <Notification start={start} t0={10.7} i={3} x={400} y={730} t1={11.5} />
    <SpeedLines start={start} t0={11.5} />
    <Sticker start={start} t0={11.62} t1={12.6} text="¡ADIÓS!" x={560} y={1000} rot={-8} size={150} fill="#ffffff" ink="#B3001B" burst={null} stamp />
  </>
);


// 4 · Presupuesto olvidado con telarañas
export const Telaranas: React.FC<P> = ({start}) => (
  <>
    <Enterer start={start} type="whipR">
      <Camera
        start={start}
        src="img/4.webp"
        keys={[
          {t: S.telaranas, x: 0.48, y: 0.72, z: 1.2},
          {t: 14.15, x: 0.45, y: 0.73, z: 1.6},
          {t: 14.85, x: 0.45, y: 0.72, z: 1.62},
          {t: 15.3, x: 0.3, y: 0.42, z: 1.45},
        ]}
        shakes={[{t: 14.2, amp: 10, dur: 0.3}]}
      >
        <Cobweb start={start} t0={13.0} cx={px(0.42)} cy={py(0.72)} r={330} />
        <Cobweb start={start} t0={13.5} cx={px(0.12)} cy={py(0.27)} r={200} />
        <Puppet start={start} src="img/4.webp" cx={0.3} cy={0.42} rx={0.18} ry={0.1} from={14.6} motion={(t) => ({dy: Math.sin(t * 18) * 3, r: Math.sin(t * 9) * 1.2})} />
      </Camera>
    </Enterer>
    <Dust start={start} t0={12.75} t1={15.5} />
    <Sticker start={start} t0={13.35} t1={14.1} text="PENDIENTE" x={560} y={760} rot={-12} size={120} fill="#ffffff" ink="#7A5A2B" burst={null} stamp />
    <Sticker start={start} t0={14.3} t1={15.3} text="¡DESDE 2019!" x={560} y={480} rot={6} size={108} fill="#E8DCC0" />
  </>
);

// 5 · ¡Tranquilo, tenemos la solución! (aparece el robot)
export const Solucion: React.FC<P> = ({start}) => (
  <>
    <Camera
      start={start}
      src="img/5.webp"
      keys={[
        {t: S.solucion, x: 0.77, y: 0.6, z: 1.6},
        {t: 16.15, x: 0.75, y: 0.6, z: 1.5},
        {t: 16.85, x: 0.5, y: 0.5, z: 1.08},
        {t: 17.3, x: 0.5, y: 0.5, z: 1.1},
      ]}
      shakes={[{t: 15.5, amp: 14, dur: 0.3}]}
    >
      <Glow start={start} t0={15.5} x={px(0.47)} y={py(0.43)} r={460} />
      <Puppet start={start} src="img/5.webp" cx={0.77} cy={0.63} rx={0.14} ry={0.12} motion={bob} />
      <Sparkles start={start} t0={15.6} t1={17.2} x={px(0.47)} y={py(0.42)} spread={380} color={CYAN} count={24} />
    </Camera>
    <BlueTint start={start} />
    <Flash start={start} t0={S.solucion} color={CYAN} dur={0.4} />
    <Sticker start={start} t0={16.45} t1={17.2} text="¡TACHÁN!" x={560} y={430} rot={-6} size={132} fill="#ffffff" ink={NAVY} burst={BLUE} />
  </>
);

const BlueTint: React.FC<P> = ({start}) => {
  const t = useT(start);
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, transparent 40%, rgba(10,80,200,${0.35 + 0.1 * Math.sin(t * 4)}) 100%)`, mixBlendMode: 'multiply', pointerEvents: 'none'}} />;
};

// 6 · Captamos clientes
export const Capta: React.FC<P> = ({start}) => (
  <>
    <Enterer start={start} type="whipL">
      <Camera
        start={start}
        src="img/6.webp"
        keys={[
          {t: S.capta, x: 0.62, y: 0.25, z: 1.45},
          {t: 18.4, x: 0.6, y: 0.27, z: 1.5},
          {t: 18.85, x: 0.55, y: 0.64, z: 1.25},
          {t: 20, x: 0.55, y: 0.64, z: 1.3},
        ]}
      >
        <Glow start={start} t0={17.4} x={px(0.53)} y={py(0.53)} r={360} />
        <Puppet start={start} src="img/6.webp" cx={0.27} cy={0.5} rx={0.16} ry={0.1} motion={laugh(S.capta)} />
      </Camera>
    </Enterer>
    <BlueTint start={start} />
    <PlusOne start={start} t0={17.75} x={300} y={560} />
    <PlusOne start={start} t0={18.0} x={780} y={500} />
    <PlusOne start={start} t0={18.25} x={300} y={720} />
    <PlusOne start={start} t0={18.5} x={780} y={660} />
    <LogoBug start={start} t0={S.capta + 0.1} />
  </>
);

const PlusOne: React.FC<{start: number; t0: number; x: number; y: number}> = ({start, t0, x, y}) => {
  const t = useT(start);
  const age = t - t0;
  if (age < 0 || age > 1.2) return null;
  const s = interpolate(age, [0, 0.22], [0, 1], {extrapolateRight: 'clamp', easing: Easing.bezier(0.34, 1.56, 0.64, 1)});
  return (
    <div style={{position: 'absolute', left: x, top: y - age * 140, transform: `translate(-50%,-50%) scale(${s})`, opacity: 1 - ramp(age, 0.85, 1.2), fontFamily: SANS, fontWeight: 900, fontSize: 66, color: '#3BEA7A', whiteSpace: 'nowrap', WebkitTextStroke: `12px ${NAVY}`, paintOrder: 'stroke fill'}}>
      +1 cliente
    </div>
  );
};

// 7 · Respondemos mensajes
export const Responde: React.FC<P> = ({start}) => {
  const t0 = S.responde;
  return (
    <>
      <Enterer start={start} type="punch">
        <Camera
          start={start}
          src="img/7.webp"
          keys={[
            {t: t0, x: 0.7, y: 0.52, z: 1.2},
            {t: 20.2, x: 0.68, y: 0.52, z: 1.25},
            {t: 20.75, x: 0.45, y: 0.52, z: 1.12},
          ]}
        >
          {[[0.74, 0.355], [0.93, 0.41], [0.93, 0.48], [0.95, 0.535]].map(([x, y], i) => (
            <Ring key={i} start={start} t0={t0 + 0.15 + i * 0.18} x={px(x)} y={py(y)} />
          ))}
          <Puppet start={start} src="img/7.webp" cx={0.25} cy={0.48} rx={0.18} ry={0.1} motion={laugh(t0)} />
          <Glow start={start} t0={t0} x={px(0.62)} y={py(0.45)} r={380} />
        </Camera>
      </Enterer>
      <BlueTint start={start} />
      <LogoBug start={start} t0={-1} />
    </>
  );
};

// 8 · Agendamos citas automáticamente con IA
export const Agenda: React.FC<P> = ({start}) => (
  <>
    <Enterer start={start} type="whipR">
      <Camera
        start={start}
        src="img/8.webp"
        keys={[
          {t: S.agenda, x: 0.47, y: 0.45, z: 1.2},
          {t: 21.9, x: 0.47, y: 0.45, z: 1.26},
          {t: 22.4, x: 0.47, y: 0.62, z: 1.22},
          {t: 23.6, x: 0.47, y: 0.62, z: 1.28},
        ]}
      >
        <Glow start={start} t0={S.agenda} x={px(0.47)} y={py(0.29)} r={330} />
        <Puppet start={start} src="img/8.webp" cx={0.27} cy={0.5} rx={0.17} ry={0.09} from={22.2} motion={laugh(22.2)} />
        <Puppet start={start} src="img/8.webp" cx={0.73} cy={0.56} rx={0.17} ry={0.09} from={22.2} motion={laugh(22.4)} />
      </Camera>
    </Enterer>
    <BlueTint start={start} />
    <Chip start={start} t0={21.05} x={540} y={330} text="Cita confirmada" t1={22.25} />
    <Chip start={start} t0={21.45} x={540} y={450} text="Recordatorio enviado" color={BLUE} t1={22.25} />
    <LogoBug start={start} t0={-1} />
  </>
);

// 9 · Sin vacaciones… y la competencia, en pánico
export const Vacaciones: React.FC<P> = ({start}) => {
  const deja = wordStart('deja');
  return (
    <>
      <Enterer start={start} type="punch">
        <Camera
          start={start}
          src="img/9.webp"
          keys={[
            {t: S.vacaciones, x: 0.36, y: 0.7, z: 1.3},
            {t: deja - 0.2, x: 0.37, y: 0.7, z: 1.38},
            {t: deja + 0.15, x: 0.84, y: 0.43, z: 1.75},
            {t: 27.3, x: 0.84, y: 0.43, z: 1.9},
          ]}
          shakes={[{t: deja + 0.15, amp: 14, dur: 0.3}, {t: 26.3, amp: 16, dur: 0.6}]}
        >
          <Puppet start={start} src="img/9.webp" cx={0.37} cy={0.64} rx={0.3} ry={0.15} to={deja + 0.2} motion={laugh(S.vacaciones)} />
          <Puppet start={start} src="img/9.webp" cx={0.85} cy={0.42} rx={0.12} ry={0.08} from={deja} motion={(t) => ({dx: Math.sin(t * 60) * 3, s: 1 + 0.02 * Math.sin(t * 20)})} />
          <Sparkles start={start} t0={23.6} t1={24.9} x={px(0.38)} y={py(0.58)} spread={300} color={CYAN} />
        </Camera>
      </Enterer>
      <SpeedLines start={start} t0={deja + 0.05} />
      <Sticker start={start} t0={23.85} t1={24.9} text="24/7" x={720} y={460} rot={8} size={170} fill="#ffffff" burst={BLUE} />
      <Sticker start={start} t0={26.35} t1={27.15} text="¡NOOO!" x={560} y={1000} rot={-8} size={140} fill="#FF5A5F" />
      <LogoBug start={start} t0={-1} />
    </>
  );
};

// 10 · Cierre con logo y llamada a la acción
export const Cta: React.FC<P> = ({start}) => {
  const t = useT(start);
  const logoS = interpolate(t, [start + 0.05, start + 0.55], [0.2, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.34, 1.56, 0.64, 1)});
  const pillT = start + 0.55;
  const pill = interpolate(t, [pillT, pillT + 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.34, 1.56, 0.64, 1)});
  const pulse = 1 + 0.045 * Math.max(0, Math.sin((t - pillT) * 6));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 36%, #ffffff 0%, #EAF4FF 45%, #CFE6FF 100%)'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.5}}>
        {Array.from({length: 18}, (_, i) => {
          const a = (i / 18) * Math.PI * 2 + t * 0.25;
          return <path key={i} d={`M540,700 L${540 + Math.cos(a) * 1800},${700 + Math.sin(a) * 1800} L${540 + Math.cos(a + 0.12) * 1800},${700 + Math.sin(a + 0.12) * 1800}Z`} fill="#BFDCFF" />;
        })}
      </svg>
      <Sparkles start={start} t0={start + 0.2} t1={32.4} x={540} y={680} spread={460} color={BLUE} count={30} />
      <Img src={staticFile('img/logo.png')} style={{position: 'absolute', left: 540 - 350, top: 235, width: 700, transform: `scale(${logoS}) rotate(${(1 - logoS) * -20}deg)`, transformOrigin: '50% 50%'}} />
      <div style={{position: 'absolute', left: 540, top: 1040, transform: `translate(-50%,-50%) scale(${pill * pulse})`, background: `linear-gradient(180deg, ${CYAN}, ${BLUE} 60%, #0B63D6)`, border: `7px solid ${NAVY}`, boxShadow: `0 12px 0 ${NAVY}, 0 0 60px rgba(30,155,255,0.6)`, borderRadius: 80, padding: '26px 46px', fontFamily: SANS, fontWeight: 900, fontSize: 52, color: '#fff', whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.05}}>
        SOLICITA TU ESTUDIO
        <br />
        <span style={{color: '#FFE45C'}}>GRATUITO</span>
      </div>
    </AbsoluteFill>
  );
};
