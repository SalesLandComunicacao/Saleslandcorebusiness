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
  ['fachada.jpg', 'fachada.webp', 1400],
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

const logo = fs.readFileSync(path.join(pub, 'img/logo.svg'));
await sharp(logo, { density: 300 }).resize({ width: 1040 }).png().toFile(path.join(pub, 'img/logo.png'));
const icone = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#D7141A"/><path d="M300 92a170 170 0 1 0 0 328 200 200 0 0 1 0-328z" fill="#FFC20E"/><text x="150" y="350" font-family="Arial" font-size="300" font-weight="800" font-style="italic" fill="#fff">C</text></svg>`,
);
await sharp(icone).resize(512).png().toFile(new URL('../app/icon.png', import.meta.url).pathname);
await sharp(icone).resize(180).png().toFile(new URL('../app/apple-icon.png', import.meta.url).pathname);

// Open Graph 1200x630: fachada com faixa da marca
const faixa = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#000" opacity=".35"/><rect y="430" width="1200" height="200" fill="#D7141A"/><text x="60" y="520" font-family="Arial" font-size="72" font-weight="800" font-style="italic" fill="#fff">Ceará Móveis</text><text x="60" y="580" font-family="Arial" font-size="34" fill="#fff">Móveis em Fortaleza · 12x sem juros · entrega e montagem em 24h</text></svg>`,
);
await sharp(path.join(loja, 'fachada.jpg')).resize(1200, 630, { fit: 'cover', position: 'top' }).composite([{ input: faixa }]).jpeg({ quality: 82 }).toFile(new URL('../app/opengraph-image.jpg', import.meta.url).pathname);
console.log('ok');
