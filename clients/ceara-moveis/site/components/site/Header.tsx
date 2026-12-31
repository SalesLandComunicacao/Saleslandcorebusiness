import Link from 'next/link';
import Image from 'next/image';
import { AMBIENTES, categoriasDoAmbiente } from '@/content/categorias';
import { linkWhatsApp, MSG_GERAL } from '@/lib/whatsapp';
import { IconWhats } from './Icons';
import { FecharMenu } from './FecharMenu';

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
      <div className="container-x flex h-[68px] items-center justify-between gap-4">
        <Link href="/" aria-label="Ceará Móveis, página inicial" className="shrink-0">
          <Image src="/img/logo.svg" alt="Ceará Móveis" width={184} height={40} priority unoptimized className="h-7 w-auto sm:h-10" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {AMBIENTES.map((a) => (
            <div key={a.slug} className="group relative">
              <Link href={`/ambientes/${a.slug}`} className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-sand">
                {a.nome}
              </Link>
              <div className="invisible absolute left-0 top-full z-50 min-w-60 rounded-xl border border-line bg-white p-2 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                {categoriasDoAmbiente(a.slug).map((c) => (
                  <Link key={c.slug} href={`/moveis/${c.slug}`} className="block rounded-lg px-3 py-2 text-sm hover:bg-sand">
                    {c.nome}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <Link href="/blog" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-sand">Blog</Link>
          <Link href="/loja" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-sand">A loja</Link>
        </nav>

        <div className="flex items-center gap-2">
          <a href={linkWhatsApp(MSG_GERAL)} target="_blank" rel="noopener" data-track="header-whatsapp" className="btn btn-zap !min-h-11 !px-4 text-sm">
            <IconWhats className="h-5 w-5" />
            <span className="hidden sm:inline">Pedir pelo WhatsApp</span>
            <span className="max-[359px]:sr-only sm:hidden">WhatsApp</span>
          </a>
          <details data-menu className="relative lg:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-line bg-white [&::-webkit-details-marker]:hidden" aria-label="Abrir menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <nav aria-label="Menu" className="absolute right-0 top-[52px] z-50 max-h-[75vh] w-[min(88vw,340px)] overflow-auto rounded-2xl border border-line bg-white p-3 shadow-xl">
              {AMBIENTES.map((a) => (
                <div key={a.slug} className="mb-2">
                  <Link href={`/ambientes/${a.slug}`} className="block px-2 py-2 text-xs font-bold uppercase tracking-widest text-brand">{a.nome}</Link>
                  {categoriasDoAmbiente(a.slug).map((c) => (
                    <Link key={c.slug} href={`/moveis/${c.slug}`} className="block rounded-lg px-2 py-2.5 text-[15px] hover:bg-sand">{c.nome}</Link>
                  ))}
                </div>
              ))}
              <div className="border-t border-line pt-2">
                <Link href="/blog" className="block rounded-lg px-2 py-2.5 text-[15px] font-semibold hover:bg-sand">Blog</Link>
                <Link href="/loja" className="block rounded-lg px-2 py-2.5 text-[15px] font-semibold hover:bg-sand">A loja</Link>
                <Link href="/duvidas" className="block rounded-lg px-2 py-2.5 text-[15px] font-semibold hover:bg-sand">Dúvidas</Link>
              </div>
            </nav>
          </details>
        </div>
      </div>
      <FecharMenu />
    </header>
  );
}
