"use client";

import { useState } from "react";
import { linkWhats, mensagemProduto, resumo, type Product } from "@/lib/products";
import CtaWhats from "./CtaWhats";
import AddButton from "./AddButton";

export default function ProdutoAcoes({ p }: { p: Product }) {
  const [variante, setVariante] = useState<string | undefined>(p.variants[0]);
  return (
    <div className="mt-6">
      {p.variants.length > 0 && (
        <fieldset className="mb-5">
          <legend className="text-xs font-bold uppercase tracking-widest text-cinza">Opções</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {p.variants.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVariante(v)}
                aria-pressed={variante === v}
                className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${variante === v ? "border-preto bg-preto text-white" : "border-cinza-claro bg-white text-grafite hover:border-preto"}`}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <CtaWhats texto="Pedir este móvel no WhatsApp" href={linkWhats(mensagemProduto(p, variante))} bloco tamanho="lg" />
      <AddButton p={resumo(p)} variante={variante} grande className="mt-3" />
      <p className="mt-3 text-center text-xs text-cinza">Orçamento no seu WhatsApp em poucos minutos. Atendimento todos os dias, das 8h às 20h.</p>
    </div>
  );
}
