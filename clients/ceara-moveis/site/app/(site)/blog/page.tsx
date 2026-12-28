import Link from 'next/link';
import Image from 'next/image';
import { ARTIGOS } from '@/content/blog';
import { meta } from '@/lib/seo/meta';
import { dataBr } from '@/lib/datas';
import { Cabecalho } from '@/components/site/Pagina';

export const metadata = meta({
  titulo: 'Blog: dicas para escolher móveis',
  descricao: 'Guias da Ceará Móveis sobre guarda-roupas, armários de cozinha, sofás e como comprar móveis em Fortaleza pagando só na entrega.',
  path: '/blog',
});

export default function PaginaBlog() {
  return (
    <>
      <Cabecalho trilha={[{ nome: 'Blog', path: '/blog' }]} titulo="Blog da Ceará Móveis" resumo="Vantagens de cada móvel, medidas e dicas para acertar na compra." />
      <ul className="container-x grid gap-6 pt-10 md:grid-cols-2 lg:grid-cols-3">
        {ARTIGOS.map((a, i) => (
          <li key={a.slug}>
            <Link href={`/blog/${a.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg">
              <div className="relative aspect-[16/10] bg-sand">
                <Image src={a.imagem} alt={a.imagemAlt} fill sizes="(max-width: 768px) 100vw, 380px" className="object-cover" priority={i < 3} unoptimized />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-muted"><time dateTime={a.data}>{dataBr(a.data)}</time></p>
                <h2 className="mt-2 text-lg font-bold leading-snug group-hover:text-brand">{a.titulo}</h2>
                <p className="mt-2 text-sm text-muted">{a.resumo}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
