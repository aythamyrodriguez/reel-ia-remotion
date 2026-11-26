# Reel publicitario generado por código — Remotion + React

Anuncio vertical (1080×1920, 30 fps, H.264) para Meta Ads, hecho **íntegramente con código**: escenas, cámara, subtítulos animados palabra a palabra, efectos y música.

> Proyecto de muestra de [Aythamy Rodríguez Padilla](https://www.aythamyrodriguez.com), implementador de IA y automatización.

## Qué demuestra
- **Vídeo como código:** cada escena es un componente React (`src/scenes.tsx`). Los tiempos están centralizados en `src/timeline.ts` y sincronizados con la locución.
- **Cámara virtual** con fotogramas clave, *shakes* y transiciones (`src/fx.tsx`).
- **Subtítulos dinámicos** con palabras clave resaltadas (`src/Captions.tsx`).
- **Audio sin licencias de terceros:** la música y los efectos se sintetizan por código (`scripts/gen-audio.mjs`, `scripts/gen-sfx2.mjs`).
- **Flujo de IA generativa:** la locución se hizo con un clon de voz en HeyGen y se postprocesó (recorte de silencios y tempo) con `scripts/tighten.mjs` y ffmpeg.

## Estructura
```
src/
  Root.tsx       composiciones registradas
  Reel.tsx       reel principal (10 escenas)
  Reel2.tsx      variante sobre vídeo base
  scenes.tsx     escenas
  fx.tsx         cámara, partículas, rayos, tipografías
  Captions.tsx   subtítulos animados
  timeline.ts    tiempos sincronizados con la voz
scripts/         síntesis de música/SFX y ajuste de la locución
```

## Ejecutar
```bash
npm install
node scripts/gen-audio.mjs     # genera música y efectos en public/audio
npx remotion studio            # vista previa
npx remotion render            # exportar MP4
```

> **Recursos no incluidos:** la locución (voz clonada), el logo, las imágenes y el vídeo base pertenecen a la marca y no se publican. Coloca tus propios archivos en `public/audio/narracion.wav`, `public/img/logo.png` y `public/reel2/src.mp4`.

## Licencias
Código bajo MIT. Remotion tiene su [propia licencia](https://www.remotion.dev/license): es gratuita para particulares y empresas pequeñas.
