import { describe, it, expect, beforeEach } from 'vitest';
import { createMemoryStore } from '@/lib/store/memory';
import type { Store } from '@/lib/store/types';
import bruto from '@/data/products.json';
import type { ProdutoDados } from '@/lib/products';

let s: Store;
beforeEach(() => {
  s = createMemoryStore();
});

const novo: ProdutoDados = { name: 'Adega JB 4009 Luxo', cat: 'Aparadores e Buffets', variants: ['PRETO'], avista: 500, total: 600, n: 12, dims: { largura: '90 cm' }, info: ['MDP'], ativo: true, destaque: false };

describe('store em memória', () => {
  it('carrega os 538 produtos do catálogo mantendo os slugs atuais', async () => {
    const todos = await s.listar({ incluirInativos: true });
    expect(todos).toHaveLength(538);
    expect(todos.map((p) => p.slug).sort()).toEqual((bruto as { slug: string }[]).map((p) => p.slug).sort());
    expect(new Set(todos.map((p) => p.slug)).size).toBe(538);
  });
  it('fotos do catálogo inicial viram caminhos /produtos/*.webp e a parcela é total ÷ n', async () => {
    const p = await s.porSlug('aparadores-e-buffets-adega-jb-4009-luxo-1');
    expect(p?.images[0]).toBe('/produtos/aparadores-e-buffets-adega-jb-4009-luxo-1-1.webp');
    expect(p).toMatchObject({ avista: 540, total: 600, n: 12, parcel: 50, ativo: true });
  });
  it('há destaques para a página inicial', async () => {
    expect((await s.listar()).filter((p) => p.destaque)).toHaveLength(8);
  });
  it('leitura pública devolve só ativos', async () => {
    const [a] = await s.listar();
    await s.atualizar(a.id, { ativo: false });
    expect((await s.listar()).find((p) => p.id === a.id)).toBeUndefined();
    expect(await s.porSlug(a.slug)).toBeNull();
    expect((await s.porSlug(a.slug, { incluirInativos: true }))?.id).toBe(a.id);
  });
  it('filtra por categoria', async () => {
    const sofas = await s.listar({ categoria: 'Sofás' });
    expect(sofas).toHaveLength(7);
    expect(sofas.every((p) => p.cat === 'Sofás')).toBe(true);
  });
  it('criar gera slug único, sem fotos, no fim da ordem; renomear não muda o slug', async () => {
    const a = await s.criar(novo);
    const b = await s.criar(novo);
    expect(a.slug).toBe('adega-jb-4009-luxo');
    expect(b.slug).toBe('adega-jb-4009-luxo-2');
    expect(a.images).toEqual([]);
    expect(a.parcel).toBe(50);
    expect(a.ordem).toBeGreaterThan(538);
    const r = await s.atualizar(a.id, { name: 'Outro nome', total: 1200 });
    expect(r).toMatchObject({ slug: 'adega-jb-4009-luxo', name: 'Outro nome', parcel: 100 });
  });
  it('definirFotos preserva a ordem; excluir remove', async () => {
    const a = await s.criar(novo);
    const fotos = ['/produtos/b.webp', '/produtos/a.webp'];
    expect((await s.definirFotos(a.id, fotos))?.images).toEqual(fotos);
    // Com base: só troca se as fotos gravadas ainda forem as que a tela viu.
    expect(await s.definirFotos(a.id, ['/produtos/c.webp'], ['/produtos/a.webp'])).toBeNull();
    expect((await s.porId(a.id))?.images).toEqual(fotos);
    expect((await s.definirFotos(a.id, ['/produtos/c.webp'], fotos))?.images).toEqual(['/produtos/c.webp']);
    expect(await s.excluir(a.id)).toBe(true);
    expect(await s.porId(a.id)).toBeNull();
    expect(await s.excluir(a.id)).toBe(false);
  });
  it('porSlugs devolve só ativos; listar respeita o limite', async () => {
    const [a, b] = await s.listar();
    await s.atualizar(b.id, { ativo: false });
    expect((await s.porSlugs([a.slug, b.slug, 'nao-existe'])).map((p) => p.slug)).toEqual([a.slug]);
    expect(await s.listar({ categoria: 'Sofás', limite: 3 })).toHaveLength(3);
  });
  it('o que sai do store é cópia: mexer nela não altera o catálogo', async () => {
    const [a] = await s.listar();
    a.images.push('x');
    a.dims.largura = 'x';
    const de_novo = await s.porId(a.id);
    expect(de_novo?.images).not.toContain('x');
    expect(de_novo?.dims.largura).not.toBe('x');
  });
});
