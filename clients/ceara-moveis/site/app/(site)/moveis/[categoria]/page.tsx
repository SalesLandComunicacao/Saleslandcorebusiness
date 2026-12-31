import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIAS, ambientePorSlug, categoriaPorSlug, categoriasDoAmbiente } from '@/content/categorias';
import { listarProdutos } from '@/lib/dados';
import { brl, precoVigente } from '@/lib/preco';
import { meta } from '@/lib/seo/meta';
import { listaLd } from '@/lib/seo/jsonld';
import { Cabecalho } from '@/components/site/Pagina';
import { GradeProdutos } from '@/components/site/ProdutoCard';
import { Beneficios, ChamadaWhatsApp } from '@/components/site/Blocos';
import { JsonLd } from '@/components/site/JsonLd';

export const revalidate = 3600;
export const generateStaticParams = () => CATEGORIAS.map((c) => ({ categoria: c.slug }));

type Props = { params: Promise<{ categoria: string }> };

export async function generateMetadata({ params }: Props) {
  const c = categoriaPorSlug((await params).categoria);
  if (!c) return {};
  return meta({
    titulo: c.titulo,
    descricao: `${c.intro} Até 12x sem juros, entrega e montagem grátis em até 24h. Pague na entrega.`,
    path: `/moveis/${c.slug}`,
  });
}

export default async function PaginaCategoria({ params }: Props) {
  const c = categoriaPorSlug((await params).categoria);
  if (!c) notFound();
  const amb = ambientePorSlug(c.ambiente)!;
  const produtos = await listarProdutos(c.slug);
  const precos = produtos.map(precoVigente);
  const irmas = categoriasDoAmbiente(c.ambiente).filter((x) => x.slug !== c.slug);

  return (
    <>
      <Cabecalho
        trilha={[{ nome: amb.nome, path: `/ambientes/${amb.slug}` }, { nome: c.nome, path: `/moveis/${c.slug}` }]}
        titulo={c.titulo}
        resumo={c.intro}
      />
      <div className="container-x">
        {produtos.length > 0 ? (
          <>
            <p className="py-6 text-sm text-muted">
              {produtos.length} {produtos.length === 1 ? 'modelo' : 'modelos'}, de {brl(Math.min(...precos))} a {brl(Math.max(...precos))}, em até 12x sem juros.
            </p>
            <h2 className="sr-only">Modelos de {c.nome.toLowerCase()}</h2>
            <GradeProdutos produtos={produtos} acimaDaDobra />
          </>
        ) : (
          <p className="py-12 text-muted">No momento não há modelos publicados nesta categoria. Chame no WhatsApp para saber o que chegou na loja.</p>
        )}
        <div className="mt-14 rounded-2xl border border-line bg-sand p-6"><Beneficios /></div>
        {irmas.length > 0 && (
          <section className="pt-12">
            <h2 className="text-xl font-extrabold tracking-tight">Mais móveis para {amb.nome.toLowerCase()}</h2>
            <ul className="mt-4 flex flex-wrap gap-2 text-sm">
              {irmas.map((i) => (
                <li key={i.slug}><Link href={`/moveis/${i.slug}`} className="inline-block rounded-full border border-line bg-white px-4 py-2 font-semibold hover:border-ink">{i.nome}</Link></li>
              ))}
            </ul>
          </section>
        )}
        <div className="pt-14"><ChamadaWhatsApp /></div>
      </div>
      {produtos.length > 0 && <JsonLd data={listaLd(c.titulo, produtos)} />}
    </>
  );
}
