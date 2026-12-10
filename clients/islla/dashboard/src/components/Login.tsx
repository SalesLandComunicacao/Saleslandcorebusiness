"use client";

import { useState } from "react";

export function Login({ onEntrar }: { onEntrar: () => void }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha }) });
      if (r.ok) return onEntrar();
      const corpo = (await r.json().catch(() => null)) as { erro?: { mensagem?: string } } | null;
      setErro(corpo?.erro?.mensagem ?? "Não foi possível entrar.");
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="relative z-10 mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <h1 className="font-serif text-3xl tracking-wide text-espresso">THE CLINIC | DRA. ISLLA</h1>
      <p className="mt-2 text-sm text-muted">Dashboard Comercial · acesso restrito</p>
      <form onSubmit={entrar} className="mt-8 space-y-3">
        <label className="block text-sm text-espresso">
          Senha
          <input
            type="password"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? "erro-login" : undefined}
            className="mt-1 min-h-11 w-full rounded-lg border border-line bg-white px-3 text-base text-espresso"
          />
        </label>
        {erro && <p id="erro-login" role="alert" className="text-sm font-semibold text-neg">{erro}</p>}
        <button type="submit" disabled={enviando} className="min-h-11 w-full rounded-lg bg-espresso px-4 text-sm font-semibold text-champagne-light disabled:opacity-60">
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}
