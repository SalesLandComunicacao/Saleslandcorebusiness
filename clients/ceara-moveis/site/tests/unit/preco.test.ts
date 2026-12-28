import { describe, it, expect } from 'vitest';
import { brl, parcela12, precoVigente, lerNumero, textoPreco } from '@/lib/preco';

describe('brl', () => {
  it('formata em reais', () => {
    expect(brl(1049)).toBe('R$ 1.049,00');
    expect(brl(62.41)).toBe('R$ 62,41');
  });
});

describe('parcela12', () => {
  it('usa a parcela informada pela loja', () => {
    expect(parcela12({ preco: 949, parcela_12x: 78.08 })).toBe(78.08);
  });
  it('calcula a parcela quando o campo está vazio, sem arredondar para cima', () => {
    expect(parcela12({ preco: 749, parcela_12x: null })).toBe(62.41);
    expect(parcela12({ preco: 1200, parcela_12x: null })).toBe(100);
  });
});

describe('precoVigente', () => {
  it('usa a oferta quando existe e é menor', () => {
    expect(precoVigente({ preco: 2699, preco_oferta: 2399 })).toBe(2399);
    expect(precoVigente({ preco: 2699, preco_oferta: null })).toBe(2699);
    expect(precoVigente({ preco: 2699, preco_oferta: 3000 })).toBe(2699);
  });
});

describe('lerNumero', () => {
  it('aceita vírgula e ponto de milhar', () => {
    expect(lerNumero('1.049,00')).toBe(1049);
    expect(lerNumero('62,41')).toBe(62.41);
    expect(lerNumero('749')).toBe(749);
    expect(lerNumero('749.5')).toBe(749.5);
    expect(lerNumero('R$ 2.399,90')).toBe(2399.9);
  });
  it('sem vírgula, ponto seguido de 3 dígitos é milhar (1.599 não vira 1,60)', () => {
    expect(lerNumero('1.599')).toBe(1599);
    expect(lerNumero('12.345.678')).toBe(12345678);
    expect(lerNumero('1.59')).toBe(1.59);
  });
  it('devolve null para vazio ou inválido', () => {
    expect(lerNumero('')).toBeNull();
    expect(lerNumero('abc')).toBeNull();
    expect(lerNumero(null)).toBeNull();
  });
});

describe('textoPreco', () => {
  it('sem preço à vista: preço e parcela', () => {
    expect(textoPreco({ preco: 1999, preco_oferta: null, parcela_12x: 166.58 })).toBe('R$ 1.999,00 ou 12x de R$ 166,58 sem juros');
  });
  it('com preço à vista: deixa claro que o parcelado é sobre o preço cheio', () => {
    expect(textoPreco({ preco: 2699, preco_oferta: 2399, parcela_12x: 224.91 })).toBe('R$ 2.399,00 à vista ou 12x de R$ 224,91 sem juros');
  });
});

describe('lerNumero: formatos recusados', () => {
  it('recusa letras, notação estrangeira e zero à esquerda com ponto', () => {
    expect(lerNumero('1e3')).toBeNull();
    expect(lerNumero('2,399.90')).toBeNull();
    expect(lerNumero('mil')).toBeNull();
    expect(lerNumero('0.500')).toBe(0.5);
    expect(lerNumero('R$ 749')).toBe(749);
  });
});
