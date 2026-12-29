import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Catalogo from "@/components/Catalogo";
import GarantiaUmMinuto from "@/components/GarantiaUmMinuto";
import JsonLd from "@/components/JsonLd";
import { NaoAchou } from "@/components/NaoAchou";
import { listarProdutos } from "@/lib/dados";
import { contar } from "@/lib/catalogo";
import { CATEGORIAS, ambienteDaCategoria, catFromSlug, catSlug, resumo } from "@/lib/products";
import { ldLista, ldTrilha } from "@/lib/seo/jsonld";
import { descricaoCategoria } from "@/lib/seo/textos";
import { og } from "@/lib/seo/meta";

type Params = { categoria: string };

export function generateStaticParams(): Params[] {
  return CATEGORIAS.map((c) => ({ categoria: catSlug(c) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const cat = catFromSlug((await params).categoria);
  if (!cat) return {};
  const ps = (await listarProdutos()).filter((p) => p.cat === cat);
  const description = descricaoCategoria(cat, ps);
  const caminho = `/moveis/${catSlug(cat)}`;
  return {
    title: `${cat} em Fortaleza`,
    description,
    alternates: { canonical: caminho },
    ...og(`${cat} em Fortaleza`, description, caminho),
  };
}

export default async function CategoriaPage({ params }: { params: Promise<Params> }) {
  const cat = catFromSlug((await params).categoria);
  if (!cat) notFound();
  const todos = await listarProdutos();
  const ps = todos.filter((p) => p.cat === cat);
  // Categoria sem nenhum móvel no ar não vira página vazia indexável.
  if (!ps.length) notFound();
  const ambiente = ambienteDaCategoria(cat);
  const caminho = `/moveis/${catSlug(cat)}`;
  const trilha = [
    { nome: "Início", caminho: "/" },
    { nome: "Catálogo", caminho: "/produtos" },
    ...(ambiente ? [{ nome: ambiente.nome, caminho: `/ambientes/${ambiente.slug}` }] : []),
    { nome: cat, caminho },
  ];

  return (
    <main>
      <JsonLd data={[ldTrilha(trilha), ldLista(`${cat} em Fortaleza`, ps)]} />
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <nav className="text-xs text-cinza" aria-label="Você está em">
          {trilha.slice(0, -1).map((t) => (
            <span key={t.caminho}>
              <Link href={t.caminho} className="hover:text-laranja-escuro">{t.nome}</Link> <span aria-hidden="true">›</span>{" "}
            </span>
          ))}
          <span aria-current="page">{cat}</span>
        </nav>
      </div>
      <Catalogo produtos={ps.map(resumo)} titulo={`${cat} em Fortaleza`} intro={descricaoCategoria(cat, ps)} contagens={contar(todos)} ambiente={ambiente?.slug} categoria={cat} porPagina={0} />
      <NaoAchou />
      <GarantiaUmMinuto />
    </main>
  );
}
