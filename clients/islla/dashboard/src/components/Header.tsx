import { PERIODOS, type ChavePeriodo } from "@/lib/periodos";
import { podeVer } from "@/lib/permissoes";
import type { Aba, FiltroCanal, Papel } from "@/lib/types";

const ABAS: { chave: Aba; rotulo: string }[] = [
  { chave: "visao", rotulo: "Visão Geral" },
  { chave: "pacientes", rotulo: "Pacientes" },
  { chave: "cursos", rotulo: "Cursos" },
  { chave: "financeiro", rotulo: "Financeiro" },
];

function Monograma() {
  return (
    <svg viewBox="0 0 64 64" className="h-12 w-12 shrink-0 text-champagne md:h-14 md:w-14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M32 6 52 14v18c0 13-8 21-20 26C20 53 12 45 12 32V14z" />
      <path d="M24 3l4 4 4-5 4 5 4-4" strokeLinecap="round" strokeLinejoin="round" />
      <text x="32" y="39" textAnchor="middle" fontSize="18" fill="currentColor" stroke="none" fontFamily="var(--font-marca), serif">TC</text>
    </svg>
  );
}

type Props = {
  aba: Aba;
  setAba: (a: Aba) => void;
  periodo: ChavePeriodo;
  setPeriodo: (p: ChavePeriodo) => void;
  comparar: boolean;
  setComparar: (c: boolean) => void;
  /** A comparação só afeta os cards da Visão Geral. */
  mostrarComparar: boolean;
  /** O filtro de canal só afeta a Visão Geral e o Financeiro. */
  mostrarCanal: boolean;
  canal: FiltroCanal;
  setCanal: (c: FiltroCanal) => void;
  papel: Papel;
  setPapel: (p: Papel) => void;
  /** Só o admin (ou a demonstração aberta) pode ver como outro perfil. */
  podeTrocarPapel: boolean;
  /** Intervalo de datas do período, já formatado. */
  intervalo: string;
  /** "demo" mostra o selo de dados fictícios. */
  fonte: "demo" | "saleswork" | null;
  atualizadoAs: string;
  atualizando: boolean;
  onAtualizar: () => void;
  /** Presente quando há sessão aberta. */
  onSair?: () => void;
};

export function Header(p: Props) {
  const abas = ABAS.filter((a) => a.chave !== "financeiro" || podeVer(p.papel, "abaFinanceiro"));
  return (
    <header className="relative z-10 border-b border-line bg-clinic/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <Monograma />
          <div>
            <h1 className="font-serif text-2xl leading-none tracking-wide text-espresso md:text-[32px]">THE CLINIC | DRA. ISLLA</h1>
            <p className="mt-1.5 text-xs text-muted md:text-sm">Harmonização Orofacial • Dashboard Comercial</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {p.fonte === "demo" && <span className="rounded-full border border-champagne bg-champagne-light/50 px-3 py-1 text-xs font-semibold text-espresso">Demonstração · dados fictícios</span>}
          {p.podeTrocarPapel && <label className="flex items-center gap-2 text-xs text-muted">
            Ver como
            <select
              value={p.papel}
              onChange={(e) => p.setPapel(e.target.value as Papel)}
              className="min-h-11 rounded-lg border border-line bg-white px-2 text-sm text-espresso"
            >
              <option value="admin">Dra. Islla (admin)</option>
              <option value="atendimento">Madu (atendimento)</option>
            </select>
          </label>}
          <span role="status" className="flex items-center gap-2 text-espresso">
            <span className="h-2 w-2 rounded-full bg-pos" aria-hidden="true" />
            {p.fonte === "demo" ? "Dados de exemplo" : "SalesWork"} · atualizado às {p.atualizadoAs}
          </span>
          <button type="button" onClick={p.onAtualizar} disabled={p.atualizando} className="min-h-11 rounded-lg bg-champagne px-3.5 text-sm font-semibold text-espresso hover:bg-champagne-2 disabled:opacity-60">
            {p.atualizando ? "Atualizando…" : "↻ Atualizar"}
          </button>
          {p.onSair && <button type="button" onClick={p.onSair} className="min-h-11 rounded-lg border border-line bg-white/70 px-3 text-sm text-espresso">Sair</button>}
        </div>
      </div>

      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5 md:px-8">
        <nav aria-label="Seções do dashboard" className="flex flex-wrap gap-1">
          {abas.map((a) => {
            const ativa = a.chave === p.aba;
            return (
              <button
                key={a.chave}
                type="button"
                aria-current={ativa ? "page" : undefined}
                onClick={() => p.setAba(a.chave)}
                className={`min-h-11 rounded-full px-4 text-sm font-medium ${ativa ? "bg-espresso text-champagne-light" : "text-espresso hover:bg-champagne-light/60"}`}
              >
                {a.rotulo}
                {a.chave === "financeiro" && <span className="ml-1.5 text-xs opacity-80">· só admin</span>}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Período" className="flex flex-wrap rounded-full border border-line bg-white/70 p-0.5">
            {PERIODOS.map((x) => {
              const ativo = x.chave === p.periodo;
              return (
                <button
                  key={x.chave}
                  type="button"
                  aria-pressed={ativo}
                  onClick={() => p.setPeriodo(x.chave)}
                  className={`min-h-11 rounded-full px-3 text-[13px] ${ativo ? "bg-champagne font-semibold text-espresso" : "text-espresso hover:bg-champagne-light/60"}`}
                >
                  {x.rotulo}
                </button>
              );
            })}
          </div>
          <span className="num rounded-lg border border-line bg-white/70 px-3 py-1.5 text-[13px] text-espresso">{p.intervalo}</span>
          {p.mostrarCanal && <select
            aria-label="Canal"
            value={p.canal}
            onChange={(e) => p.setCanal(e.target.value as FiltroCanal)}
            className="min-h-11 rounded-lg border border-line bg-white/70 px-2.5 text-[13px] text-espresso"
          >
            <option value="todos">Pago + orgânico</option>
            <option value="pago">Só pago</option>
            <option value="organico">Só orgânico</option>
          </select>}
          {p.mostrarComparar && <button
            type="button"
            aria-pressed={p.comparar}
            onClick={() => p.setComparar(!p.comparar)}
            className={`min-h-11 rounded-lg border px-3 text-[13px] ${p.comparar ? "border-espresso bg-espresso text-champagne-light" : "border-line bg-white/70 text-espresso"}`}
          >
            Comparar com período anterior
          </button>}
        </div>
      </div>
    </header>
  );
}
