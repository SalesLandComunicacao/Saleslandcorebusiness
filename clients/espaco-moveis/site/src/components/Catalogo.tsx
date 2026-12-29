"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AMBIENTES, catSlug, slugify, type ProdutoResumo } from "@/lib/products";
import ProductCard from "./ProductCard";

type Ordem = "relevancia" | "menor" | "maior";

type Props = {
  produtos: ProdutoResumo[];
  titulo: string;
  /** Texto de apresentação, logo abaixo do título. */
  intro?: string;
  /** Quantos móveis ativos há em cada categoria (para os atalhos). */
  contagens: Record<string, number>;
  ambiente?: string;
  categoria?: string;
  /** Quantos cartões por vez. 0 mostra todos (páginas de categoria: todos os links no HTML). */
  porPagina?: number;
};

const chip = (ativo: boolean) =>
  `shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors ${ativo ? "bg-preto text-white" : "bg-creme text-grafite hover:bg-cinza-claro"}`;

/** Lista de móveis com busca e ordenação. A primeira página e os atalhos de categoria já saem prontos no HTML. */
export default function Catalogo({ produtos, titulo, intro, contagens, ambiente, categoria, porPagina = 36 }: Props) {
  const PAGINA = porPagina || Number.MAX_SAFE_INTEGER;
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("relevancia");
  const [limite, setLimite] = useState(PAGINA);

  const lista = useMemo(() => {
    let ps = produtos;
    if (busca.trim()) {
      const q = slugify(busca);
      ps = ps.filter((p) => slugify(`${p.name} ${p.cat}`).includes(q));
    }
    if (ordem === "menor") ps = [...ps].sort((a, b) => a.avista - b.avista);
    if (ordem === "maior") ps = [...ps].sort((a, b) => b.avista - a.avista);
    return ps;
  }, [produtos, busca, ordem]);

  const ambienteAtivo = AMBIENTES.find((a) => a.slug === ambiente) ?? null;
  const categorias = (ambienteAtivo ? ambienteAtivo.categorias : AMBIENTES.flatMap((a) => a.categorias)).filter((c) => contagens[c] > 0 || c === categoria);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="flex flex-col gap-4 py-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Catálogo</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{titulo}</h1>
          {intro && <p className="mt-3 max-w-3xl text-grafite">{intro}</p>}
          <p className="mt-2 text-sm text-cinza">
            {lista.length} {lista.length === 1 ? "móvel" : "móveis"} · escolha o produto e receba o orçamento no WhatsApp em poucos minutos · pague só na entrega
          </p>
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1 md:w-72">
            <span className="sr-only">Buscar móvel</span>
            <input
              value={busca}
              onChange={(e) => { setBusca(e.target.value); setLimite(PAGINA); }}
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
              onChange={(e) => { setOrdem(e.target.value as Ordem); setLimite(PAGINA); }}
              className="h-12 rounded-full border border-cinza-claro bg-white px-4 text-sm font-semibold outline-none focus:border-laranja"
            >
              <option value="relevancia">Relevância</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
            </select>
          </label>
        </div>
      </div>

      <nav aria-label="Ambientes" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <Link href="/produtos" className={chip(!ambiente && !categoria)}>Tudo</Link>
        {AMBIENTES.map((a) => (
          <Link key={a.slug} href={`/ambientes/${a.slug}`} className={chip(ambiente === a.slug && !categoria)}>
            {a.nome}
          </Link>
        ))}
      </nav>

      <nav aria-label="Categorias" className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {categorias.map((c) => (
          <Link
            key={c}
            href={`/moveis/${catSlug(c)}`}
            aria-current={categoria === c ? "page" : undefined}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[0.82rem] font-semibold transition-colors ${categoria === c ? "border-laranja-escuro bg-laranja-escuro text-white" : "border-cinza-claro bg-white text-grafite hover:border-laranja hover:text-laranja-escuro"}`}
          >
            {c} <span className={categoria === c ? "text-white/85" : "text-cinza"}>{contagens[c] ?? 0}</span>
          </Link>
        ))}
      </nav>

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
          <button type="button" onClick={() => setLimite((l) => l + PAGINA)} className="rounded-full bg-preto px-7 py-3.5 text-sm font-bold text-white hover:bg-grafite">
            Ver mais móveis ({lista.length - limite} restantes)
          </button>
        </div>
      )}
    </div>
  );
}
