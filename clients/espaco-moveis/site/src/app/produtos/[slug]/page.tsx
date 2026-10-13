import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS, catSlug, imagem, preco, produto, produtosPorCategoria, SITE_URL } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import ProdutoAcoes from "@/components/ProdutoAcoes";
import Galeria from "@/components/Galeria";
import GarantiaUmMinuto from "@/components/GarantiaUmMinuto";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = produto(slug);
  if (!p) return {};
  const desc = `${p.name} por ${preco(p.avista)} à vista ou ${p.n}x de ${preco(p.parcel)}. Entrega em Fortaleza e pagamento só na entrega. Peça pelo WhatsApp.`;
  return {
    title: p.name,
    description: desc,
    alternates: { canonical: `${SITE_URL}/produtos/${p.slug}` },
    openGraph: { title: `${p.name} | Espaço Móveis`, description: desc, images: [{ url: imagem(p) }] },
  };
}

const DIM_LABEL: Record<string, string> = { largura: "Largura", altura: "Altura", profundidade: "Profundidade", comprimento: "Comprimento" };

export default async function ProdutoPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const p = produto(slug);
  if (!p) notFound();

  const relacionados = produtosPorCategoria(p.cat).filter((x) => x.slug !== p.slug).slice(0, 4);
  const dims = Object.entries(p.dims).filter(([, v]) => v);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images.map((i) => `${SITE_URL}/produtos/${i}`),
    description: p.info.join(". "),
    category: p.cat,
    offers: {
      "@type": "Offer",
      priceCurrency: "BRL",
      price: p.avista.toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/produtos/${p.slug}`,
      seller: { "@type": "Organization", name: "Espaço Móveis" },
    },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <nav className="text-xs text-cinza" aria-label="Você está em">
          <Link href="/" className="hover:text-laranja">Início</Link> <span aria-hidden="true">›</span>{" "}
          <Link href="/produtos" className="hover:text-laranja">Produtos</Link> <span aria-hidden="true">›</span>{" "}
          <Link href={`/produtos?cat=${catSlug(p.cat)}`} className="hover:text-laranja">{p.cat}</Link>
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
              <Link href={`/produtos?cat=${catSlug(p.cat)}`} className="text-sm font-bold text-laranja-escuro hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {relacionados.map((r) => (
                <ProductCard key={r.id} p={r} />
              ))}
            </div>
          </section>
        )}
      </div>
      <GarantiaUmMinuto />
    </main>
  );
}
