// Quita el fondo de cuadros "falso" del logo: flood fill desde los bordes sobre píxeles claros y grises.
const sharp = require('sharp');
(async () => {
  const {data, info} = await sharp('public/img/10.webp').raw().toBuffer({resolveWithObject: true});
  const {width: W, height: H} = info;
  const out = Buffer.alloc(W * H * 4);
  const isBg = (i) => {
    const r = data[i*3], g = data[i*3+1], b = data[i*3+2];
    const mx = Math.max(r,g,b), mn = Math.min(r,g,b);
    return mn > 200 && mx - mn < 18;
  };
  const seen = new Uint8Array(W*H); const stack = [];
  for (let x=0;x<W;x++){stack.push(x, (H-1)*W+x);} for (let y=0;y<H;y++){stack.push(y*W, y*W+W-1);}
  while (stack.length){const p=stack.pop(); if(seen[p]||!isBg(p)) continue; seen[p]=1; const x=p%W,y=(p/W)|0;
    if(x>0)stack.push(p-1); if(x<W-1)stack.push(p+1); if(y>0)stack.push(p-W); if(y<H-1)stack.push(p+W);}
  for (let p=0;p<W*H;p++){out[p*4]=data[p*3];out[p*4+1]=data[p*3+1];out[p*4+2]=data[p*3+2];out[p*4+3]=seen[p]?0:255;}
  await sharp(out,{raw:{width:W,height:H,channels:4}}).trim().png().toFile('public/img/logo.png');
  console.log(await sharp('public/img/logo.png').metadata().then(m=>[m.width,m.height]));
})();
