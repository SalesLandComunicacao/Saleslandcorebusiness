"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { PRODUCTS, imagem, linkWhats, preco } from "@/lib/products";
import CtaWhats from "./CtaWhats";

export default function CartDrawer() {
  const { items, aberto, fechar, alterar, remover, limpar, total, quantidade, mensagem } = useCart();

  useEffect(() => {
    if (!aberto) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [aberto, fechar]);

  if (!aberto) return null;

  const linhas = items
    .map((i) => ({ ...i, p: PRODUCTS.find((p) => p.slug === i.slug) }))
    .filter((i) => i.p);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="pedido-titulo">
      <button type="button" className="absolute inset-0 bg-black/55" onClick={fechar} aria-label="Fechar pedido" />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-cinza-claro px-5 py-4">
          <h2 id="pedido-titulo" className="text-lg font-extrabold">
            Meu pedido <span className="text-cinza">({quantidade})</span>
          </h2>
          <button type="button" onClick={fechar} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-creme" aria-label="Fechar">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {linhas.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-lg font-bold">Seu pedido está vazio</p>
              <p className="mt-2 max-w-xs text-sm text-cinza">Escolha os móveis no catálogo e mande tudo de uma vez para o WhatsApp da loja.</p>
              <Link href="/produtos" onClick={fechar} className="mt-5 rounded-full bg-laranja px-5 py-3 text-sm font-bold text-white">
                Ver produtos
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {linhas.map((i) => (
                <li key={`${i.slug}|${i.variante ?? ""}`} className="flex gap-3">
                  <img src={imagem(i.p!)} alt="" className="h-20 w-20 shrink-0 rounded-xl bg-creme object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-bold leading-snug">{i.p!.name}</p>
                    {i.variante && <p className="text-xs text-cinza">{i.variante}</p>}
                    <p className="mt-1 text-sm font-extrabold text-laranja-escuro">{preco(i.p!.avista)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="inline-flex items-center rounded-full border border-cinza-claro">
                        <button type="button" className="h-9 w-9 text-lg" onClick={() => alterar(i.slug, i.variante, i.qty - 1)} aria-label="Diminuir">−</button>
                        <span className="w-6 text-center text-sm font-bold">{i.qty}</span>
                        <button type="button" className="h-9 w-9 text-lg" onClick={() => alterar(i.slug, i.variante, i.qty + 1)} aria-label="Aumentar">+</button>
                      </div>
                      <button type="button" className="text-xs font-semibold text-cinza underline" onClick={() => remover(i.slug, i.variante)}>
                        remover
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {linhas.length > 0 && (
          <div className="border-t border-cinza-claro px-5 py-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-cinza">Total à vista</span>
              <span className="text-xl font-extrabold">{preco(total)}</span>
            </div>
            <p className="mt-1 text-xs text-cinza">Ou em até 12x no cartão. Você paga só na entrega.</p>
            <CtaWhats texto="Enviar pedido no WhatsApp" href={linkWhats(mensagem)} bloco tamanho="lg" className="mt-4" />
            <div className="mt-3 flex justify-between text-xs">
              <Link href="/produtos" onClick={fechar} className="font-semibold text-grafite underline">
                Continuar escolhendo
              </Link>
              <button type="button" onClick={limpar} className="text-cinza underline">
                Limpar pedido
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
