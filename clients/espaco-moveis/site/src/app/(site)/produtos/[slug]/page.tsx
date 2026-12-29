import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ambienteDaCategoria, catSlug, imagem, preco, resumo } from "@/lib/products";
import { listarProdutos, produtoPorSlug, relacionados as buscarRelacionados } from "@/lib/dados";
import { og } from "@/lib/seo/meta";
import JsonLd from "@/components/JsonLd";
import { ldProduto, ldTrilha } from "@/lib/seo/jsonld";
import ProductCard from "@/components/ProductCard";
import ProdutoAcoes from "@/components/ProdutoAcoes";
import Galeria from "@/components/Galeria";
import GarantiaUmMinuto from "@/components/GarantiaUmMinuto";

type Params = { slug: string };

/**
 * Todas as páginas saem prontas do build. Salvar no painel regera só a página do móvel alterado e as listagens;
 * as outras seguem servidas do cache e são regeradas no máximo de hora em hora (revalidate do layout).
 */
export async function generateStaticParams(): Promise<Params[]> {
  const produtos = await listarProdutos();
  // Catálogo vazio em produção é banco sem carga ou variável apontando para o banco errado: melhor falhar o deploy.
  if (!produtos.length && process.env.VERCEL_ENV === "production") {
    throw new Error("O banco não tem nenhum móvel ativo. Rode `npm run db:carga` (ou confira DATABASE_URL) antes do deploy de produção.");
  }
  return produtos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await produtoPorSlug(slug);
  if (!p) return {};
  const desc = `${p.name} por ${preco(p.avista)} à vista ou ${p.n}x de ${preco(p.parcel)}. Entrega em Fortaleza e pagamento só na entrega. Peça pelo WhatsApp.`;
  return {
    title: p.name,
    description: desc,
    alternates: { canonical: `/produtos/${p.slug}` },
    ...og(p.name, desc, `/produtos/${p.slug}`, p.images.length ? imagem(p) : undefined),
  };
}

const DIM_LABEL: Record<string, string> = { largura: "Largura", altura: "Altura", profundidade: "Profundidade", comprimento: "Comprimento" };

export default async function ProdutoPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  // Lê só este móvel e os 4 relacionados, não o catálogo inteiro.
  const p = await produtoPorSlug(slug);
  if (!p) notFound();

  const relacionados = await buscarRelacionados(p.cat, p.slug);
  const dims = Object.entries(p.dims).filter(([, v]) => v);
  const ambiente = ambienteDaCategoria(p.cat);
  const trilha = [
    { nome: "Início", caminho: "/" },
    { nome: "Catálogo", caminho: "/produtos" },
    ...(ambiente ? [{ nome: ambiente.nome, caminho: `/ambientes/${ambiente.slug}` }] : []),
    { nome: p.cat, caminho: `/moveis/${catSlug(p.cat)}` },
    { nome: p.name, caminho: `/produtos/${p.slug}` },
  ];

  return (
    <main>
      <JsonLd data={[ldProduto(p), ldTrilha(trilha)]} />
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <nav className="text-xs text-cinza" aria-label="Você está em">
          {trilha.slice(0, -1).map((t) => (
            <span key={t.caminho}>
              <Link href={t.caminho} className="hover:text-laranja-escuro">{t.nome}</Link> <span aria-hidden="true">›</span>{" "}
            </span>
          ))}
          <span aria-current="page">{p.name}</span>
        </nav>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <Galeria p={p} />

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-laranja">{p.cat}</p>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">{p.name}</h1>

            <div className="mt-6 rounded-2xl bg-creme p-5">
              <p className="text-sm text-cinza">À vista no dinheiro, débito ou Pix</p>
              <p className="text-4xl font-extrabold text-preto">{preco(p.avista)}</p>
              <p className="mt-2 text-sm text-grafite">
                ou <strong>{p.n}x de {preco(p.parcel)}</strong> no cartão de crédito <span className="text-cinza">(total {preco(p.total)})</span>
              </p>
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-verde-escuro">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
                Você paga somente na entrega
              </p>
            </div>

            <ProdutoAcoes p={p} />

            {dims.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {dims.map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-cinza-claro p-3">
                    <dt className="text-[0.65rem] font-bold uppercase tracking-widest text-cinza">{DIM_LABEL[k] ?? k}</dt>
                    <dd className="mt-1 text-base font-extrabold">{v}</dd>
                  </div>
                ))}
              </dl>
            )}

            {p.info.length > 0 && (
              <div className="mt-8">
                <h2 className="text-base font-extrabold uppercase tracking-wide">Informações</h2>
                <ul className="mt-3 space-y-2 text-[0.95rem] text-grafite">
                  {p.info.map((i, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-laranja" aria-hidden="true" />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mt-6 text-xs leading-relaxed text-cinza">
              Cores e disponibilidade são confirmadas no atendimento. Preço do catálogo vigente, sujeito a alteração sem aviso prévio.
            </p>
          </div>
        </div>

        {relacionados.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-extrabold">Mais em {p.cat}</h2>
              <Link href={`/moveis/${catSlug(p.cat)}`} className="text-sm font-bold text-laranja-escuro hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {relacionados.map((r) => (
                <ProductCard key={r.id} p={resumo(r)} />
              ))}
            </div>
          </section>
        )}
      </div>
      <GarantiaUmMinuto />
    </main>
  );
}
