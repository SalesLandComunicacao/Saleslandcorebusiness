// Converte as fotos recebidas da loja para WebP. Rodar uma vez na carga inicial:
//   node scripts/midia.mjs <pasta fotos-originais> <pasta img da loja> [<pasta recortes da hero>]
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const [fotos, loja, recortes] = process.argv.slice(2);
if (!fotos || !loja) {
  console.error('Uso: node scripts/midia.mjs <fotos-originais> <img-da-loja> [<recortes-hero>]');
  process.exit(1);
}
const pub = new URL('../public/', import.meta.url).pathname;
fs.mkdirSync(path.join(pub, 'produtos'), { recursive: true });
fs.mkdirSync(path.join(pub, 'img/hero'), { recursive: true });

let total = 0;
for (const f of fs.readdirSync(fotos).filter((x) => /^\d+\.jpg$/.test(x))) {
  const out = path.join(pub, 'produtos', f.replace('.jpg', '.webp'));
  const info = await sharp(path.join(fotos, f))
    .rotate()
    .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(out);
  total += info.size;
}
console.log('produtos:', (total / 1e6).toFixed(1), 'MB');

for (const [src, dst, w] of [
  ['loja1.jpg', 'loja-1.webp', 900],
  ['loja2.jpg', 'loja-2.webp', 900],
  ['loja3.jpg', 'loja-3.webp', 900],
]) {
  await sharp(path.join(loja, src)).resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(pub, 'img', dst));
}

if (recortes) {
  for (const [src, dst] of [['43.png', 'sofa-grafite'], ['44.png', 'sofa-bege'], ['45.png', 'sofa-marrom']]) {
    await sharp(path.join(recortes, src)).trim().resize({ width: 1400 }).webp({ quality: 84, alphaQuality: 90 }).toFile(path.join(pub, 'img/hero', `${dst}.webp`));
  }
}

// Logo, ícones, fachada e Open Graph: ver scripts/marca.mjs.
console.log('ok');
