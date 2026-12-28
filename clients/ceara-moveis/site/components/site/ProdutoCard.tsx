import Link from 'next/link';
import Image from 'next/image';
import type { Produto } from '@/lib/types';
import { brl, parcela12, precoVigente, temAVista } from '@/lib/preco';

export function ProdutoCard({ p, prioridade = false }: { p: Produto; prioridade?: boolean }) {
  const foto = p.fotos[0];
  return (
    <Link href={`/movel/${p.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-square bg-sand">
        {foto ? (
          <Image src={foto.url} alt={foto.alt || p.nome} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px" className="object-cover transition duration-300 group-hover:scale-[1.03]" priority={prioridade} unoptimized />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-sm text-muted">Sem foto</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15px] font-semibold leading-snug">{p.nome}</h3>
        <div className="mt-auto pt-3">
          <p className="text-lg font-extrabold tracking-tight">
            {brl(precoVigente(p))}
            {temAVista(p) && <span className="text-xs font-semibold text-muted"> à vista</span>}
          </p>
          <p className="text-xs text-muted">ou 12x de {brl(parcela12(p))} sem juros</p>
        </div>
      </div>
    </Link>
  );
}

/** `acimaDaDobra`: só na grade que abre a página, para o navegador priorizar as primeiras fotos. */
export function GradeProdutos({ produtos, acimaDaDobra = false }: { produtos: Produto[]; acimaDaDobra?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {produtos.map((p, i) => (<ProdutoCard key={p.id} p={p} prioridade={acimaDaDobra && i < 4} />))}
    </div>
  );
}
