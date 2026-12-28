import type { Metadata } from 'next';
import { SITE } from '@/content/site';

/**
 * O site só é indexável com INDEXAVEL=1, ligada no ambiente de produção da Vercel no Go-Live
 * (quando o domínio oficial apontar para cá). Antes disso, e em toda prévia, sai com noindex:
 * o primeiro deploy de um projeto novo já entra como "production" em *.vercel.app.
 */
export const indexavel = () => process.env.INDEXAVEL === '1' && process.env.VERCEL_ENV !== 'preview';

export function meta(op: { titulo: string; descricao: string; path: string; imagem?: string; absoluto?: boolean; artigo?: boolean }): Metadata {
  const title = op.absoluto ? { absolute: op.titulo } : op.titulo;
  return {
    title,
    description: op.descricao,
    alternates: { canonical: op.path },
    openGraph: {
      title: op.titulo,
      description: op.descricao,
      url: op.path,
      siteName: SITE.nome,
      locale: 'pt_BR',
      type: op.artigo ? 'article' : 'website',
      // Declarar openGraph na página apaga a imagem herdada de app/opengraph-image.jpg: por isso o padrão explícito.
      images: [{ url: op.imagem ?? '/opengraph-image.jpg' }],
    },
  };
}
