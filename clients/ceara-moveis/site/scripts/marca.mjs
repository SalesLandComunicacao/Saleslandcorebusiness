// Gera as peças da marca a partir dos SVGs oficiais (public/img/logo*.svg, extraídos do
// PDF do logotipo) e da foto da fachada:
//   node scripts/marca.mjs <fachada.jpg>
// Os originais (PDF do logotipo e foto da fachada) ficam fora do git, em clients/ceara-moveis/catalogo/marca.
// O texto da imagem Open Graph usa a fonte Arial da máquina; rode no macOS.
// Saídas: public/img/fachada.webp, public/img/logo.png, app/icon.png, app/apple-icon.png,
// app/opengraph-image.jpg.
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [fachada] = process.argv.slice(2);
if (!fachada) {
  console.error('Uso: node scripts/marca.mjs <fachada.jpg>');
  process.exit(1);
}
const raiz = fileURLToPath(new URL('../', import.meta.url));
const img = (f) => path.join(raiz, 'public/img', f);
const app = (f) => path.join(raiz, 'app', f);

await sharp(fachada).rotate().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 80 }).toFile(img('fachada.webp'));

// Versão quadrada (logo branca no vermelho), com a margem do PDF reduzida para a logo ocupar o quadro.
const LADO = 1600;
const corte = Math.round(LADO * 0.8);
const borda = Math.round((LADO - corte) / 2);
const quadrada = await sharp(img('logo-quadrada.svg'), { density: 300 })
  .resize(LADO, LADO)
  .extract({ left: borda, top: borda, width: corte, height: corte })
  .png()
  .toBuffer();
await sharp(quadrada).resize(1000).png().toFile(img('logo.png'));
await sharp(quadrada).resize(512).png().toFile(app('icon.png'));
await sharp(quadrada).resize(180).png().toFile(app('apple-icon.png'));

// Open Graph 1200x630: fachada com a faixa da marca.
const faixa = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect y="450" width="1200" height="180" fill="#dd1f26"/><text x="1140" y="535" text-anchor="end" font-family="Arial" font-size="30" font-weight="700" fill="#fff">Móveis em Fortaleza</text><text x="1140" y="578" text-anchor="end" font-family="Arial" font-size="26" fill="#fff">12x sem juros · entrega e montagem grátis em até 24h</text></svg>`,
);
const logoBranca = await sharp(img('logo-branca.svg'), { density: 300 }).resize({ width: 470 }).png().toBuffer();
const base = await sharp(fachada).rotate().resize({ width: 1200 }).toBuffer({ resolveWithObject: true });
const topo = Math.max(0, Math.min(Math.round(base.info.height * 0.3), base.info.height - 630));
await sharp(base.data)
  .extract({ left: 0, top: topo, width: 1200, height: Math.min(630, base.info.height) })
  .resize(1200, 630, { fit: 'cover' })
  .composite([{ input: faixa }, { input: logoBranca, left: 50, top: 488 }])
  .jpeg({ quality: 84 })
  .toFile(app('opengraph-image.jpg'));
console.log('ok');
