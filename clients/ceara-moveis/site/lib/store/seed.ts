import bruto from '@/data/produtos.json';
import { materialSimples, textoMedidas } from '@/lib/preco';
import { categoriaPorNome } from '@/content/categorias';
import { slugUnico } from '@/lib/slug';
import type { Produto } from '@/lib/types';

type Bruto = {
  nome: string;
  categoria: string;
  altura_cm: number | null;
  largura_cm: number | null;
  profundidade_cm: number | null;
  material: string | null;
  observacao: string | null;
  preco: number;
  parcela_12x: number | null;
  preco_oferta_a_vista: number | null;
  fotos: string[];
};

/** Um destaque por categoria na home (escolha da Sales Land; a loja muda pelo painel). */
const DESTAQUES = new Set([
  'estofado-jessica-cemara',
  'roupeiro-florida-8-portas-4-gavetas-c-espelho',
  'armario-pilar',
  'cama-box-casal-vigor-topazio',
  'home-titan-2-0-tv-75',
  'mesa-madri-c-6-cadeiras',
  'cozinha-modular-ravena',
  'comoda-nalu-8-gavetas',
  'painel-nobre-tv-90',
  'penteadeira-valence',
]);

/** Descrição de partida, só com o que o catálogo informa. A loja reescreve pelo painel. */
function descricaoInicial(singular: string, b: Bruto): string {
  const medidas = textoMedidas(b);
  const material = materialSimples(b.material);
  return [`${singular}${medidas ? ` com ${medidas}` : ''}.`, material && `Material: ${material.replace(/\.$/, '')}.`].filter(Boolean).join(' ');
}

/** Catálogo do WhatsApp (15 e 16/12/2026) convertido para o formato do site. Preços, medidas e materiais não são completados nem corrigidos. */
export function produtosIniciais(agora = '2026-12-28T12:00:00.000Z'): Produto[] {
  const usados = new Set<string>();
  return (bruto as Bruto[]).map((b, i) => {
    const cat = categoriaPorNome(b.categoria);
    if (!cat) throw new Error(`Categoria desconhecida no catálogo: ${b.categoria}`);
    const slug = slugUnico(b.nome, usados);
    usados.add(slug);
    return {
      id: `p${i + 1}`,
      slug,
      nome: b.nome,
      categoria: cat.slug,
      descricao: descricaoInicial(cat.singular, b),
      altura_cm: b.altura_cm,
      largura_cm: b.largura_cm,
      profundidade_cm: b.profundidade_cm,
      material: b.material,
      observacao: b.observacao,
      preco: b.preco,
      parcela_12x: b.parcela_12x,
      preco_oferta: b.preco_oferta_a_vista,
      fotos: b.fotos.map((f) => ({ url: `/produtos/${f.replace(/\.jpg$/, '.webp')}` })),
      ativo: true,
      destaque: DESTAQUES.has(slug),
      ordem: i + 1,
      atualizado_em: agora,
    };
  });
}
