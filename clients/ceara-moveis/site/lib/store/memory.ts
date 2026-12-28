import type { Store } from './types';
import type { Produto } from '@/lib/types';
import { produtosIniciais } from './seed';
import { slugUnico } from '@/lib/slug';

/** Só para desenvolvimento e testes. Nunca em produção. */
export function createMemoryStore(): Store {
  const itens: Produto[] = produtosIniciais();
  const tentativas: { ip: string; ok: boolean; ts: number }[] = [];
  let seq = itens.length;
  const copia = (p: Produto): Produto => ({ ...p, fotos: p.fotos.map((f) => ({ ...f })) });
  const ordenar = (l: Produto[]) => [...l].sort((a, b) => a.ordem - b.ordem);

  return {
    kind: 'memory',
    async listar(f = {}) {
      return ordenar(itens)
        .filter((p) => (f.incluirInativos || p.ativo) && (!f.categoria || p.categoria === f.categoria))
        .map(copia);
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
      const p: Produto = {
        ...d,
        id: `p${seq}`,
        slug: slugUnico(d.nome, new Set(itens.map((x) => x.slug))),
        fotos: [],
        ordem: Math.max(0, ...itens.map((x) => x.ordem)) + 1,
        atualizado_em: new Date().toISOString(),
      };
      itens.push(p);
      return copia(p);
    },
    async atualizar(id, d) {
      const p = itens.find((x) => x.id === id);
      if (!p) return null;
      Object.assign(p, d, { atualizado_em: new Date().toISOString() });
      return copia(p);
    },
    async definirFotos(id, fotos) {
      const p = itens.find((x) => x.id === id);
      if (!p) return null;
      p.fotos = fotos.map((f) => ({ ...f }));
      p.atualizado_em = new Date().toISOString();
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
