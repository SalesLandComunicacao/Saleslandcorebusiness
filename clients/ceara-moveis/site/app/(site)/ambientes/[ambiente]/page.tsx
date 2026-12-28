import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AMBIENTES, ambientePorSlug, categoriasDoAmbiente } from '@/content/categorias';
import { listarProdutos } from '@/lib/dados';
import { meta } from '@/lib/seo/meta';
import { listaLd } from '@/lib/seo/jsonld';
import { Cabecalho } from '@/components/site/Pagina';
import { GradeProdutos } from '@/components/site/ProdutoCard';
import { Beneficios, ChamadaWhatsApp } from '@/components/site/Blocos';
import { JsonLd } from '@/components/site/JsonLd';

export const revalidate = 3600;
export const generateStaticParams = () => AMBIENTES.map((a) => ({ ambiente: a.slug }));

type Props = { params: Promise<{ ambiente: string }> };

export async function generateMetadata({ params }: Props) {
  const a = ambientePorSlug((await params).ambiente);
  if (!a) return {};
  return meta({ titulo: a.titulo, descricao: a.intro, path: `/ambientes/${a.slug}` });
}

export default async function PaginaAmbiente({ params }: Props) {
  const a = ambientePorSlug((await params).ambiente);
  if (!a) notFound();
  const categorias = categoriasDoAmbiente(a.slug);
  const todos = await listarProdutos();
  // Até 8 por categoria: o mesmo recorte vai para a tela e para os dados estruturados.
  const grupos = categorias.map((c) => ({ c, total: todos.filter((p) => p.categoria === c.slug).length, itens: todos.filter((p) => p.categoria === c.slug).slice(0, 8) })).filter((g) => g.total);

  return (
    <>
      <Cabecalho trilha={[{ nome: a.nome, path: `/ambientes/${a.slug}` }]} titulo={a.titulo} resumo={a.intro} eyebrow="Ambiente" />
      <div className="container-x">
        <ul className="flex flex-wrap gap-2 pt-6 text-sm">
          {grupos.map(({ c, total }) => (
            <li key={c.slug}><a href={`#${c.slug}`} className="inline-block rounded-full border border-line bg-white px-4 py-2 font-semibold hover:border-ink">{c.nome} ({total})</a></li>
          ))}
        </ul>
        {grupos.map(({ c, itens }) => (
          <section key={c.slug} id={c.slug} className="scroll-mt-24 pt-12">
            <div className="mb-6 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">{c.nome}</h2>
                <p className="mt-1 text-sm text-muted">{c.intro}</p>
              </div>
              <Link href={`/moveis/${c.slug}`} className="shrink-0 text-sm font-bold text-brand hover:underline">Ver todos: {c.nome.toLowerCase()}</Link>
            </div>
            <GradeProdutos produtos={itens} />
          </section>
        ))}
        <div className="mt-14 rounded-2xl border border-line bg-sand p-6"><Beneficios /></div>
        <div className="pt-14"><ChamadaWhatsApp /></div>
      </div>
      <JsonLd data={listaLd(a.titulo, grupos.flatMap((g) => g.itens))} />
    </>
  );
}
