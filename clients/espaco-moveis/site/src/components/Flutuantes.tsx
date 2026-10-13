"use client";

import { useCart } from "@/lib/cart";
import { IconeWhats } from "./CtaWhats";
import { linkWhats, mensagemGenerica } from "@/lib/products";

export default function Flutuantes() {
  const { quantidade, abrir, aberto } = useCart();
  if (aberto) return null;
  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {quantidade > 0 && (
        <button
          type="button"
          onClick={abrir}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-preto px-4 py-3 text-sm font-bold text-white shadow-lg"
        >
          Ver meu pedido
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-laranja px-1.5 text-xs">{quantidade}</span>
        </button>
      )}
      <a
        href={linkWhats(mensagemGenerica())}
        target="_blank"
        rel="noopener noreferrer"
        className="cta-pulse inline-flex h-14 w-14 items-center justify-center rounded-full bg-verde text-verde-texto transition-transform hover:scale-105 sm:h-16 sm:w-16"
        aria-label="Falar no WhatsApp"
      >
        <IconeWhats className="h-8 w-8" />
      </a>
    </div>
  );
}
