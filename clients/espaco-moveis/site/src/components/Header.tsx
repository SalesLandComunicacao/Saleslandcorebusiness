"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { useCart } from "@/lib/cart";
import { AMBIENTES } from "@/lib/products";

const LINKS = [
  { href: "/produtos", label: "Produtos" },
  { href: "/#quem-somos", label: "Quem somos" },
  { href: "/#condicoes", label: "Condições" },
  { href: "/#onde-fica", label: "Onde fica" },
];

export default function Header() {
  const { quantidade, abrir } = useCart();
  const [menu, setMenu] = useState(false);
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    const f = () => setRolou(window.scrollY > 8);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <header className={`sticky top-0 z-40 bg-white/95 backdrop-blur transition-shadow ${rolou ? "shadow-[0_1px_0_0_var(--cinza-claro),0_8px_24px_-12px_rgb(0_0_0/0.18)]" : ""}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 sm:py-3">
        <Link href="/" className="shrink-0" aria-label="Espaço Móveis, página inicial">
          <Logo className="h-14 sm:h-[4.5rem]" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Principal">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-[0.95rem] font-semibold text-grafite transition-colors hover:text-laranja">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={abrir}
            className="relative inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-preto px-4 py-2 text-sm font-bold text-preto transition-colors hover:bg-preto hover:text-white"
            aria-label={`Abrir meu pedido, ${quantidade} itens`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span className="hidden sm:inline">Meu pedido</span>
            {quantidade > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-laranja px-1.5 text-xs font-extrabold text-white">
                {quantidade}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMenu((m) => !m)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-preto hover:bg-creme lg:hidden"
            aria-expanded={menu}
            aria-controls="menu-mobile"
            aria-label={menu ? "Fechar menu" : "Abrir menu"}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              {menu ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {menu && (
        <div id="menu-mobile" className="border-t border-cinza-claro bg-white px-4 pb-5 pt-2 lg:hidden">
          <nav className="flex flex-col" aria-label="Menu">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenu(false)} className="border-b border-cinza-claro py-3.5 text-base font-semibold text-preto">
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-cinza">Ambientes</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {AMBIENTES.map((a) => (
              <Link key={a.slug} href={`/produtos?ambiente=${a.slug}`} onClick={() => setMenu(false)} className="rounded-full bg-creme px-3.5 py-2 text-sm font-semibold text-grafite">
                {a.nome}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
