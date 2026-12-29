import { describe, it, expect } from 'vitest';
import { conferir, itensValidos, type CartItem } from '@/lib/cart';

const item = (slug: string, extra: Partial<CartItem> = {}): CartItem => ({ slug, qty: 2, name: 'Antigo', avista: 100, n: 12, parcel: 10, image: '/produtos/a.webp', ...extra });
const atual = (slug: string) => ({ id: slug, slug, cat: 'Sofás', name: 'Novo', avista: 150, n: 10, parcel: 18, image: '/produtos/b.webp', cores: 1, busca: '' });

describe('pedido guardado no navegador', () => {
  it('itensValidos descarta o que não tem o formato esperado', () => {
    expect(itensValidos('x')).toEqual([]);
    expect(itensValidos([{ slug: 'a', qty: 1 }, null, item('b'), item('c', { qty: 0 })])).toEqual([item('b')]);
  });
  it('conferir atualiza preço, nome e foto, mantém quantidade e cor, e remove o que saiu do site', () => {
    const r = conferir([item('a', { variante: 'BEGE' }), item('b'), item('c')], ['a', 'b'], [atual('a')]);
    expect(r).toEqual([{ slug: 'a', qty: 2, variante: 'BEGE', name: 'Novo', avista: 150, n: 10, parcel: 18, image: '/produtos/b.webp' }, item('c')]);
  });
});
