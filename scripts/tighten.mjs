// Acorta cada pausa detectada a 0.25 s y aplica atempo. Uso: node scripts/tighten.mjs
import {execSync} from 'node:child_process';
const src = 'public/audio/narracion_heygen_original.mp3';
const out = execSync(`npx remotion ffmpeg -hide_banner -i ${src} -af silencedetect=noise=-35dB:d=0.25 -f null - 2>&1`).toString();
const starts=[...out.matchAll(/silence_start: ([\d.]+)/g)].map(m=>+m[1]);
const ends=[...out.matchAll(/silence_end: ([\d.]+)/g)].map(m=>+m[1]);
const total=+out.match(/Duration: (\d+):(\d+):([\d.]+)/).slice(1).reduce((a,v,i)=>a+ [3600,60,1][i]*v,0);
const KEEP=0.25, TEMPO=1.12;
let segs=[], cur=0;
starts.forEach((s,i)=>{const e=ends[i]; const cutA=s+KEEP/2, cutB=e-KEEP/2; if(cutB>cutA){segs.push([cur,cutA]); cur=cutB;}});
segs.push([cur,total]);
const parts=segs.map(([a,b],i)=>`[0:a]atrim=${a.toFixed(3)}:${b.toFixed(3)},asetpts=PTS-STARTPTS[s${i}]`).join(';');
const filter=`${parts};${segs.map((_,i)=>`[s${i}]`).join('')}concat=n=${segs.length}:v=0:a=1,atempo=${TEMPO}[o]`;
execSync(`npx remotion ffmpeg -hide_banner -y -i ${src} -filter_complex "${filter}" -map "[o]" -ar 44100 public/audio/narracion.wav`,{stdio:'inherit'});
execSync(`npx remotion ffmpeg -hide_banner -y -i public/audio/narracion.wav -b:a 192k public/audio/narracion.mp3`,{stdio:'inherit'});
