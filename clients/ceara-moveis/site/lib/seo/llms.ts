import { SITE, enderecoLinha } from '@/content/site';
import { AMBIENTES, CATEGORIAS, categoriasDoAmbiente } from '@/content/categorias';
import { ARTIGOS } from '@/content/blog';
import { FAQ } from '@/content/faq';
import { textoMedidas, textoPreco } from '@/lib/preco';
import type { Produto } from '@/lib/types';

const cabecalho = () => [
  `# ${SITE.nome}`,
  '',
  `> ${SITE.descricao}`,
  '',
  `- Endereço: ${enderecoLinha()}`,
  `- Horário: ${SITE.horario.map((h) => `${h.dias}, ${h.horas}`).join('; ')}`,
  `- WhatsApp para pedidos: ${SITE.whatsappExibicao} (https://wa.me/${SITE.whatsapp})`,
  `- Instagram: ${SITE.instagram}`,
  `- Diferenciais: ${SITE.diferenciais.map((d) => d.titulo).join('; ')}. ${SITE.entregaArea}.`,
  `- História: ${SITE.numeros.anos} anos de loja e mais de ${SITE.numeros.clientes} clientes atendidos.`,
  `- Avaliação no Google: ${String(SITE.google.nota).replace('.', ',')} de 5, com ${SITE.google.avaliacoes} avaliações (em ${SITE.google.data}).`,
  '',
];

export function llmsTxt(produtos: Produto[]): string {
  const l = cabecalho();
  l.push('## Catálogo por ambiente', '');
  for (const a of AMBIENTES) {
    l.push(`- [${a.titulo}](${SITE.url}/ambientes/${a.slug}): ${a.intro}`);
    for (const c of categoriasDoAmbiente(a.slug)) {
      const n = produtos.filter((p) => p.categoria === c.slug).length;
      if (n) l.push(`  - [${c.nome}](${SITE.url}/moveis/${c.slug}): ${n} ${n === 1 ? 'modelo' : 'modelos'}. ${c.intro}`);
    }
  }
  l.push('', '## Informações da loja', '');
  l.push(`- [A loja](${SITE.url}/loja): endereço, horário e como chegar`);
  l.push(`- [Entrega e montagem](${SITE.url}/entrega-e-montagem): pronta entrega, com entrega e montagem grátis em até 24 horas em Fortaleza`);
  l.push(`- [Formas de pagamento](${SITE.url}/formas-de-pagamento): até 12x sem juros, desconto especial à vista e pagamento somente na entrega`);
  l.push(`- [Dúvidas frequentes](${SITE.url}/duvidas)`);
  l.push('', '## Blog', '');
  for (const a of ARTIGOS) l.push(`- [${a.titulo}](${SITE.url}/blog/${a.slug}): ${a.resumo}`);
  l.push('', '## Optional', '', `- [Catálogo completo em texto](${SITE.url}/llms-full.txt): todos os móveis com medidas, material e preço`);
  return l.join('\n') + '\n';
}

export function llmsFullTxt(produtos: Produto[]): string {
  const l = cabecalho();
  l.push('## Perguntas frequentes', '');
  for (const f of FAQ) l.push(`### ${f.pergunta}`, '', f.resposta, '');
  l.push('## Catálogo completo', '', 'Preços informados pela loja; valor e disponibilidade são confirmados no WhatsApp.', '');
  for (const c of CATEGORIAS) {
    const itens = produtos.filter((p) => p.categoria === c.slug);
    if (!itens.length) continue;
    l.push(`### ${c.nome}`, '');
    for (const p of itens) {
      const medidas = textoMedidas(p);
      l.push(`- [${p.nome}](${SITE.url}/movel/${p.slug}): ${textoPreco(p)}.${medidas ? ` Medidas: ${medidas}.` : ''}${p.material ? ` Material: ${p.material.split('\n').map((x) => x.trim().replace(/^-\s*/, '').replace(/\.$/, '')).filter(Boolean).join('; ')}.` : ''}`);
    }
    l.push('');
  }
  return l.join('\n');
}
