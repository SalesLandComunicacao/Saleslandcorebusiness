import { neon } from '@neondatabase/serverless';
import type { Store } from './types';
import type { Foto, Produto, ProdutoDados } from '@/lib/types';
import { slugify } from '@/lib/slug';

type Row = Record<string, unknown>;
const num = (v: unknown) => (v == null ? null : Number(v));

function paraProduto(r: Row): Produto {
  return {
    id: String(r.id),
    slug: String(r.slug),
    nome: String(r.nome),
    categoria: String(r.categoria),
    descricao: String(r.descricao ?? ''),
    altura_cm: num(r.altura_cm),
    largura_cm: num(r.largura_cm),
    profundidade_cm: num(r.profundidade_cm),
    material: (r.material as string) ?? null,
    observacao: (r.observacao as string) ?? null,
    preco: Number(r.preco),
    parcela_12x: num(r.parcela_12x),
    preco_oferta: num(r.preco_oferta),
    fotos: Array.isArray(r.fotos) ? (r.fotos as Foto[]) : [],
    ativo: Boolean(r.ativo),
    destaque: Boolean(r.destaque),
    ordem: Number(r.ordem ?? 0),
    atualizado_em: new Date(r.atualizado_em as string).toISOString(),
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createPostgresStore(url: string): Store {
  const sql = neon(url);

  return {
    kind: 'postgres',

    async listar(f = {}) {
      const rows = (await sql`
        SELECT * FROM produtos
        WHERE (${f.incluirInativos ?? false} OR ativo)
          AND (${f.categoria ?? null}::text IS NULL OR categoria = ${f.categoria ?? null})
        ORDER BY ordem, nome`) as Row[];
      return rows.map(paraProduto);
    },

    async porSlug(slug, op = {}) {
      const rows = (await sql`
        SELECT * FROM produtos WHERE slug = ${slug} AND (${op.incluirInativos ?? false} OR ativo) LIMIT 1`) as Row[];
      return rows[0] ? paraProduto(rows[0]) : null;
    },

    async porId(id) {
      if (!UUID.test(id)) return null;
      const rows = (await sql`SELECT * FROM produtos WHERE id = ${id}::uuid LIMIT 1`) as Row[];
      return rows[0] ? paraProduto(rows[0]) : null;
    },

    async criar(d: ProdutoDados) {
      const base = slugify(d.nome);
      // O índice único decide: tenta base, base-2, base-3… sem corrida entre duas criações simultâneas.
      for (let n = 1; n < 200; n++) {
        const slug = n === 1 ? base : `${base}-${n}`;
        const rows = (await sql`
          INSERT INTO produtos (slug, nome, categoria, descricao, altura_cm, largura_cm, profundidade_cm, material,
            observacao, preco, parcela_12x, preco_oferta, ativo, destaque, ordem)
          VALUES (${slug}, ${d.nome}, ${d.categoria}, ${d.descricao}, ${d.altura_cm}, ${d.largura_cm}, ${d.profundidade_cm},
            ${d.material}, ${d.observacao}, ${d.preco}, ${d.parcela_12x}, ${d.preco_oferta}, ${d.ativo}, ${d.destaque},
            (SELECT coalesce(max(ordem), 0) + 1 FROM produtos))
          ON CONFLICT (slug) DO NOTHING
          RETURNING *`) as Row[];
        if (rows[0]) return paraProduto(rows[0]);
      }
      throw new Error('Não foi possível gerar um endereço único para o produto.');
    },

    async atualizar(id, d) {
      if (!UUID.test(id)) return null;
      const atual = await this.porId(id);
      if (!atual) return null;
      const n = { ...atual, ...d };
      const rows = (await sql`
        UPDATE produtos SET nome = ${n.nome}, categoria = ${n.categoria}, descricao = ${n.descricao},
          altura_cm = ${n.altura_cm}, largura_cm = ${n.largura_cm}, profundidade_cm = ${n.profundidade_cm},
          material = ${n.material}, observacao = ${n.observacao}, preco = ${n.preco}, parcela_12x = ${n.parcela_12x},
          preco_oferta = ${n.preco_oferta}, ativo = ${n.ativo}, destaque = ${n.destaque}, atualizado_em = now()
        WHERE id = ${id}::uuid RETURNING *`) as Row[];
      return rows[0] ? paraProduto(rows[0]) : null;
    },

    async definirFotos(id, fotos) {
      if (!UUID.test(id)) return null;
      const rows = (await sql`
        UPDATE produtos SET fotos = ${JSON.stringify(fotos)}::jsonb, atualizado_em = now()
        WHERE id = ${id}::uuid RETURNING *`) as Row[];
      return rows[0] ? paraProduto(rows[0]) : null;
    },

    async excluir(id) {
      if (!UUID.test(id)) return false;
      const rows = (await sql`DELETE FROM produtos WHERE id = ${id}::uuid RETURNING id`) as Row[];
      return rows.length > 0;
    },

    async recordLoginAttempt(ipHash, ok) {
      await sql`INSERT INTO login_attempts (ip_hash, ok) VALUES (${ipHash}, ${ok})`;
      // Faxina: o limite olha só os últimos minutos.
      await sql`DELETE FROM login_attempts WHERE ts < now() - interval '1 day'`;
    },

    async countRecentFailures(ipHash, windowMin) {
      const r = (await sql`
        SELECT count(*) AS c FROM login_attempts
        WHERE ip_hash = ${ipHash} AND ok = false AND ts > now() - make_interval(mins => ${windowMin})`) as Row[];
      return Number(r[0]?.c ?? 0);
    },

    async limparFalhas(ipHash) {
      await sql`DELETE FROM login_attempts WHERE ip_hash = ${ipHash} AND ok = false`;
    },
  };
}
