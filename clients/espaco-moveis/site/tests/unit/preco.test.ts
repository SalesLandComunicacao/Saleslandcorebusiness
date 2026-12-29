import { describe, it, expect } from 'vitest';
import { aPartirDe, parcela } from '@/lib/products';
import { descricaoCategoria } from '@/lib/seo/textos';
import { produtosIniciais } from '@/lib/store/seed';

describe('preço "a partir de"', () => {
  it('ignora acessórios; só com acessórios, usa o menor; lista vazia dá 0', () => {
    expect(aPartirDe([{ name: 'Travesseiro Viscoelástico', avista: 20 }, { name: 'Cama Box Casal', avista: 629 }])).toBe(629);
    expect(aPartirDe([{ name: 'Travesseiro', avista: 20 }, { name: 'Protetor de colchão', avista: 35 }])).toBe(20);
    expect(aPartirDe([])).toBe(0);
  });
  it('a descrição de Cama Box Casal não anuncia o preço do travesseiro', () => {
    const ps = produtosIniciais().filter((p) => p.cat === 'Cama Box Casal');
    expect(Math.min(...ps.map((p) => p.avista))).toBeLessThan(100);
    expect(aPartirDe(ps)).toBeGreaterThan(300);
    expect(descricaoCategoria('Cama Box Casal', ps)).toMatch(/^Cama Box Casal em Fortaleza: 54 modelos a partir de R\$\s\d{3}/);
  });
  it('parcela arredonda em centavos', () => {
    expect(parcela(600, 12)).toBe(50);
    expect(parcela(1000, 3)).toBe(333.33);
  });
});
