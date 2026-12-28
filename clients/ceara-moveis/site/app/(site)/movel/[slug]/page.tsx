import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE } from '@/content/site';
import { ambientePorSlug, categoriaPorSlug } from '@/content/categorias';
import { listarProdutos, produtoPorSlug } from '@/lib/dados';
import { brl, cm, parcela12, precoVigente, temAVista, textoMedidas, textoPreco } from '@/lib/preco';
import { linkPedido } from '@/lib/whatsapp';
import { meta } from '@/lib/seo/meta';
import { breadcrumbLd, produtoLd } from '@/lib/seo/jsonld';
import { Galeria } from '@/components/site/Galeria';
import { GradeProdutos } from '@/components/site/ProdutoCard';
import { Breadcrumbs } from '@/components/site/Blocos';
import { JsonLd } from '@/components/site/JsonLd';
import { IconCard, IconHand, IconTools, IconTruck, IconWhats } from '@/components/site/Icons';

export const revalidate = 3600;
export async function generateStaticParams() {
  return (await listarProdutos()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const p = await produtoPorSlug((await params).slug);
  if (!p) return {};
  const c = categoriaPorSlug(p.categoria);
  const medidas = textoMedidas({ ...p, profundidade_cm: null });
  const titulo = `${p.nome} em Fortaleza`;
  return meta({
    // Nome longo: fica sem "em Fortaleza" para o título não ser cortado no Google.
    titulo: titulo.length > 45 ? p.nome : titulo,
    descricao: `${c ? c.singular : 'Móvel'}${medidas ? ` com ${medidas}` : ''}. ${textoPreco(p)}. Entrega e montagem em 24h em Fortaleza.`,
    path: `/movel/${p.slug}`,
    imagem: p.fotos[0]?.url,
  });
}

export default async function PaginaProduto({ params }: Props) {
  const p = await produtoPorSlug((await params).slug);
  if (!p) notFound();
  const c = categoriaPorSlug(p.categoria);
  const amb = c ? ambientePorSlug(c.ambiente) : undefined;
  const relacionados = (await listarProdutos(p.categoria)).filter((x) => x.id !== p.id).slice(0, 4);
  const trilha = [
    { nome: 'Início', path: '/' },
    ...(amb ? [{ nome: amb.nome, path: `/ambientes/${amb.slug}` }] : []),
    ...(c ? [{ nome: c.nome, path: `/moveis/${c.slug}` }] : []),
    { nome: p.nome, path: `/movel/${p.slug}` },
  ];
  const ficha = [
    p.altura_cm != null && ['Altura', cm(p.altura_cm)],
    p.largura_cm != null && ['Largura', cm(p.largura_cm)],
    p.profundidade_cm != null && ['Profundidade', cm(p.profundidade_cm)],
    p.material && ['Material', p.material],
    p.observacao && ['Observação', p.observacao],
  ].filter(Boolean) as [string, string][];

  return (
    <>
      <div className="container-x pt-6"><Breadcrumbs trilha={trilha} /></div>
      <article className="container-x grid gap-8 pt-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <Galeria fotos={p.fotos} nome={p.nome} />
        <div>
          {c && <p className="eyebrow">{c.singular}</p>}
          <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{p.nome}</h1>

          <div className="mt-5 rounded-2xl border border-line bg-white p-5">
            <p className="text-4xl font-extrabold tracking-tight">
              {brl(precoVigente(p))}
              {temAVista(p) && <span className="text-base font-semibold text-muted"> à vista</span>}
            </p>
            <p className="mt-1 text-muted">
              ou 12x de <strong className="text-ink">{brl(parcela12(p))}</strong> sem juros no cartão{temAVista(p) && ` (${brl(p.preco)})`}
            </p>
            <a href={linkPedido(p)} target="_blank" rel="noopener" data-track="produto-whatsapp" className="btn btn-zap mt-5 w-full text-base">
              <IconWhats className="h-5 w-5" /> Pedir pelo WhatsApp
            </a>
            <p className="mt-3 text-center text-xs text-muted">Você só paga quando o móvel chega na sua casa.</p>
          </div>

          <ul className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <li className="flex items-center gap-2"><IconTruck className="h-5 w-5 text-brand" /> Entrega grátis em Fortaleza</li>
            <li className="flex items-center gap-2"><IconTools className="h-5 w-5 text-brand" /> Montagem em até 24h</li>
            <li className="flex items-center gap-2"><IconHand className="h-5 w-5 text-brand" /> Pagamento na entrega</li>
            <li className="flex items-center gap-2"><IconCard className="h-5 w-5 text-brand" /> Até 12x sem juros</li>
          </ul>

          {p.descricao && (
            <section className="mt-8">
              <h2 className="text-xl font-extrabold tracking-tight">Sobre este móvel</h2>
              <div className="prose-cm mt-3">
                {p.descricao.split(/\n{2,}/).map((par, i) => (<p key={i} className="whitespace-pre-line">{par}</p>))}
              </div>
            </section>
          )}

          {ficha.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl font-extrabold tracking-tight">Medidas e material</h2>
              <dl className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
                {ficha.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-4 py-3 text-[15px]">
                    <dt className="font-semibold">{k}</dt>
                    <dd className="whitespace-pre-line text-[#3d2f2a]">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-muted">Confira as medidas do seu espaço antes de pedir. Cores e disponibilidade são confirmadas no WhatsApp {SITE.whatsappExibicao}.</p>
            </section>
          )}
        </div>
      </article>

      {relacionados.length > 0 && c && (
        <section className="container-x pt-16">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-extrabold tracking-tight">Outros modelos de {c.nome.toLowerCase()}</h2>
            <Link href={`/moveis/${c.slug}`} className="text-sm font-bold text-brand hover:underline">Ver todos: {c.nome.toLowerCase()}</Link>
          </div>
          <GradeProdutos produtos={relacionados} />
        </section>
      )}
      <JsonLd data={[produtoLd(p), breadcrumbLd(trilha)]} />
    </>
  );
}
