// Carga inicial do catálogo (538 produtos extraídos dos PDFs em 12/10/2026). Uso: npm run db:carga
// Só insere o que ainda não existe (pelo slug): nunca sobrescreve o que a loja já editou no painel.
import { neon } from "@neondatabase/serverless";
import fs from "node:fs";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error("DATABASE_URL ausente.");
  process.exit(1);
}
const sql = neon(url);
// data/carga.json é gerado do seed (src/lib/store/seed.ts) com: GERAR_CARGA=1 npm test
const produtos = JSON.parse(fs.readFileSync(new URL("../data/carga.json", import.meta.url), "utf8"));
let novos = 0;
for (const p of produtos) {
  const r = await sql.query(
    `INSERT INTO produtos (slug, nome, categoria, cores, fotos, avista, total_cartao, parcelas, dims, info, ativo, destaque, ordem, atualizado_em)
     VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12,$13,$14)
     ON CONFLICT (slug) DO NOTHING RETURNING id`,
    [p.slug, p.name, p.cat, JSON.stringify(p.variants), JSON.stringify(p.images), p.avista, p.total, p.n,
      JSON.stringify(p.dims), JSON.stringify(p.info), p.ativo, p.destaque, p.ordem, p.atualizadoEm],
  );
  novos += r.length;
}
const [t] = await sql.query("SELECT count(*)::int AS c FROM produtos");
console.log(`Carga ok. Inseridos agora: ${novos}. Total no banco: ${t.c}.`);
