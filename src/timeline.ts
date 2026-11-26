// Línea de tiempo del reel, medida sobre public/audio/narracion.wav (31,19 s).
// Los tramos de voz salen de silencedetect (-38 dB, 90 ms). Dentro de cada tramo,
// las palabras se reparten según su peso silábico (nº de vocales).

export const FPS = 30;
export const AUDIO_SECONDS = 31.19;
export const TOTAL_SECONDS = 32.6;
export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);

type Segment = {start: number; end: number; text: string};

export const SEGMENTS: Segment[] = [
  {start: 0.32, end: 1.01, text: '¡EMPRESARIO,'},
  {start: 1.23, end: 2.89, text: 'TU COMPETENCIA TE DA LAS GRACIAS!'},
  {start: 3.08, end: 4.15, text: '¡Y como sigas así,'},
  {start: 4.26, end: 5.74, text: 'te van a mandar una cesta de Navidad!'},
  {start: 6.16, end: 8.12, text: 'Mientras tú esperas clientes por arte de magia,'},
  {start: 8.33, end: 9.69, text: 'ellos se están poniendo las botas.'},
  {start: 9.89, end: 11.27, text: 'Ese WhatsApp sin responder…'},
  {start: 11.48, end: 12.63, text: '¡Cliente perdido!'},
  {start: 12.74, end: 13.97, text: 'Ese presupuesto olvidado…'},
  {start: 14.18, end: 15.37, text: '¡Ya tiene telarañas!'},
  {start: 15.57, end: 16.12, text: '¡Pero tranquilo,'},
  {start: 16.25, end: 17.14, text: 'que tenemos la solución!'},
  {start: 17.36, end: 20.68, text: 'En CanarIA Solutions captamos clientes, respondemos mensajes'},
  {start: 20.78, end: 23.44, text: 'y agendamos citas automáticamente con inteligencia artificial.'},
  {start: 23.63, end: 24.8, text: '¡Y sin pedir vacaciones!'},
  {start: 25.12, end: 27.14, text: '¡Deja de regalarle clientes a tu competencia!'},
  {start: 27.34, end: 28.87, text: '¡Solicita tu estudio gratuito'},
  {start: 28.99, end: 30.95, text: 'y pon la IA a trabajar para tu empresa!'},
];

const KEYWORDS = new Set(
  [
    'empresario', 'competencia', 'gracias', 'navidad', 'magia', 'botas', 'whatsapp', 'perdido',
    'presupuesto', 'telarañas', 'solución', 'canaria', 'solutions', 'captamos', 'respondemos',
    'agendamos', 'citas', 'inteligencia', 'artificial', 'vacaciones', 'regalarle', 'estudio',
    'gratuito', 'ia', 'empresa',
  ],
);

export type Word = {text: string; start: number; end: number; key: boolean; seg: number};

const weight = (w: string) => {
  const v = w.toLowerCase().match(/[aeiouáéíóúü]+/g);
  return Math.max(1, v ? v.length : 1) + 0.3;
};
const bare = (w: string) => w.toLowerCase().replace(/[¡!¿?,.…]/g, '');

export const WORDS: Word[] = SEGMENTS.flatMap((s, seg) => {
  const tokens = s.text.split(' ');
  const total = tokens.reduce((a, t) => a + weight(t), 0);
  let t = s.start;
  return tokens.map((tok) => {
    const d = ((s.end - s.start) * weight(tok)) / total;
    const w = {text: tok, start: t, end: t + d, key: KEYWORDS.has(bare(tok)), seg};
    t += d;
    return w;
  });
});

export const wordStart = (needle: string, from = 0) => {
  const w = WORDS.find((x) => x.start >= from && bare(x.text) === needle.toLowerCase());
  if (!w) throw new Error(`Palabra no encontrada: ${needle}`);
  return w.start;
};

// Páginas de subtítulos: máx. 3 palabras, sin cruzar tramos.
export type Page = {words: Word[]; start: number; end: number};
export const PAGES: Page[] = (() => {
  const pages: Page[] = [];
  // 4 palabras -> 2+2 para no dejar una suelta
  const sizes = (n: number): number[] => (n <= 3 ? [n] : n === 4 ? [2, 2] : [3, ...sizes(n - 3)]);
  SEGMENTS.forEach((_, seg) => {
    const ws = WORDS.filter((w) => w.seg === seg);
    let i = 0;
    for (const n of sizes(ws.length)) {
      const chunk = ws.slice(i, i + n);
      i += n;
      pages.push({words: chunk, start: chunk[0].start, end: chunk[chunk.length - 1].end});
    }
  });
  // cada página dura hasta que empieza la siguiente (máx. +0.35 s de cola)
  return pages.map((p, i) => ({...p, end: Math.min(pages[i + 1]?.start ?? p.end + 0.6, p.end + 0.35)}));
})();

// Escenas (segundos). Los cortes caen sobre la voz.
export const SCENES = {
  hook: 0,
  magia: 5.95,
  whatsapp: 9.79,
  telaranas: 12.69,
  solucion: 15.47,
  capta: 17.25,
  responde: wordStart('respondemos') - 0.08,
  agenda: 20.73,
  vacaciones: 23.53,
  cta: 27.24,
} as const;

export const sec = (s: number) => Math.round(s * FPS);
