import { neon, neonConfig } from "@neondatabase/serverless";
import { fetch as fetchDireto } from "undici";
import type { Store } from "./types";
import { parcela, slugify, type Dims, type Product, type ProdutoDados } from "@/lib/products";

// O Next intercepta o `fetch` global e, em página estática com `revalidate`, guarda a resposta por esse tempo
// (inclusive entre dois builds, em .next/cache/fetch-cache). Consulta ao banco não pode ser reaproveitada assim:
// o driver usa o fetch do undici, que o Next não intercepta. As páginas continuam estáticas.
neonConfig.fetchFunction = fetchDireto;

type Row = Record<string, unknown>;
const lista = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function paraProduto(r: Row): Product {
  const total = Number(r.total_cartao);
  const n = Number(r.parcelas);
  return {
    id: String(r.id),
    slug: String(r.slug),
    cat: String(r.categoria),
    name: String(r.nome),
    variants: lista(r.cores),
    images: lista(r.fotos),
    avista: Number(r.avista),
    total,
    n,
    parcel: parcela(total, n),
    dims: (r.dims && typeof r.dims === "object" ? r.dims : {}) as Dims,
    info: lista(r.info),
    ativo: Boolean(r.ativo),
    destaque: Boolean(r.destaque),
    ordem: Number(r.ordem ?? 0),
    atualizadoEm: new Date(r.atualizado_em as string).toISOString(),
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const j = (v: unknown) => JSON.stringify(v);

export function createPostgresStore(url: string): Store {
  const sql = neon(url);

  return {
    kind: "postgres",

    async listar(f = {}) {
      const rows = (await sql`
        SELECT * FROM produtos
        WHERE (${f.incluirInativos ?? false} OR ativo)
          AND (${f.categoria ?? null}::text IS NULL OR categoria = ${f.categoria ?? null})
        ORDER BY ordem, nome
        LIMIT ${f.limite ?? null}`) as Row[];
      return rows.map(paraProduto);
    },

    async porSlugs(slugs) {
      if (!slugs.length) return [];
      const rows = (await sql`SELECT * FROM produtos WHERE ativo AND slug = ANY(${slugs}::text[])`) as Row[];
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
      const base = slugify(d.name) || "movel";
      // O índice único decide: tenta base, base-2, base-3… sem corrida entre duas criações simultâneas.
      for (let n = 1; n < 200; n++) {
        const slug = n === 1 ? base : `${base}-${n}`;
        const rows = (await sql`
          INSERT INTO produtos (slug, nome, categoria, cores, avista, total_cartao, parcelas, dims, info, ativo, destaque, ordem)
          VALUES (${slug}, ${d.name}, ${d.cat}, ${j(d.variants)}::jsonb, ${d.avista}, ${d.total}, ${d.n}, ${j(d.dims)}::jsonb,
            ${j(d.info)}::jsonb, ${d.ativo}, ${d.destaque}, (SELECT coalesce(max(ordem), 0) + 1 FROM produtos))
          ON CONFLICT (slug) DO NOTHING
          RETURNING *`) as Row[];
        if (rows[0]) return paraProduto(rows[0]);
      }
      throw new Error("Não foi possível gerar um endereço único para o produto.");
    },

    async atualizar(id, d) {
      if (!UUID.test(id)) return null;
      const atual = await this.porId(id);
      if (!atual) return null;
      const n = { ...atual, ...d };
      const rows = (await sql`
        UPDATE produtos SET nome = ${n.name}, categoria = ${n.cat}, cores = ${j(n.variants)}::jsonb, avista = ${n.avista},
          total_cartao = ${n.total}, parcelas = ${n.n}, dims = ${j(n.dims)}::jsonb, info = ${j(n.info)}::jsonb,
          ativo = ${n.ativo}, destaque = ${n.destaque}, atualizado_em = now()
        WHERE id = ${id}::uuid RETURNING *`) as Row[];
      return rows[0] ? paraProduto(rows[0]) : null;
    },

    async definirFotos(id, fotos, base) {
      if (!UUID.test(id)) return null;
      // A conferência da base é feita no próprio UPDATE: dois salvamentos simultâneos não passam os dois.
      const rows = (await sql`
        UPDATE produtos SET fotos = ${j(fotos)}::jsonb, atualizado_em = now()
        WHERE id = ${id}::uuid AND (${base ? j(base) : null}::jsonb IS NULL OR fotos = ${base ? j(base) : null}::jsonb)
        RETURNING *`) as Row[];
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
