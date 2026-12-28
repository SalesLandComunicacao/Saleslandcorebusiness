import { describe, it, expect } from 'vitest';
import { linkWhatsApp, linkPedido } from '@/lib/whatsapp';

describe('linkWhatsApp', () => {
  it('monta o wa.me com a mensagem codificada', () => {
    const u = new URL(linkWhatsApp('Olá! Quero o catálogo & preços'));
    expect(u.origin + u.pathname).toBe('https://wa.me/5585987861851');
    expect(u.searchParams.get('text')).toBe('Olá! Quero o catálogo & preços');
  });
});

describe('linkPedido', () => {
  it('leva nome, preço e endereço da página', () => {
    const u = new URL(
      linkPedido({ nome: "Painel Evo Tv 55'", slug: 'painel-evo-tv-55', preco: 549, preco_oferta: null }),
    );
    const t = u.searchParams.get('text')!;
    expect(t).toContain("Painel Evo Tv 55'");
    expect(t).toContain('R$ 549,00');
    expect(t).toContain('https://lojacearamoveis.com.br/movel/painel-evo-tv-55');
  });
  it('usa o preço de oferta quando houver', () => {
    const t = new URL(
      linkPedido({ nome: 'Mesa Simpatia', slug: 'mesa-simpatia', preco: 2699, preco_oferta: 2399 }),
    ).searchParams.get('text')!;
    expect(t).toContain('R$ 2.399,00');
  });
});
