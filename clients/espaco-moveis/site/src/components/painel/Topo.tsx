import Link from "next/link";
import { sair } from "@/app/painel/actions";

export function Topo({ usuario }: { usuario: string }) {
  return (
    <header className="border-b border-cinza-claro bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/painel" className="font-extrabold">Painel <span className="text-laranja-escuro">Espaço Móveis</span></Link>
        <div className="flex items-center gap-3 text-sm">
          <a href="/" target="_blank" rel="noopener" className="font-semibold hover:underline">Ver o site</a>
          <span className="hidden text-cinza sm:inline">{usuario}</span>
          <form action={sair}><button type="submit" className="rounded-lg border border-cinza-claro px-3 py-1.5 font-semibold hover:border-preto">Sair</button></form>
        </div>
      </div>
    </header>
  );
}
