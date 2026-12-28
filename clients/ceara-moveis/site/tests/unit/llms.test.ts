import { describe, it, expect } from 'vitest';
import { llmsTxt, llmsFullTxt } from '@/lib/seo/llms';
import { produtosIniciais } from '@/lib/store/seed';

const produtos = produtosIniciais();

describe('llms.txt', () => {
  it('começa com o nome, traz resumo, WhatsApp e links absolutos das categorias', () => {
    const t = llmsTxt(produtos);
    expect(t.startsWith('# Ceará Móveis\n\n> ')).toBe(true);
    expect(t).toContain('https://wa.me/5585987861851');
    expect(t).toContain('https://lojacearamoveis.com.br/moveis/roupeiros');
    expect(t).toContain('/llms-full.txt');
  });
  it('a versão completa lista todos os móveis com preço', () => {
    const t = llmsFullTxt(produtos);
    for (const p of produtos) expect(t).toContain(`/movel/${p.slug})`);
    expect(t).toMatch(/R\$ \d/);
  });
});
