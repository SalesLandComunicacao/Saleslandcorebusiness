"use client";

import { useTransition } from "react";
import { excluirProduto } from "@/app/painel/actions";

export function Excluir({ id, nome }: { id: string; nome: string }) {
  const [pendente, iniciar] = useTransition();
  return (
    <button
      type="button"
      disabled={pendente}
      onClick={() => { if (window.confirm(`Excluir "${nome}" do site? Esta ação não pode ser desfeita.`)) iniciar(() => excluirProduto(id)); }}
      className="rounded-lg border border-cinza-claro bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:border-red-700 disabled:opacity-50"
    >
      {pendente ? "Excluindo…" : "Excluir este móvel"}
    </button>
  );
}
