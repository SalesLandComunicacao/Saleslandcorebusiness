// Carga inicial do catálogo (71 produtos do WhatsApp de 15 e 16/12/2026). Uso: npm run db:carga
// Só insere o que ainda não existe (pelo slug): nunca sobrescreve o que a loja já editou no painel.
import { neon } from '@neondatabase/serverless';
import fs from 'node:fs';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error('DATABASE_URL ausente.');
  process.exit(1);
}
const sql = neon(url);
// data/carga.json é gerado do seed (lib/store/seed.ts) com: GERAR_CARGA=1 npm test
const produtos = JSON.parse(fs.readFileSync(new URL('../data/carga.json', import.meta.url), 'utf8'));
let novos = 0;
for (const p of produtos) {
  const r = await sql.query(
    `INSERT INTO produtos (slug, nome, categoria, descricao, altura_cm, largura_cm, profundidade_cm, material, observacao,
       preco, parcela_12x, preco_oferta, fotos, ativo, destaque, ordem)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16)
     ON CONFLICT (slug) DO NOTHING RETURNING id`,
    [p.slug, p.nome, p.categoria, p.descricao, p.altura_cm, p.largura_cm, p.profundidade_cm, p.material, p.observacao,
      p.preco, p.parcela_12x, p.preco_oferta, JSON.stringify(p.fotos), p.ativo, p.destaque, p.ordem],
  );
  novos += r.length;
}
const [t] = await sql.query('SELECT count(*)::int AS c FROM produtos');
console.log(`Carga ok. Inseridos agora: ${novos}. Total no banco: ${t.c}.`);
