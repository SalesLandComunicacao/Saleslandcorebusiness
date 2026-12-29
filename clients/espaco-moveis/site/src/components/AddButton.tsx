"use client";

import { useCart } from "@/lib/cart";
import type { ProdutoResumo } from "@/lib/products";

export default function AddButton({ p, variante, className = "", grande = false }: { p: ProdutoResumo; variante?: string; className?: string; grande?: boolean }) {
  const { adicionar } = useCart();
  return (
    <button
      type="button"
      onClick={() => adicionar(p, variante)}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-preto bg-white font-bold text-preto transition-colors hover:bg-preto hover:text-white ${grande ? "min-h-14 px-6 text-base" : "min-h-11 px-4 text-sm"} ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
      Adicionar ao pedido
    </button>
  );
}
