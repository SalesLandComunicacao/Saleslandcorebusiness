"use client";

import { useActionState } from "react";
import { entrar, type EstadoLogin } from "@/app/painel/actions";

export function FormLogin() {
  const [estado, acao, enviando] = useActionState<EstadoLogin, FormData>(entrar, {});
  return (
    <form action={acao} className="mt-5 space-y-4">
      <label className="block text-sm font-semibold">
        Usuário
        <input name="usuario" autoComplete="username" autoCapitalize="none" required className="painel-campo mt-1" />
      </label>
      <label className="block text-sm font-semibold">
        Senha
        <input name="senha" type="password" autoComplete="current-password" required className="painel-campo mt-1" />
      </label>
      {estado.erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{estado.erro}</p>}
      <button type="submit" disabled={enviando} className="painel-btn w-full disabled:opacity-60">{enviando ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}
