import Link from 'next/link';
import { sair } from '@/app/painel/actions';

export function Topo({ usuario }: { usuario: string }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="container-x flex h-14 items-center justify-between gap-3">
        <Link href="/painel" className="font-extrabold tracking-tight">Painel <span className="text-brand">Ceará Móveis</span></Link>
        <div className="flex items-center gap-3 text-sm">
          <a href="/" target="_blank" rel="noopener" className="font-semibold hover:underline">Ver o site</a>
          <span className="hidden text-muted sm:inline">{usuario}</span>
          <form action={sair}><button type="submit" className="rounded-lg border border-line px-3 py-1.5 font-semibold hover:border-ink">Sair</button></form>
        </div>
      </div>
    </header>
  );
}
