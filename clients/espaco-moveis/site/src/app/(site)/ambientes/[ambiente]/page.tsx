import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import GarantiaUmMinuto from "@/components/GarantiaUmMinuto";
import JsonLd from "@/components/JsonLd";
import { NaoAchou } from "@/components/NaoAchou";
import { listarProdutos } from "@/lib/dados";
import { AMBIENTES, ambientePorSlug, catSlug, resumo } from "@/lib/products";
import { ldTrilha } from "@/lib/seo/jsonld";
import { descricaoAmbiente, tituloAmbiente } from "@/lib/seo/textos";
import { og } from "@/lib/seo/meta";

type Params = { ambiente: string };
const POR_CATEGORIA = 8;

export function generateStaticParams(): Params[] {
  return AMBIENTES.map((a) => ({ ambiente: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const a = ambientePorSlug((await params).ambiente);
  if (!a) return {};
  const ps = (await listarProdutos()).filter((p) => a.categorias.includes(p.cat));
  const description = descricaoAmbiente(a, ps);
  const caminho = `/ambientes/${a.slug}`;
  return {
    title: `${tituloAmbiente(a)} em Fortaleza`,
    description,
    alternates: { canonical: caminho },
    // Ambiente sem móvel no ar continua no menu, mas não é indexado.
    ...(ps.length ? {} : { robots: { index: false, follow: true } }),
    ...og(`${tituloAmbiente(a)} em Fortaleza`, description, caminho),
  };
}

export default async function AmbientePage({ params }: { params: Promise<Params> }) {
  const a = ambientePorSlug((await params).ambiente);
  if (!a) notFound();
  const todos = await listarProdutos();
  const doAmbiente = todos.filter((p) => a.categorias.includes(p.cat));
  const grupos = a.categorias.map((cat) => ({ cat, ps: doAmbiente.filter((p) => p.cat === cat) })).filter((g) => g.ps.length);
  const caminho = `/ambientes/${a.slug}`;

  return (
    <main>
      <JsonLd data={ldTrilha([{ nome: "Início", caminho: "/" }, { nome: "Catálogo", caminho: "/produtos" }, { nome: a.nome, caminho }])} />
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <nav className="text-xs text-cinza" aria-label="Você está em">
          <Link href="/" className="hover:text-laranja-escuro">Início</Link> <span aria-hidden="true">›</span>{" "}
          <Link href="/produtos" className="hover:text-laranja-escuro">Catálogo</Link> <span aria-hidden="true">›</span>{" "}
          <span aria-current="page">{a.nome}</span>
        </nav>
        <p className="mt-6 text-xs font-bold uppercase tracking-widest text-laranja-escuro">Ambiente</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{tituloAmbiente(a)} em Fortaleza</h1>
        <p className="mt-3 max-w-3xl text-grafite">{descricaoAmbiente(a, doAmbiente)}</p>

        <nav aria-label={`Categorias de ${a.nome}`} className="mt-6 flex flex-wrap gap-2">
          {grupos.map((g) => (
            <Link key={g.cat} href={`/moveis/${catSlug(g.cat)}`} className="rounded-full border border-cinza-claro bg-white px-3.5 py-1.5 text-[0.82rem] font-semibold text-grafite hover:border-laranja hover:text-laranja-escuro">
              {g.cat} <span className="text-cinza">{g.ps.length}</span>
            </Link>
          ))}
        </nav>

        {grupos.length === 0 && <p className="mt-10 rounded-2xl bg-creme p-10 text-center font-bold">Estamos atualizando este ambiente. Chama no WhatsApp que a gente mostra o que tem.</p>}

        {grupos.map((g, n) => (
          <section key={g.cat} className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl font-extrabold">{g.cat}</h2>
              <Link href={`/moveis/${catSlug(g.cat)}`} className="shrink-0 text-sm font-bold text-laranja-escuro hover:underline">
                Ver {g.ps.length === 1 ? "o modelo" : `os ${g.ps.length} modelos`} →
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {g.ps.slice(0, POR_CATEGORIA).map((p, i) => (
                <ProductCard key={p.id} p={resumo(p)} prioridade={n === 0 && i < 4} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <NaoAchou />
      <GarantiaUmMinuto />
    </main>
  );
}
