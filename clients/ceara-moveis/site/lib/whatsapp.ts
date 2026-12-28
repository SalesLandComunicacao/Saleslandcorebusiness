import { SITE } from '@/content/site';
import { brl, precoVigente, temAVista } from '@/lib/preco';

export function linkWhatsApp(mensagem: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

export function linkPedido(p: { nome: string; slug: string; preco: number; preco_oferta: number | null }): string {
  return linkWhatsApp(
    `Olá! Vi no site e quero pedir: ${p.nome} (${brl(precoVigente(p))}${temAVista(p) ? ' à vista' : ''}).\n${SITE.url}/movel/${p.slug}`,
  );
}

export const MSG_GERAL = 'Olá! Vim pelo site da Ceará Móveis e quero fazer um pedido.';
export const MSG_BIOLINK = 'Olá! Vim pelo Instagram da Ceará Móveis e quero atendimento.';
