import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {Captions} from './Captions';
import {NAVY} from './fx';
import {Agenda, Capta, Cta, Hook, Magia, Responde, Solucion, Telaranas, Vacaciones, Whatsapp} from './scenes';
import {FPS, SCENES as S, TOTAL_SECONDS, sec, wordStart} from './timeline';

const ORDER: [number, React.FC<{start: number}>, string][] = [
  [S.hook, Hook, 'Gancho'],
  [S.magia, Magia, 'Arte de magia'],
  [S.whatsapp, Whatsapp, 'WhatsApp'],
  [S.telaranas, Telaranas, 'Telarañas'],
  [S.solucion, Solucion, 'Solución'],
  [S.capta, Capta, 'Captamos'],
  [S.responde, Responde, 'Respondemos'],
  [S.agenda, Agenda, 'Agendamos'],
  [S.vacaciones, Vacaciones, 'Sin vacaciones'],
  [S.cta, Cta, 'CTA'],
];

const deja = wordStart('deja');
const R = S.responde;

// Ganancia global de efectos: la voz debe quedar siempre clara por encima
const SFX_GAIN = 0.2;

// [segundo, efecto, volumen]
const SFX: [number, string, number][] = [
  [0.2, 'impact', 0.9], [1.15, 'whoosh', 0.5], [1.35, 'laugh', 0.4], [1.9, 'pop', 0.45],
  [4.85, 'magic', 0.35], [4.95, 'pop', 0.4],
  [5.85, 'whoosh', 0.55], [7.05, 'magic', 0.45], [7.95, 'pop', 0.5], [8.45, 'whoosh', 0.4], [8.78, 'cash', 0.5], [8.85, 'pop', 0.3],
  [9.74, 'boing', 0.4], [10.0, 'ding', 0.5], [10.35, 'ding', 0.5], [10.7, 'ding', 0.5], [11.45, 'whoosh', 0.4], [11.62, 'fail', 0.45],
  [12.62, 'whoosh', 0.5], [12.9, 'wind', 0.45], [13.35, 'impact', 0.3], [14.3, 'pop', 0.4],
  [15.4, 'tech', 0.6], [15.48, 'impact', 0.35], [16.45, 'magic', 0.4],
  [17.17, 'whoosh', 0.5], [17.75, 'pop', 0.3], [18.0, 'pop', 0.3], [18.25, 'pop', 0.3], [18.5, 'pop', 0.3], [18.6, 'cash', 0.3],
  [R - 0.05, 'boing', 0.35], [R + 0.15, 'ding', 0.25], [R + 0.33, 'ding', 0.25], [R + 0.51, 'ding', 0.25], [R + 0.69, 'ding', 0.25],
  [20.68, 'whoosh', 0.45], [21.05, 'ding', 0.35], [21.45, 'ding', 0.35],
  [23.48, 'boing', 0.45], [23.85, 'pop', 0.5], [1.35 + 22.4, 'laugh', 0.3], [deja - 0.05, 'whoosh', 0.45], [25.9, 'wahwah', 0.32], [26.35, 'pop', 0.4],
  [27.2, 'impact', 0.7], [27.25, 'magic', 0.4], [27.8, 'ding', 0.4], [27.85, 'cash', 0.3],
];

export const Reel: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: NAVY}}>
    {ORDER.map(([start, Scene, name], i) => {
      const next = ORDER[i + 1]?.[0] ?? TOTAL_SECONDS;
      return (
        <Sequence key={name} name={name} from={sec(start)} durationInFrames={sec(next) - sec(start) + 8}>
          <Scene start={start} />
        </Sequence>
      );
    })}
    <Captions />
    <Audio src={staticFile('audio/narracion.wav')} />
    <Audio src={staticFile('audio/music.wav')} volume={(f) => (f / FPS > 31.15 ? 0.3 : 0.043)} />
    {SFX.map(([t, name, vol], i) => (
      <Sequence key={i} from={sec(t)} layout="none" name={`sfx ${name}`}>
        <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={vol * SFX_GAIN} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
