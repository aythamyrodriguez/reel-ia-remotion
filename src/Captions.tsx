import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {NAVY, SANS} from './fx';
import {FPS, PAGES} from './timeline';

// Subtítulos dinámicos palabra a palabra. Zona: y≈1240-1460 (sobre la mesa, lejos de las caras
// y por encima de la franja inferior que tapan los botones de Reels).
export const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const page = PAGES.find((p) => t >= p.start - 0.05 && t < p.end);
  if (!page) return null;
  const enter = interpolate(t, [page.start - 0.05, page.start + 0.1], [0.75, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute', left: 90, right: 90, top: 1240, minHeight: 220,
          display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center',
          columnGap: 22, rowGap: 4, transform: `scale(${enter})`,
        }}
      >
        {page.words.map((w, i) => {
          const active = t >= w.start && t < w.end + 0.04;
          const said = t >= w.start;
          const pop = active
            ? interpolate(t, [w.start, w.start + 0.09], [1.0, 1.14], {extrapolateRight: 'clamp'})
            : 1;
          return (
            <span
              key={i}
              style={{
                fontFamily: SANS, fontWeight: 900, fontSize: 84, lineHeight: 1.08, textTransform: 'uppercase',
                color: w.key ? '#38B6FF' : '#FFFFFF',
                WebkitTextStroke: `16px ${NAVY}`, paintOrder: 'stroke fill',
                textShadow: active ? '0 0 28px rgba(56,182,255,0.95), 0 8px 0 #06173A' : '0 8px 0 #06173A',
                display: 'inline-block', transform: `scale(${pop}) translateY(${active ? -6 : 0}px)`,
                opacity: said ? 1 : 0.55,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
