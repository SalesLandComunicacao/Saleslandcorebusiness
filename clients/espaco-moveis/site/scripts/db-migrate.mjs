// Aplica db/schema.sql (idempotente). Uso: npm run db:migrate
import { neon } from '@neondatabase/serverless';
import fs from 'node:fs';
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error('DATABASE_URL ausente. Rode `vercel env pull .vercel/.env.local` depois de provisionar o Neon.');
  process.exit(1);
}
const sql = neon(url);
const ddl = fs.readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8');
const semComentarios = ddl.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n');
for (const stmt of semComentarios.split(';').map((s) => s.trim()).filter(Boolean)) await sql.query(stmt);
const [r] = await sql.query('SELECT count(*)::int AS c FROM produtos');
console.log('Migração ok. Produtos no banco:', r.c);
