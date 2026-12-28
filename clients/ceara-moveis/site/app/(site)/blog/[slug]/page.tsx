import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ARTIGOS, artigoPorSlug } from '@/content/blog';
import { produtosPorSlugs } from '@/lib/dados';
import { meta } from '@/lib/seo/meta';
import { dataBr } from '@/lib/datas';
import { artigoLd } from '@/lib/seo/jsonld';
import { Cabecalho } from '@/components/site/Pagina';
import { GradeProdutos } from '@/components/site/ProdutoCard';
import { ChamadaWhatsApp } from '@/components/site/Blocos';
import { JsonLd } from '@/components/site/JsonLd';

export const revalidate = 3600;
export const generateStaticParams = () => ARTIGOS.map((a) => ({ slug: a.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const a = artigoPorSlug((await params).slug);
  if (!a) return {};
  // Títulos de artigo já são longos: saem sem o sufixo com o nome da loja.
  return meta({ titulo: a.titulo, descricao: a.resumo, path: `/blog/${a.slug}`, imagem: a.imagem, absoluto: a.titulo.length > 45, artigo: true });
}

export default async function PaginaArtigo({ params }: Props) {
  const a = artigoPorSlug((await params).slug);
  if (!a) notFound();
  const produtos = await produtosPorSlugs(a.produtos);
  const outros = ARTIGOS.filter((x) => x.slug !== a.slug).slice(0, 3);

  return (
    <>
      <Cabecalho trilha={[{ nome: 'Blog', path: '/blog' }, { nome: a.titulo, path: `/blog/${a.slug}` }]} titulo={a.titulo} resumo={a.resumo} />
      <article className="container-x max-w-3xl pt-8">
        <p className="text-sm text-muted">
          Por Ceará Móveis · <time dateTime={a.data}>{dataBr(a.data)}</time>
        </p>
        <div className="relative mt-5 aspect-[16/10] overflow-hidden rounded-2xl bg-sand">
          <Image src={a.imagem} alt={a.imagemAlt} fill sizes="(max-width: 768px) 100vw, 760px" className="object-cover" priority unoptimized />
        </div>
        <div className="prose-cm mt-6">
          {a.secoes.map((s) => (
            <section key={s.titulo}>
              <h2>{s.titulo}</h2>
              {s.paragrafos?.map((p, i) => (<p key={i}>{p}</p>))}
              {s.lista && (<ul>{s.lista.map((l, i) => (<li key={i}>{l}</li>))}</ul>)}
            </section>
          ))}
        </div>
        <p className="mt-6 rounded-xl border border-line bg-sand px-4 py-3 text-sm text-muted">
          Este artigo nasceu de uma publicação da loja no Instagram, de {dataBr(a.origem.data)}.{' '}
          <a href={a.origem.url} target="_blank" rel="noopener" className="font-semibold text-ink underline">Ver a publicação</a>. Preços e medidas conferidos no catálogo da loja em {dataBr(a.data)}.
        </p>
      </article>

      {produtos.length > 0 && (
        <section className="container-x pt-14">
          <h2 className="mb-6 text-2xl font-extrabold tracking-tight">Móveis citados neste artigo</h2>
          <GradeProdutos produtos={produtos} />
        </section>
      )}

      <section className="container-x pt-14">
        <h2 className="text-2xl font-extrabold tracking-tight">Leia também</h2>
        <ul className="mt-4 space-y-2">
          {outros.map((o) => (<li key={o.slug}><Link href={`/blog/${o.slug}`} className="font-semibold text-brand hover:underline">{o.titulo}</Link></li>))}
        </ul>
      </section>
      <div className="container-x pt-14"><ChamadaWhatsApp /></div>
      <JsonLd data={artigoLd(a)} />
    </>
  );
}
