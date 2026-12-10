import { inteiro, pct, reais, reaisCentavos, sinalPct, vezes } from "@/lib/format";
import { conversaoAvaliacao, cplq, dividir, noShow, receita, roas, showUp, somar, statusMeta, variacao } from "@/lib/metrics";
import { podeVer } from "@/lib/permissoes";
import type { LinhaOrigem, Papel, StatusMeta } from "@/lib/types";
import { Info } from "./ui";

type Card = {
  titulo: string;
  valor: string;
  detalhe?: string;
  delta?: number | null;
  /** Quando subir é ruim (ex.: custo), inverte a cor da variação. */
  menorMelhor?: boolean;
  rodape: string;
  info: string;
  extra?: React.ReactNode;
};

function Sparkline({ pontos }: { pontos: number[] }) {
  if (pontos.length < 2) return null;
  const max = Math.max(...pontos);
  const min = Math.min(...pontos);
  const d = pontos
    .map((v, i) => `${i === 0 ? "M" : "L"}${((i / (pontos.length - 1)) * 96 + 2).toFixed(1)} ${(30 - ((v - min) / (max - min || 1)) * 26).toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 34" className="hidden h-9 w-20 min-w-0 text-champagne lg:block" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export const ROTULO_META: Record<StatusMeta, { texto: string; cor: string }> = {
  ok: { texto: "Na meta", cor: "var(--pos-dark)" },
  limite: { texto: "No limite", cor: "var(--champagne)" },
  acima: { texto: "Acima", cor: "var(--neg-dark)" },
};

function Medidor({ valor, meta }: { valor: number | null; meta: number }) {
  const status = statusMeta(valor, meta);
  if (!status || valor === null) return null;
  const { texto, cor } = ROTULO_META[status];
  const fracao = Math.min(valor / (meta * 1.5), 1);
  const c = 2 * Math.PI * 20;
  return (
    <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0 -rotate-90" role="img" aria-label={`CPLQ: ${texto.toLowerCase()}`}>
      <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(201,162,126,0.25)" strokeWidth="5" />
      <circle cx="24" cy="24" r="20" fill="none" stroke={cor} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${c * fracao} ${c}`} />
    </svg>
  );
}

type Props = {
  linhas: LinhaOrigem[];
  anteriores: LinhaOrigem[];
  comparar: boolean;
  papel: Papel;
  metaCplq: number;
  /** Leads por dia, para o minigráfico. */
  tendencia: number[];
  /** A fonte de dados ainda não informa faltas: no-show e show-up ficam sem valor. */
  semFaltas: boolean;
};

export function KpiCards({ linhas, anteriores, comparar, papel, metaCplq, tendencia, semFaltas }: Props) {
  const t = somar(linhas);
  const a = somar(anteriores);
  const delta = (atual: number | null, ant: number | null) => (comparar ? variacao(atual, ant) : null);
  const custo = cplq(linhas);
  const ns = semFaltas ? null : noShow(t);
  const nsAnterior = semFaltas ? null : noShow(a);
  const rodapeFaltas = semFaltas ? "Faltas: ainda não vêm da API" : `Faltas no período: ${inteiro(t.faltas)}`;
  const statusCplq = statusMeta(custo, metaCplq);

  const cards: Card[] = [
    { titulo: "Leads captados", valor: inteiro(t.leads), delta: delta(t.leads, a.leads), rodape: "Novos contatos no período", info: "Leads criados no período: oportunidades que entraram pelo Atendimento. Alunas ficam no pipeline Cursos.", extra: <Sparkline pontos={tendencia} /> },
    { titulo: "Qualificados", valor: inteiro(t.qualificados), delta: delta(t.qualificados, a.qualificados), rodape: "Repassados à Madu pela I.A", info: "Dos leads do período, quantos responderam à I.A e foram repassados à Madu (chegaram à etapa Qualificado)." },
    { titulo: "Agendados", valor: inteiro(t.agendados), detalhe: `${pct(dividir(t.confirmados, t.agendados))} confirmados`, delta: delta(t.agendados, a.agendados), rodape: "Avaliações marcadas", info: "Dos leads do período, quantos chegaram à etapa Agendado. Confirmados = chegaram à etapa Confirmado, após a confirmação de D-1." },
    { titulo: "Compareceram", valor: inteiro(t.compareceram), detalhe: semFaltas ? undefined : `${pct(showUp(t))} de show-up`, delta: delta(t.compareceram, a.compareceram), rodape: "Presença na avaliação", info: "Dos leads do período, quantos chegaram à etapa Compareceu. Show-up = compareceram ÷ (compareceram + faltas)." },
    { titulo: "Protocolos fechados", valor: inteiro(t.protocolos), detalhe: `${pct(conversaoAvaliacao(t))} dos que vieram`, delta: delta(t.protocolos, a.protocolos), rodape: "Tratamentos vendidos", info: "Dos leads do período, quantos fecharam protocolo. Conversão = protocolos ÷ compareceram." },
  ];

  if (podeVer(papel, "receita")) {
    cards.push({ titulo: "Receita faturada", valor: reais(receita(t)), delta: delta(receita(t), receita(a)), rodape: `Em orçamento: ${reais(t.orcamentoAberto)}`, info: "Dos leads do período: valor dos protocolos fechados, mais as consultas de R$ 250 pagas e não abatidas quando esse dado estiver disponível. Em orçamento = soma dos orçamentos ainda abertos desses leads." });
  }
  if (podeVer(papel, "cplq")) {
    cards.push({ titulo: metaCplq > 0 ? `CPLQ · meta ${Number.isInteger(metaCplq) ? reais(metaCplq) : reaisCentavos(metaCplq)}` : "CPLQ · sem meta", valor: reaisCentavos(custo), detalhe: statusCplq ? ROTULO_META[statusCplq].texto : undefined, delta: delta(custo, cplq(anteriores)), menorMelhor: true, rodape: "Custo por lead qualificado", info: "Investimento em anúncio ÷ leads qualificados vindos de tráfego pago. A meta é editável na aba Financeiro.", extra: <Medidor valor={custo} meta={metaCplq} /> });
  }
  cards.push(
    podeVer(papel, "roas")
      ? { titulo: "ROAS · No-show", valor: `${vezes(roas(linhas))} · ${pct(ns)}`, rodape: rodapeFaltas, info: "ROAS = receita vinda do pago ÷ investimento em anúncio. No-show = faltas ÷ (faltas + compareceram); cancelados e remarcados não contam." }
      : { titulo: "No-show", valor: pct(ns), delta: delta(ns, nsAnterior), menorMelhor: true, rodape: rodapeFaltas, info: "Faltas ÷ (faltas + compareceram). Cancelados e remarcados não contam." },
  );

  // 8 cards lado a lado só cabem com folga a partir do breakpoint 2xl (1536 px); abaixo disso ficam em 4 × 2.
  const colunas = cards.length >= 8 ? "2xl:grid-cols-8" : "xl:grid-cols-6";
  return (
    <div className={`grid grid-cols-2 gap-3 md:grid-cols-4 ${colunas}`}>
      {cards.map((c) => {
        const texto = sinalPct(c.delta ?? null);
        const positivo = c.menorMelhor ? (c.delta ?? 0) <= 0 : (c.delta ?? 0) >= 0;
        return (
          <article key={c.titulo} className="card-dark flex min-h-[150px] flex-col rounded-2xl bg-espresso p-4 text-champagne-light shadow-[0_8px_24px_-12px_rgba(42,33,28,0.6)]">
            <div className="flex items-start justify-between gap-2">
              <h3 className="min-w-0 text-[13px] leading-tight text-champagne-light">{c.titulo}</h3>
              <Info titulo={c.titulo} texto={c.info} />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className={`num font-bold leading-none text-champagne ${c.valor.length > 11 ? "text-[18px]" : c.valor.length > 7 ? "text-[20px]" : "text-[27px]"} whitespace-nowrap`}>{c.valor}</p>
              {c.extra}
            </div>
            <p className="mt-1.5 min-h-[18px] text-xs text-champagne-light/90">
              {c.detalhe && <span className="num block">{c.detalhe}</span>}
              {texto && (
                <>
                  <span className={`num font-semibold ${positivo ? "text-pos-dark" : "text-neg-dark"}`}>{texto}</span> <span className="opacity-80">vs ant.</span>
                </>
              )}
            </p>
            <p className="mt-auto border-t border-champagne/25 pt-2 text-[11px] text-champagne-light/85">{c.rodape}</p>
          </article>
        );
      })}
    </div>
  );
}
