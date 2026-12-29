"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { CATEGORIAS, preco, slugify } from "@/lib/products";
import { alternarAtivo } from "@/app/painel/actions";

type Item = { id: string; name: string; cat: string; avista: number; ativo: boolean; destaque: boolean; foto: string | null };
const PAGINA = 60;

export function ListaProdutos({ produtos }: { produtos: Item[] }) {
  const [busca, setBusca] = useState("");
  const [cat, setCat] = useState("");
  const [limite, setLimite] = useState(PAGINA);
  const [pendente, iniciar] = useTransition();
  const visiveis = useMemo(() => {
    const q = slugify(busca);
    return produtos.filter((p) => (!cat || p.cat === cat) && (!q || slugify(p.name).includes(q)));
  }, [produtos, busca, cat]);

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_260px]">
        <input type="search" value={busca} onChange={(e) => { setBusca(e.target.value); setLimite(PAGINA); }} placeholder="Buscar pelo nome" aria-label="Buscar móvel pelo nome" className="painel-campo" />
        <select value={cat} onChange={(e) => { setCat(e.target.value); setLimite(PAGINA); }} aria-label="Filtrar por categoria" className="painel-campo">
          <option value="">Todas as categorias</option>
          {CATEGORIAS.map((c) => (<option key={c} value={c}>{c}</option>))}
        </select>
      </div>

      <ul className="mt-4 divide-y divide-cinza-claro overflow-hidden rounded-2xl border border-cinza-claro bg-white">
        {visiveis.slice(0, limite).map((p) => (
          <li key={p.id} className={`flex items-center gap-3 p-3 sm:gap-4 ${p.ativo ? "" : "bg-creme"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.foto ? <img src={p.foto} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 shrink-0 rounded-lg border border-cinza-claro object-cover" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-dashed border-cinza-claro text-[10px] text-cinza">sem foto</span>}
            <div className="min-w-0 flex-1">
              <Link href={`/painel/produtos/${p.id}`} className="block truncate font-bold hover:text-laranja-escuro">{p.name}</Link>
              <p className="truncate text-xs text-cinza">
                {p.cat} · {preco(p.avista)}
                {p.destaque && " · mais pedidos"}
                {!p.ativo && " · fora do site"}
              </p>
            </div>
            <button
              type="button"
              disabled={pendente}
              onClick={() => iniciar(() => alternarAtivo(p.id, !p.ativo))}
              aria-label={p.ativo ? `Tirar ${p.name} do site` : `Mostrar ${p.name} no site`}
              className="hidden rounded-lg border border-cinza-claro px-3 py-2 text-xs font-semibold hover:border-preto disabled:opacity-50 sm:block"
            >
              {p.ativo ? "Pausar" : "Publicar"}
            </button>
            <Link href={`/painel/produtos/${p.id}`} aria-label={`Editar ${p.name}`} className="rounded-lg bg-preto px-3 py-2 text-xs font-bold text-white">Editar</Link>
          </li>
        ))}
        {visiveis.length === 0 && <li className="p-6 text-center text-sm text-cinza">Nenhum móvel encontrado.</li>}
      </ul>
      {visiveis.length > limite && (
        <div className="mt-4 text-center">
          <button type="button" onClick={() => setLimite((l) => l + PAGINA)} className="rounded-lg border border-cinza-claro bg-white px-4 py-2 text-sm font-semibold hover:border-preto">
            Mostrar mais ({visiveis.length - limite} restantes)
          </button>
        </div>
      )}
    </>
  );
}
