import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ARTIGOS } from '@/content/blog';
import { CATEGORIAS, AMBIENTES } from '@/content/categorias';
import { produtosIniciais } from '@/lib/store/seed';

const produtos = produtosIniciais();
const slugs = new Set(produtos.map((p) => p.slug));
const pub = path.resolve(import.meta.dirname, '../../public');

describe('conteúdo', () => {
  it('tem pelo menos 4 artigos, todos apontando para produtos e imagens que existem', () => {
    expect(ARTIGOS.length).toBeGreaterThanOrEqual(4);
    for (const a of ARTIGOS) {
      for (const s of a.produtos) expect(slugs.has(s), `${a.slug} → ${s}`).toBe(true);
      expect(fs.existsSync(path.join(pub, a.imagem)), a.imagem).toBe(true);
      expect(a.origem.url).toMatch(/^https:\/\/www\.instagram\.com\/p\//);
    }
  });
  it('toda categoria tem ambiente e pelo menos um produto', () => {
    for (const c of CATEGORIAS) {
      expect(AMBIENTES.some((a) => a.slug === c.ambiente), c.slug).toBe(true);
      expect(produtos.some((p) => p.categoria === c.slug), c.slug).toBe(true);
    }
  });
  it('toda foto do catálogo existe em public/produtos', () => {
    for (const p of produtos) for (const f of p.fotos) expect(fs.existsSync(path.join(pub, f.url)), f.url).toBe(true);
  });
});
