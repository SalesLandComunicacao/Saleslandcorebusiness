import Link from "next/link";
import { preco, type ProdutoResumo } from "@/lib/products";
import AddButton from "./AddButton";

export default function ProductCard({ p, prioridade = false }: { p: ProdutoResumo; prioridade?: boolean }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-cinza-claro bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)]">
      <Link href={`/produtos/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-creme">
        <img
          src={p.image}
          alt={p.name}
          width={400}
          height={300}
          loading={prioridade ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {p.cores > 1 && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wide text-grafite">
            {p.cores} cores
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[0.68rem] font-bold uppercase tracking-widest text-cinza">{p.cat}</p>
        <Link href={`/produtos/${p.slug}`} className="mt-1 line-clamp-2 text-[0.98rem] font-bold leading-snug text-preto hover:text-laranja-escuro">
          {p.name}
        </Link>
        <div className="mt-auto pt-3">
          <p className="text-xl font-extrabold text-preto">
            {preco(p.avista)} <span className="whitespace-nowrap text-xs font-semibold text-cinza">à vista</span>
          </p>
          <p className="text-xs text-cinza">
            ou {p.n}x de <strong className="text-grafite">{preco(p.parcel)}</strong> no cartão
          </p>
          <AddButton p={p} className="mt-3" />
        </div>
      </div>
    </article>
  );
}
