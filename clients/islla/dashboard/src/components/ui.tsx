"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export const tituloAba = "text-lg font-bold uppercase tracking-[0.04em]";
export const botaoSecundario = "min-h-11 rounded-lg border border-line bg-white/70 px-3 text-xs text-espresso hover:bg-champagne-light/50";

export function Painel({ titulo, sub, acao, children, className = "" }: { titulo: string; sub?: string; acao?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`relative min-w-0 rounded-2xl border border-line bg-card/80 p-5 shadow-[0_1px_0_rgba(42,33,28,0.04)] md:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={id} className="text-[13px] font-bold uppercase tracking-[0.08em] text-espresso">{titulo}</h3>
          {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
        </div>
        {acao}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Ícone ⓘ dos cards escuros, com a fórmula do indicador. Abre no clique/toque e fecha com Esc, ao tocar fora ou ao perder o foco. */
export function Info({ titulo, texto }: { titulo: string; texto: string }) {
  const [aberto, setAberto] = useState(false);
  const id = useId();
  const raiz = useRef<HTMLSpanElement>(null);

  // No Safari o toque não dá foco ao botão, então blur e keydown locais não bastam.
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  return (
    <span
      ref={raiz}
      className="relative -m-3 inline-flex shrink-0"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAberto(false);
      }}
    >
      <button
        type="button"
        aria-label={`Como é calculado: ${titulo}`}
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto(!aberto)}
        className="grid h-11 w-11 place-items-center rounded-full"
      >
        <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full border border-champagne/60 text-[10px] font-semibold leading-none text-champagne">i</span>
      </button>
      <span
        id={id}
        hidden={!aberto}
        className="absolute right-2 top-10 z-20 w-40 rounded-lg border border-line bg-white p-2.5 text-left text-[11px] font-normal normal-case leading-snug tracking-normal text-espresso shadow-lg"
      >
        {texto}
      </span>
    </span>
  );
}

export function Barra({ fracao, tom = "espresso" }: { fracao: number; tom?: "espresso" | "champagne" }) {
  const largura = `${Math.max(0, Math.min(1, fracao)) * 100}%`;
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-champagne-light/60">
      <div className={`h-full rounded-full ${tom === "espresso" ? "bg-espresso" : "bg-champagne"}`} style={{ width: largura }} />
    </div>
  );
}

/** Linha de ranking: rótulo à esquerda, valor à direita e uma barra proporcional embaixo. */
export function LinhaBarra({ rotulo, valor, fracao, tom }: { rotulo: string; valor: ReactNode; fracao: number; tom?: "espresso" | "champagne" }) {
  return (
    <li>
      <div className="mb-1 flex flex-wrap justify-between gap-x-3 text-sm">
        <span>{rotulo}</span>
        <span className="num">{valor}</span>
      </div>
      <Barra fracao={fracao} tom={tom} />
    </li>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line bg-white/50 px-4 py-6 text-center text-sm text-muted">{children}</p>;
}

/** Bloco que a API do SalesWork ainda não alimenta. */
export function Pendente({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-champagne bg-champagne-light/25 px-4 py-5 text-sm text-espresso">
      <strong className="block text-xs uppercase tracking-[0.06em] text-muted">Ainda não disponível</strong>
      {children}
    </p>
  );
}

export const th = "px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-muted";
export const thNum = `${th} text-right`;
export const td = "px-2 py-2.5 text-sm";
export const tdNum = `${td} num text-right`;
