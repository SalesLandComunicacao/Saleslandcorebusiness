import { categoriaPorSlug } from '@/content/categorias';
import { lerNumero } from '@/lib/preco';
import type { ProdutoDados } from '@/lib/types';

export type Entrada = Record<string, unknown>;
export type Resultado = { ok: true; dados: ProdutoDados } | { ok: false; erros: Record<string, string> };

// Textareas chegam com CRLF; o site e os limites de tamanho trabalham com LF.
const texto = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim() : '');
const marcado = (v: unknown) => v === 'on' || v === 'true' || v === true || v === '1';

export const LIMITES = { nome: 120, descricao: 4000, material: 1500, observacao: 500 };

/** Valida o formulário do painel. Não confia em nada que vem do navegador. */
export function validarProduto(e: Entrada): Resultado {
  const erros: Record<string, string> = {};

  // Uma linha só: o nome entra no llms.txt e na mensagem do WhatsApp.
  const nome = texto(e.nome).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!nome) erros.nome = 'Informe o nome do móvel.';
  else if (nome.length > LIMITES.nome) erros.nome = `O nome pode ter até ${LIMITES.nome} letras.`;

  const categoria = texto(e.categoria);
  if (!categoriaPorSlug(categoria)) erros.categoria = 'Escolha uma categoria.';

  const longo = (campo: 'descricao' | 'material' | 'observacao') => {
    const v = texto(e[campo]);
    if (v.length > LIMITES[campo]) erros[campo] = `Texto longo demais (máximo de ${LIMITES[campo]} letras).`;
    return v;
  };
  const descricao = longo('descricao');
  const material = longo('material');
  const observacao = longo('observacao');

  const medida = (campo: 'altura_cm' | 'largura_cm' | 'profundidade_cm') => {
    if (!texto(e[campo])) return null;
    const n = lerNumero(e[campo]);
    if (n == null || n <= 0 || n > 1000) {
      erros[campo] = 'Medida inválida (em centímetros).';
      return null;
    }
    return n;
  };
  const altura_cm = medida('altura_cm');
  const largura_cm = medida('largura_cm');
  const profundidade_cm = medida('profundidade_cm');

  const centavos = (n: number | null) => (n == null ? null : Math.round(n * 100) / 100);
  const preco = centavos(lerNumero(e.preco));
  if (preco == null || preco <= 0 || preco > 1_000_000) erros.preco = 'Informe o preço, maior que zero.';

  const opcional = (campo: 'parcela_12x' | 'preco_oferta') => {
    if (!texto(e[campo])) return null;
    const n = centavos(lerNumero(e[campo]));
    if (n == null || n <= 0) {
      erros[campo] = 'Valor inválido.';
      return null;
    }
    return n;
  };
  const parcela_12x = opcional('parcela_12x');
  const preco_oferta = opcional('preco_oferta');
  if (preco_oferta != null && preco != null && preco_oferta >= preco) {
    erros.preco_oferta = 'O preço à vista precisa ser menor que o preço normal.';
  }
  if (parcela_12x != null && preco != null && parcela_12x > preco) {
    erros.parcela_12x = 'A parcela não pode ser maior que o preço.';
  }

  if (Object.keys(erros).length) return { ok: false, erros };
  return {
    ok: true,
    dados: {
      nome,
      categoria,
      descricao,
      altura_cm,
      largura_cm,
      profundidade_cm,
      material: material || null,
      observacao: observacao || null,
      preco: preco!,
      parcela_12x,
      preco_oferta,
      ativo: marcado(e.ativo),
      destaque: marcado(e.destaque),
    },
  };
}

type PrecoParcela = { preco: number; parcela_12x: number | null };
/** Se a loja mudou o preço e deixou a parcela antiga no campo, ela é limpa: o site passa a calcular preço ÷ 12. */
export function parcelaAoSalvar(antes: PrecoParcela, novo: PrecoParcela): number | null {
  return novo.preco !== antes.preco && novo.parcela_12x === antes.parcela_12x ? null : novo.parcela_12x;
}
