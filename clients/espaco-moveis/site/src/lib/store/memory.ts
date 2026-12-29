import type { Store } from "./types";
import { parcela, slugify, type Product } from "@/lib/products";
import { produtosIniciais } from "./seed";

/** Slug livre para um nome novo: acrescenta -2, -3… se já existir. */
export function slugUnico(nome: string, usados: Set<string>): string {
  const base = slugify(nome) || "movel";
  if (!usados.has(base)) return base;
  let n = 2;
  while (usados.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/** Só para desenvolvimento e testes. Nunca em produção. */
export function createMemoryStore(): Store {
  const itens: Product[] = produtosIniciais();
  const tentativas: { ip: string; ok: boolean; ts: number }[] = [];
  let seq = 0;
  const copia = (p: Product): Product => ({ ...p, variants: [...p.variants], images: [...p.images], info: [...p.info], dims: { ...p.dims } });
  const tocar = (p: Product) => {
    p.parcel = parcela(p.total, p.n);
    p.atualizadoEm = new Date().toISOString();
  };

  return {
    kind: "memory",
    async listar(f = {}) {
      return [...itens]
        .sort((a, b) => a.ordem - b.ordem)
        .filter((p) => (f.incluirInativos || p.ativo) && (!f.categoria || p.cat === f.categoria))
        .slice(0, f.limite ?? undefined)
        .map(copia);
    },
    async porSlugs(slugs) {
      return itens.filter((p) => p.ativo && slugs.includes(p.slug)).map(copia);
    },
    async porSlug(slug, op = {}) {
      const p = itens.find((x) => x.slug === slug && (op.incluirInativos || x.ativo));
      return p ? copia(p) : null;
    },
    async porId(id) {
      const p = itens.find((x) => x.id === id);
      return p ? copia(p) : null;
    },
    async criar(d) {
      seq++;
      const p: Product = {
        ...copia({ ...d, id: "", slug: "", images: [], parcel: 0, ordem: 0, atualizadoEm: "" }),
        id: `novo-${seq}`,
        slug: slugUnico(d.name, new Set(itens.map((x) => x.slug))),
        ordem: Math.max(0, ...itens.map((x) => x.ordem)) + 1,
      };
      tocar(p);
      itens.push(p);
      return copia(p);
    },
    async atualizar(id, d) {
      const p = itens.find((x) => x.id === id);
      if (!p) return null;
      Object.assign(p, copia({ ...p, ...d }));
      tocar(p);
      return copia(p);
    },
    async definirFotos(id, fotos, base) {
      const p = itens.find((x) => x.id === id);
      if (!p) return null;
      if (base && JSON.stringify(base) !== JSON.stringify(p.images)) return null;
      p.images = [...fotos];
      tocar(p);
      return copia(p);
    },
    async excluir(id) {
      const i = itens.findIndex((x) => x.id === id);
      if (i < 0) return false;
      itens.splice(i, 1);
      return true;
    },
    async recordLoginAttempt(ip, ok) {
      tentativas.push({ ip, ok, ts: Date.now() });
    },
    async countRecentFailures(ip, windowMin) {
      const desde = Date.now() - windowMin * 60_000;
      return tentativas.filter((t) => t.ip === ip && !t.ok && t.ts > desde).length;
    },
    async limparFalhas(ip) {
      for (let i = tentativas.length - 1; i >= 0; i--) if (tentativas[i].ip === ip && !tentativas[i].ok) tentativas.splice(i, 1);
    },
  };
}
