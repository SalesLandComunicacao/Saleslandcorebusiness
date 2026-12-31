import Link from 'next/link';
import Image from 'next/image';
import { SITE, enderecoLinha } from '@/content/site';
import { AMBIENTES, CATEGORIAS } from '@/content/categorias';
import { ARTIGOS } from '@/content/blog';
import { FAQ } from '@/content/faq';
import { listarProdutos } from '@/lib/dados';
import { brl, parcela12, precoVigente } from '@/lib/preco';
import { meta } from '@/lib/seo/meta';
import { listaLd } from '@/lib/seo/jsonld';
import { HeroProduto, type CorHero } from '@/components/site/HeroProduto';
import { GradeProdutos } from '@/components/site/ProdutoCard';
import { Avaliacoes, Beneficios, ChamadaWhatsApp, Diferenciais, ListaFaq } from '@/components/site/Blocos';
import { JsonLd } from '@/components/site/JsonLd';
import { IconArrow, IconPin } from '@/components/site/Icons';

export const revalidate = 3600;

export const metadata = meta({
  titulo: 'Ceará Móveis | Loja de móveis em Fortaleza, entrega em 24h',
  descricao: SITE.descricao,
  path: '/',
  absoluto: true,
});

// Nomes das cores descritos a partir das fotos do catálogo; a loja ainda não informou os nomes oficiais.
const CORES_HERO: CorHero[] = [
  { id: 'grafite', nome: 'Grafite', img: '/img/hero/sofa-grafite.webp', fundo: '#e7e4e1', amostra: '#4b4b50' },
  { id: 'bege', nome: 'Bege', img: '/img/hero/sofa-bege.webp', fundo: '#f4ead8', amostra: '#cdb894' },
  { id: 'marrom', nome: 'Marrom', img: '/img/hero/sofa-marrom.webp', fundo: '#efe0d2', amostra: '#6d4a39' },
];
const SLUG_HERO = 'estofado-jessica-cemara';

export default async function Home() {
  const produtos = await listarProdutos();
  const doHero = produtos.find((p) => p.slug === SLUG_HERO) ?? null;
  const destaques = produtos.filter((p) => p.destaque).slice(0, 8);
  const vitrine = destaques.length >= 4 ? destaques : produtos.slice(0, 8);
  const categorias = CATEGORIAS.map((c) => {
    const itens = produtos.filter((p) => p.categoria === c.slug);
    return { ...c, total: itens.length, foto: itens.find((p) => p.fotos[0])?.fotos[0] };
  }).filter((c) => c.total > 0);

  return (
    <>
      <HeroProduto
        cores={CORES_HERO}
        produto={doHero ? { nome: doHero.nome, slug: doHero.slug, preco: brl(precoVigente(doHero)), parcela: brl(parcela12(doHero)) } : null}
      />

      <div className="border-y border-line bg-sand">
        <div className="container-x py-6"><Beneficios /></div>
      </div>

      <section id="categorias" className="container-x scroll-mt-24 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Catálogo</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Compre por categoria</h2>
          </div>
          <ul className="flex flex-wrap gap-2 text-sm">
            {AMBIENTES.map((a) => (
              <li key={a.slug}><Link href={`/ambientes/${a.slug}`} className="rounded-full border border-line bg-white px-4 py-2 font-semibold hover:border-ink">{a.nome}</Link></li>
            ))}
          </ul>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {categorias.map((c) => (
            <li key={c.slug}>
              <Link href={`/moveis/${c.slug}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg">
                <div className="relative aspect-[4/3] bg-sand">
                  {c.foto && <Image src={c.foto.url} alt="" fill sizes="(max-width: 768px) 50vw, 280px" className="object-cover transition duration-300 group-hover:scale-[1.04]" unoptimized />}
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <div>
                    <h3 className="text-[15px] font-bold leading-tight">{c.nome}</h3>
                    <p className="text-xs text-muted">{c.total} {c.total === 1 ? 'modelo' : 'modelos'}</p>
                  </div>
                  <IconArrow className="h-4 w-4 shrink-0 text-brand" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="container-x pt-16"><Diferenciais /></div>

      <section className="container-x pt-16">
        <div className="grid overflow-hidden rounded-3xl bg-ink text-white md:grid-cols-2">
          <div className="p-8 sm:p-12">
            <p className="text-xs font-bold uppercase tracking-widest text-sun">Sem risco para você</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Receba primeiro. Pague só na entrega.</h2>
            <p className="mt-4 max-w-md text-white/80">
              Você escolhe o móvel, recebe com entrega e montagem grátis em até 24 horas em Fortaleza e paga somente quando o móvel está na sua casa, montado e conferido.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/formas-de-pagamento" className="btn bg-sun !text-ink hover:brightness-95">Como funciona o pagamento</Link>
              <Link href="/entrega-e-montagem" className="btn border border-white/30 text-white hover:border-white">Entrega e montagem</Link>
            </div>
          </div>
          <div className="relative min-h-64">
            <Image src="/img/fachada.webp" alt="Fachada da loja Ceará Móveis, no Jangurussu, em Fortaleza" fill sizes="(max-width: 768px) 100vw, 600px" className="object-cover object-[50%_40%]" unoptimized />
          </div>
        </div>
      </section>

      <section className="container-x pt-16">
        <p className="eyebrow">Destaques</p>
        <h2 className="mb-7 mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Móveis em destaque</h2>
        <GradeProdutos produtos={vitrine} />
      </section>

      <div className="container-x pt-16"><Avaliacoes /></div>

      <section className="container-x pt-16">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow">A loja</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{SITE.numeros.anos} anos mobiliando casas em Fortaleza</h2>
            <p className="mt-4 leading-relaxed text-[#3d2f2a]">
              {SITE.historia} A Ceará Móveis fica no Jangurussu e já atendeu mais de {SITE.numeros.clientes} clientes. Venha ver os móveis de perto ou peça pelo WhatsApp e receba em casa.
            </p>
            <p className="mt-5 flex items-start gap-2 font-semibold"><IconPin className="mt-0.5 h-5 w-5 shrink-0 text-brand" /> {enderecoLinha()}</p>
            <ul className="mt-2 pl-7 text-sm text-muted">
              {SITE.horario.map((h) => (<li key={h.dias}>{h.dias}: {h.horas}</li>))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={SITE.maps} target="_blank" rel="noopener" data-track="home-maps" className="btn btn-ink">Como chegar</a>
              <Link href="/loja" className="btn btn-ghost">Conhecer a loja</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {['loja-1', 'loja-2', 'loja-3'].map((f, i) => (
              <div key={f} className={`relative overflow-hidden rounded-2xl bg-sand ${i === 0 ? 'col-span-2 aspect-[16/9]' : 'aspect-square'}`}>
                <Image src={`/img/${f}.webp`} alt="Móveis em exposição na loja Ceará Móveis" fill sizes="(max-width: 1024px) 100vw, 560px" className="object-cover" unoptimized />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x pt-16">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Blog</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Dicas para escolher o móvel certo</h2>
          </div>
          <Link href="/blog" className="hidden text-sm font-bold text-brand hover:underline sm:block">Ver todos os artigos</Link>
        </div>
        <ul className="mt-7 grid gap-5 md:grid-cols-3">
          {ARTIGOS.slice(0, 3).map((a) => (
            <li key={a.slug}>
              <Link href={`/blog/${a.slug}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg">
                <div className="relative aspect-[16/10] bg-sand">
                  <Image src={a.imagem} alt={a.imagemAlt} fill sizes="(max-width: 768px) 100vw, 380px" className="object-cover" unoptimized />
                </div>
                <div className="p-5">
                  <h3 className="font-bold leading-snug group-hover:text-brand">{a.titulo}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-muted">{a.resumo}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x pt-16">
        <p className="eyebrow">Dúvidas</p>
        <h2 className="mb-7 mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Perguntas frequentes</h2>
        <ListaFaq itens={FAQ.slice(0, 5)} />
        <p className="mt-4 text-sm"><Link href="/duvidas" className="font-bold text-brand hover:underline">Ver todas as dúvidas</Link></p>
      </section>

      <div className="container-x pt-16"><ChamadaWhatsApp /></div>

      {/* As dúvidas são marcadas como FAQPage só em /duvidas, para não repetir a marcação. */}
      <JsonLd data={listaLd('Móveis em destaque', vitrine)} />
    </>
  );
}
