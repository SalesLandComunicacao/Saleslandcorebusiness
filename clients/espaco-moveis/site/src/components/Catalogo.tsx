"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AMBIENTES, CATEGORIAS, PRODUCTS, catSlug, contagem, slugify } from "@/lib/products";
import ProductCard from "./ProductCard";

type Ordem = "relevancia" | "menor" | "maior";

export default function Catalogo() {
  const params = useSearchParams();
  const router = useRouter();
  const cat = params.get("cat") ?? "";
  const ambiente = params.get("ambiente") ?? "";
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("relevancia");
  const [limite, setLimite] = useState(36);

  const categoriaAtiva = CATEGORIAS.find((c) => catSlug(c) === cat) ?? null;
  const ambienteAtivo = AMBIENTES.find((a) => a.slug === ambiente) ?? null;

  const lista = useMemo(() => {
    let ps = PRODUCTS;
    if (categoriaAtiva) ps = ps.filter((p) => p.cat === categoriaAtiva);
    else if (ambienteAtivo) ps = ps.filter((p) => ambienteAtivo.categorias.includes(p.cat));
    if (busca.trim()) {
      const q = slugify(busca);
      ps = ps.filter((p) => slugify(`${p.name} ${p.cat} ${p.variants.join(" ")}`).includes(q));
    }
    if (ordem === "menor") ps = [...ps].sort((a, b) => a.avista - b.avista);
    if (ordem === "maior") ps = [...ps].sort((a, b) => b.avista - a.avista);
    return ps;
  }, [categoriaAtiva, ambienteAtivo, busca, ordem]);

  const categoriasVisiveis = ambienteAtivo ? ambienteAtivo.categorias.filter((c) => CATEGORIAS.includes(c)) : CATEGORIAS;

  function irPara(q: Record<string, string>) {
    const sp = new URLSearchParams();
    Object.entries(q).forEach(([k, v]) => v && sp.set(k, v));
    router.push(`/produtos${sp.toString() ? `?${sp}` : ""}`, { scroll: false });
    setLimite(36);
  }

  const titulo = categoriaAtiva ?? ambienteAtivo?.nome ?? "Todos os móveis";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="flex flex-col gap-4 py-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Catálogo</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{titulo}</h1>
          <p className="mt-2 text-sm text-cinza">
            {lista.length} {lista.length === 1 ? "móvel" : "móveis"} · escolha o produto e receba o orçamento no WhatsApp em menos de 2 minutos · pague só na entrega
          </p>
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1 md:w-72">
            <span className="sr-only">Buscar móvel</span>
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar: guarda-roupa, cozinha, rack…"
              className="h-12 w-full rounded-full border border-cinza-claro bg-white pl-11 pr-4 text-[0.95rem] outline-none focus:border-laranja focus:ring-2 focus:ring-laranja/30"
            />
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-cinza" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </label>
          <label>
            <span className="sr-only">Ordenar</span>
            <select
              value={ordem}
              onChange={(e) => setOrdem(e.target.value as Ordem)}
              className="h-12 rounded-full border border-cinza-claro bg-white px-4 text-sm font-semibold outline-none focus:border-laranja"
            >
              <option value="relevancia">Relevância</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
            </select>
          </label>
        </div>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => irPara({})}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors ${!ambienteAtivo && !categoriaAtiva ? "bg-preto text-white" : "bg-creme text-grafite hover:bg-cinza-claro"}`}
        >
          Tudo
        </button>
        {AMBIENTES.map((a) => (
          <button
            key={a.slug}
            type="button"
            onClick={() => irPara({ ambiente: a.slug })}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors ${ambienteAtivo?.slug === a.slug && !categoriaAtiva ? "bg-preto text-white" : "bg-creme text-grafite hover:bg-cinza-claro"}`}
          >
            {a.nome}
          </button>
        ))}
      </div>

      <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {categoriasVisiveis.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => irPara(categoriaAtiva === c ? { ambiente } : { cat: catSlug(c) })}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[0.82rem] font-semibold transition-colors ${categoriaAtiva === c ? "border-laranja bg-laranja text-white" : "border-cinza-claro bg-white text-grafite hover:border-laranja hover:text-laranja-escuro"}`}
          >
            {c} <span className={categoriaAtiva === c ? "text-white/80" : "text-cinza"}>{contagem(c)}</span>
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <div className="rounded-2xl bg-creme p-10 text-center">
          <p className="text-lg font-bold">Não achamos esse móvel no catálogo</p>
          <p className="mt-2 text-sm text-cinza">Chama no WhatsApp que a gente procura para você.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {lista.slice(0, limite).map((p, i) => (
            <ProductCard key={p.id} p={p} prioridade={i < 4} />
          ))}
        </div>
      )}

      {lista.length > limite && (
        <div className="mt-10 text-center">
          <button type="button" onClick={() => setLimite((l) => l + 36)} className="rounded-full bg-preto px-7 py-3.5 text-sm font-bold text-white hover:bg-grafite">
            Ver mais móveis ({lista.length - limite} restantes)
          </button>
        </div>
      )}
    </div>
  );
}
