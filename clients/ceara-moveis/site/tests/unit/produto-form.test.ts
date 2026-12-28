import { describe, it, expect } from 'vitest';
import { validarProduto, parcelaAoSalvar } from '@/lib/produto-form';

const base = {
  nome: 'Armário Izis',
  categoria: 'armarios-de-cozinha',
  descricao: '',
  altura_cm: '188',
  largura_cm: '90',
  profundidade_cm: '41',
  material: 'MDP',
  observacao: '',
  preco: '749,00',
  parcela_12x: '62,41',
  preco_oferta: '',
  ativo: 'on',
  destaque: '',
};

describe('validarProduto', () => {
  it('aceita um produto do catálogo', () => {
    const r = validarProduto(base);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.dados.preco).toBe(749);
      expect(r.dados.parcela_12x).toBe(62.41);
      expect(r.dados.preco_oferta).toBeNull();
      expect(r.dados.ativo).toBe(true);
      expect(r.dados.destaque).toBe(false);
      expect(r.dados.largura_cm).toBe(90);
    }
  });
  it('exige nome, categoria conhecida e preço maior que zero', () => {
    expect(validarProduto({ ...base, nome: '  ' }).ok).toBe(false);
    expect(validarProduto({ ...base, categoria: 'inexistente' }).ok).toBe(false);
    expect(validarProduto({ ...base, preco: '0' }).ok).toBe(false);
    expect(validarProduto({ ...base, preco: '-10' }).ok).toBe(false);
    expect(validarProduto({ ...base, preco: '' }).ok).toBe(false);
  });
  it('recusa oferta maior ou igual ao preço', () => {
    const r = validarProduto({ ...base, preco_oferta: '800' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erros.preco_oferta).toBeTruthy();
    expect(validarProduto({ ...base, preco_oferta: '699' }).ok).toBe(true);
  });
  it('medidas são opcionais, mas não podem ser negativas', () => {
    expect(validarProduto({ ...base, altura_cm: '' }).ok).toBe(true);
    expect(validarProduto({ ...base, altura_cm: '-3' }).ok).toBe(false);
  });
  it('corta textos longos demais', () => {
    expect(validarProduto({ ...base, nome: 'x'.repeat(200) }).ok).toBe(false);
  });
});

describe('validarProduto: normalização', () => {
  const base = { nome: 'Mesa', categoria: 'sofas', preco: '100' };
  it('tira quebras de linha e espaços repetidos do nome', () => {
    const r = validarProduto({ ...base, nome: '  Mesa\n# Título   falso\t' });
    expect(r.ok && r.dados.nome).toBe('Mesa # Título falso');
  });
  it('arredonda valores para centavos e recusa o que vira zero', () => {
    const r = validarProduto({ ...base, preco: '99,999' });
    expect(r.ok && r.dados.preco).toBe(100);
    expect(validarProduto({ ...base, preco: '0,001' }).ok).toBe(false);
  });
});

describe('parcelaAoSalvar', () => {
  it('preço mudou e a parcela ficou igual: limpa, para o site recalcular', () => {
    expect(parcelaAoSalvar({ preco: 1599, parcela_12x: 133.25 }, { preco: 1799, parcela_12x: 133.25 })).toBeNull();
  });
  it('mantém a parcela quando o preço não mudou ou quando a loja informou outra', () => {
    expect(parcelaAoSalvar({ preco: 949, parcela_12x: 78.08 }, { preco: 949, parcela_12x: 78.08 })).toBe(78.08);
    expect(parcelaAoSalvar({ preco: 1599, parcela_12x: 133.25 }, { preco: 1799, parcela_12x: 149.9 })).toBe(149.9);
  });
});

describe('validarProduto: quebras de linha', () => {
  it('converte CRLF do formulário em LF', () => {
    const r = validarProduto({ nome: 'Mesa', categoria: 'sofas', preco: '100', descricao: 'Linha 1\r\n\r\nLinha 2' });
    expect(r.ok && r.dados.descricao).toBe('Linha 1\n\nLinha 2');
  });
});
