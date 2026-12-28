import { describe, it, expect, beforeEach } from 'vitest';
import { createMemoryStore } from '@/lib/store/memory';
import type { Store } from '@/lib/store/types';

let s: Store;
beforeEach(() => {
  s = createMemoryStore();
});

const novo = {
  nome: 'Mesa Granito c/ 4 Cadeiras Tubular',
  categoria: 'mesas-e-cadeiras',
  descricao: '',
  altura_cm: 88,
  largura_cm: 100,
  profundidade_cm: 70,
  material: 'Ferro',
  observacao: null,
  preco: 500,
  parcela_12x: null,
  preco_oferta: null,
  ativo: true,
  destaque: false,
};

describe('store em memória (mesmo contrato do banco)', () => {
  it('carrega os 71 produtos do catálogo com slugs únicos', async () => {
    const todos = await s.listar({ incluirInativos: true });
    expect(todos).toHaveLength(71);
    expect(new Set(todos.map((p) => p.slug)).size).toBe(71);
    expect(todos.every((p) => p.fotos.length > 0)).toBe(true);
  });
  it('leitura pública devolve só ativos', async () => {
    const [a] = await s.listar();
    await s.atualizar(a.id, { ativo: false });
    expect((await s.listar()).find((p) => p.id === a.id)).toBeUndefined();
    expect(await s.porSlug(a.slug)).toBeNull();
    expect((await s.porSlug(a.slug, { incluirInativos: true }))?.id).toBe(a.id);
  });
  it('criar gera slug único e renomear não muda o slug', async () => {
    const c = await s.criar(novo);
    expect(c.slug).toMatch(/^mesa-granito-c-4-cadeiras-tubular-\d+$/);
    const r = await s.atualizar(c.id, { nome: 'Outro nome' });
    expect(r?.slug).toBe(c.slug);
    expect(r?.nome).toBe('Outro nome');
  });
  it('preserva a ordem das fotos e exclui produto', async () => {
    const c = await s.criar(novo);
    await s.definirFotos(c.id, [{ url: '/b.webp' }, { url: '/a.webp' }]);
    expect((await s.porId(c.id))?.fotos.map((f) => f.url)).toEqual(['/b.webp', '/a.webp']);
    expect(await s.excluir(c.id)).toBe(true);
    expect(await s.porId(c.id)).toBeNull();
    expect(await s.excluir(c.id)).toBe(false);
  });
  it('filtra por categoria e conta tentativas de login', async () => {
    const sofas = await s.listar({ categoria: 'sofas' });
    expect(sofas).toHaveLength(1);
    await s.recordLoginAttempt('ip', false);
    await s.recordLoginAttempt('ip', false);
    await s.recordLoginAttempt('ip', true);
    expect(await s.countRecentFailures('ip', 15)).toBe(2);
  });
});

describe('seed: descrição factual', () => {
  it('todo produto nasce com descrição montada de categoria, medidas e material', async () => {
    const todos = await createMemoryStore().listar({ incluirInativos: true });
    expect(todos.every((x) => x.descricao.length > 20)).toBe(true);
    const florida = todos.find((x) => x.slug === 'roupeiro-florida-8-portas-4-gavetas-c-espelho')!;
    expect(florida.descricao).toBe('Roupeiro com 203 cm de altura, 203 cm de largura e 47 cm de profundidade. Material: MDP.');
  });
});

describe('tentativas de login', () => {
  it('limparFalhas zera só as falhas daquele IP', async () => {
    const st = createMemoryStore();
    await st.recordLoginAttempt('a', false);
    await st.recordLoginAttempt('a', false);
    await st.recordLoginAttempt('b', false);
    await st.limparFalhas('a');
    expect(await st.countRecentFailures('a', 15)).toBe(0);
    expect(await st.countRecentFailures('b', 15)).toBe(1);
  });
});
