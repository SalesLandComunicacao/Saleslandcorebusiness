import { describe, it, expect } from 'vitest';
import { validarProduto, lerNumero } from '@/lib/produto-form';
import { produtosIniciais } from '@/lib/store/seed';

const base = { name: 'Guarda-roupa Teste', cat: 'Guarda-roupas', avista: '1.000,00', total: '1.200,00', n: '12', ativo: 'on' };

describe('lerNumero', () => {
  it('entende o formato brasileiro', () => {
    expect(lerNumero('1.599,90')).toBe(1599.9);
    expect(lerNumero('1.599')).toBe(1599);
    expect(lerNumero('R$ 540')).toBe(540);
    expect(lerNumero('2,399.90')).toBeNull();
    expect(lerNumero('abc')).toBeNull();
  });
});

describe('validarProduto', () => {
  it('aceita o mínimo e calcula os padrões', () => {
    const r = validarProduto(base);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.dados).toMatchObject({ name: 'Guarda-roupa Teste', cat: 'Guarda-roupas', avista: 1000, total: 1200, n: 12, ativo: true, destaque: false, variants: [], info: [], dims: {} });
  });
  it('total vazio assume o preço à vista; parcelas vazias assumem 12', () => {
    const r = validarProduto({ ...base, total: '', n: '' });
    expect(r.ok && r.dados.total).toBe(1000);
    expect(r.ok && r.dados.n).toBe(12);
  });
  it('recusa preço à vista vazio, zero ou negativo', () => {
    for (const avista of ['', '0', '-5', 'abc']) {
      const r = validarProduto({ ...base, avista });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.erros.avista).toBeTruthy();
    }
  });
  it('recusa total no cartão menor que o à vista', () => {
    const r = validarProduto({ ...base, total: '900' });
    expect(!r.ok && r.erros.total).toBeTruthy();
  });
  it('recusa parcelas fora de 1 a 24 ou quebradas', () => {
    for (const n of ['0', '25', '1,5', 'x']) {
      const r = validarProduto({ ...base, n });
      expect(!r.ok && r.erros.n).toBeTruthy();
    }
  });
  it('recusa categoria fora da lista e nome vazio', () => {
    const r = validarProduto({ ...base, cat: 'Inexistente', name: '  ' });
    expect(!r.ok && r.erros.cat).toBeTruthy();
    expect(!r.ok && r.erros.name).toBeTruthy();
  });
  it('cores e informações viram listas sem linhas vazias nem repetidas', () => {
    const r = validarProduto({ ...base, variants: 'BRANCO\r\n\r\n PRETO \nBRANCO', info: 'Produzido em MDP\n\n3 portas' });
    expect(r.ok && r.dados.variants).toEqual(['BRANCO', 'PRETO']);
    expect(r.ok && r.dados.info).toEqual(['Produzido em MDP', '3 portas']);
  });
  it('medidas: guarda só as preenchidas; número puro ganha "cm"', () => {
    const r = validarProduto({ ...base, largura: '90', altura: ' 1,80 m ', profundidade: '' });
    expect(r.ok && r.dados.dims).toEqual({ largura: '90 cm', altura: '1,80 m' });
  });
  it('medida decimal sem unidade é recusada: "1,60" pode ser metro', () => {
    for (const largura of ['1,60', '2.10']) {
      const r = validarProduto({ ...base, largura });
      expect(!r.ok && r.erros.largura).toMatch(/unidade/);
    }
  });
  it('recusa textos longos demais', () => {
    const r = validarProduto({ ...base, name: 'x'.repeat(200), largura: 'y'.repeat(60) });
    expect(!r.ok && r.erros.name).toBeTruthy();
    expect(!r.ok && r.erros.largura).toBeTruthy();
  });
  it('nome fica em uma linha só', () => {
    const r = validarProduto({ ...base, name: 'Mesa\nde  centro' });
    expect(r.ok && r.dados.name).toBe('Mesa de centro');
  });
});

describe('catálogo inicial', () => {
  it('os 538 móveis da carga passam pela validação do painel sem mudar, salvo linha repetida (senão a loja não consegue editá-los)', () => {
    const num = (v: number) => String(v).replace('.', ',');
    for (const p of produtosIniciais()) {
      const r = validarProduto({ name: p.name, cat: p.cat, avista: num(p.avista), total: num(p.total), n: String(p.n), variants: p.variants.join('\n'), info: p.info.join('\n'), ...p.dims, ativo: 'on', destaque: p.destaque ? 'on' : '' });
      expect(r.ok, `${p.slug}: ${JSON.stringify(!r.ok && r.erros)}`).toBe(true);
      if (r.ok) expect(r.dados, p.slug).toEqual({ name: p.name, cat: p.cat, variants: p.variants, avista: p.avista, total: p.total, n: p.n, dims: p.dims, info: [...new Set(p.info)], ativo: true, destaque: p.destaque });
    }
  });
});
