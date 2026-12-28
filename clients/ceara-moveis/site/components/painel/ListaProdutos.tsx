'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { CATEGORIAS, categoriaPorSlug } from '@/content/categorias';
import { brl, precoVigente } from '@/lib/preco';
import { alternarAtivo } from '@/app/painel/actions';

type Item = { id: string; slug: string; nome: string; categoria: string; preco: number; preco_oferta: number | null; ativo: boolean; destaque: boolean; foto: string | null };
const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function ListaProdutos({ produtos }: { produtos: Item[] }) {
  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState('');
  const [pendente, iniciar] = useTransition();
  const visiveis = useMemo(() => {
    const q = semAcento(busca.trim());
    return produtos.filter((p) => (!cat || p.categoria === cat) && (!q || semAcento(p.nome).includes(q)));
  }, [produtos, busca, cat]);

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_260px]">
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar pelo nome" aria-label="Buscar móvel pelo nome" className="campo" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filtrar por categoria" className="campo">
          <option value="">Todas as categorias</option>
          {CATEGORIAS.map((c) => (<option key={c.slug} value={c.slug}>{c.nome}</option>))}
        </select>
      </div>

      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {visiveis.map((p) => (
          <li key={p.id} className={`flex items-center gap-3 p-3 sm:gap-4 ${p.ativo ? '' : 'bg-sand/60'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.foto ? <img src={p.foto} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-dashed border-line text-[10px] text-muted">sem foto</span>}
            <div className="min-w-0 flex-1">
              <Link href={`/painel/produtos/${p.id}`} className="block truncate font-bold hover:text-brand">{p.nome}</Link>
              <p className="truncate text-xs text-muted">
                {categoriaPorSlug(p.categoria)?.nome ?? p.categoria} · {brl(precoVigente(p))}
                {p.destaque && ' · destaque'}
                {!p.ativo && ' · fora do site'}
              </p>
            </div>
            <button
              type="button"
              disabled={pendente}
              onClick={() => iniciar(() => alternarAtivo(p.id, !p.ativo))}
              aria-label={p.ativo ? `Tirar ${p.nome} do site` : `Mostrar ${p.nome} no site`}
              className="hidden rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-ink disabled:opacity-50 sm:block"
            >
              {p.ativo ? 'Pausar' : 'Publicar'}
            </button>
            <Link href={`/painel/produtos/${p.id}`} className="rounded-lg bg-ink px-3 py-2 text-xs font-bold text-white">Editar</Link>
          </li>
        ))}
        {visiveis.length === 0 && <li className="p-6 text-center text-sm text-muted">Nenhum móvel encontrado.</li>}
      </ul>
    </>
  );
}
