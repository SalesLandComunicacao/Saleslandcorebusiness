/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from 'vitest';
import { produtoLd, lojaLd, breadcrumbLd, faqLd } from '@/lib/seo/jsonld';
import type { Produto } from '@/lib/types';

const p: Produto = {
  id: '1',
  slug: 'mesa-simpatia-c-4-cadeiras',
  nome: 'Mesa Simpatia c/ 4 Cadeiras',
  categoria: 'mesas-e-cadeiras',
  descricao: '',
  altura_cm: 78,
  largura_cm: 90,
  profundidade_cm: 90,
  material: 'Madeira Maciça',
  observacao: null,
  preco: 2699,
  parcela_12x: 224.91,
  preco_oferta: 2399,
  fotos: [{ url: '/produtos/12.webp' }],
  ativo: true,
  destaque: false,
  ordem: 0,
  atualizado_em: '2026-12-28T12:00:00.000Z',
};

describe('produtoLd', () => {
  it('gera Product com Offer no preço vigente', () => {
    const ld = produtoLd(p) as Record<string, any>;
    expect(ld['@type']).toBe('Product');
    expect(ld.offers.price).toBe('2399.00');
    expect(ld.offers.priceCurrency).toBe('BRL');
    expect(ld.offers.availability).toBe('https://schema.org/InStock');
    expect(ld.image[0]).toBe('https://lojacearamoveis.com.br/produtos/12.webp');
    expect(ld.url).toBe('https://lojacearamoveis.com.br/movel/mesa-simpatia-c-4-cadeiras');
    expect(ld.width.value).toBe(90);
    expect(ld.aggregateRating).toBeUndefined();
  });
  it('produto pausado sai como fora de estoque e sem foto não quebra', () => {
    const ld = produtoLd({ ...p, ativo: false, fotos: [] }) as Record<string, any>;
    expect(ld.offers.availability).toBe('https://schema.org/OutOfStock');
    expect(ld.image).toBeUndefined();
  });
  it('mantém URL absoluta de foto externa', () => {
    const ld = produtoLd({ ...p, fotos: [{ url: 'https://x.public.blob.vercel-storage.com/a.webp' }] }) as Record<string, any>;
    expect(ld.image[0]).toBe('https://x.public.blob.vercel-storage.com/a.webp');
  });
});

describe('lojaLd', () => {
  it('é FurnitureStore com telefone e endereço, sem nota agregada (a nota é do Google, não do site)', () => {
    const semNota = lojaLd() as Record<string, any>;
    expect(semNota['@type']).toBe('FurnitureStore');
    expect(semNota.telephone).toBe('+5585987861851');
    expect(semNota.address.addressLocality).toBe('Fortaleza');
    expect(semNota.aggregateRating).toBeUndefined();
  });
});

describe('breadcrumbLd e faqLd', () => {
  it('numeram a trilha e montam perguntas', () => {
    const b = breadcrumbLd([{ nome: 'Início', path: '/' }, { nome: 'Sofás', path: '/moveis/sofas' }]) as Record<string, any>;
    expect(b.itemListElement[1].position).toBe(2);
    expect(b.itemListElement[1].item).toBe('https://lojacearamoveis.com.br/moveis/sofas');
    const f = faqLd([{ pergunta: 'Entrega?', resposta: 'Sim.' }]) as Record<string, any>;
    expect(f.mainEntity[0].acceptedAnswer.text).toBe('Sim.');
  });
});

describe('produtoLd: material', () => {
  it('omite material de várias linhas ou em tópicos', () => {
    expect((produtoLd({ ...p, material: '-Retrátil e Reclinável.\n-Espuma D28' }) as Record<string, any>).material).toBeUndefined();
    expect((produtoLd({ ...p, material: 'MDP' }) as Record<string, any>).material).toBe('MDP');
  });
});
