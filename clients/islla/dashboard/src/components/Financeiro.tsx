"use client";

import { reais, reaisCentavos, vezes } from "@/lib/format";
import { cplq, custosDoPeriodo, receita, roas, roi, soPago, somar, statusMeta } from "@/lib/metrics";
import type { Custo, LinhaOrigem, Metas, ReceitaMes } from "@/lib/types";
import { ROTULO_META } from "./KpiCards";
import { botaoSecundario, Painel, Pendente, td, tdNum, th, thNum, tituloAba, Vazio } from "./ui";

/** `linhas` segue o filtro de canal; `linhasTodas` não, e é a base do ROI (os custos fixos são da operação inteira). */
type Props = { linhas: LinhaOrigem[]; linhasTodas: LinhaOrigem[]; periodo: { inicio: string; fim: string; dias: number }; meses: ReceitaMes[]; custos: Custo[]; setCustos: (c: Custo[]) => void; metas: Metas; setMetas: (m: Metas) => void };

const campo = "num min-h-11 w-28 rounded-lg border border-line bg-white px-2 text-right text-sm text-espresso";
const COR_STATUS = { ok: "text-pos", limite: "text-amber-text", acima: "text-neg" } as const;
const numero = (v: string) => Math.max(0, Number(v) || 0);

export function Financeiro({ linhas, linhasTodas, periodo, meses, custos, setCustos, metas, setMetas }: Props) {
  const t = somar(linhas);
  const tTodas = somar(linhasTodas);
  const fixosMes = custos.reduce((s, c) => s + c.valor, 0);
  const fixos = custosDoPeriodo(fixosMes, periodo.inicio, periodo.fim);
  const { dias } = periodo;
  const max = Math.max(...meses.map((m) => m.valor), 1);
  const custo = cplq(linhas);
  const status = statusMeta(custo, metas.cplq);
  const pago = soPago(linhas);
  const totalPago = somar(pago);

  return (
    <div className="space-y-4">
      <h2 className={tituloAba}>Financeiro <span className="text-sm font-normal normal-case tracking-normal text-muted">· visível só para o perfil admin</span></h2>

      <div className="grid gap-4 xl:grid-cols-2">
        <Painel titulo="ROAS × ROI" sub="O ROAS olha só o tráfego pago. O ROI olha a operação inteira: toda a receita contra anúncio e estrutura.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-espresso p-4 text-champagne-light">
              <p className="text-xs">ROAS · retorno sobre o anúncio</p>
              <p className="num mt-1 text-3xl font-bold text-champagne">{vezes(roas(linhas))}</p>
              <p className="num mt-2 text-[11px] opacity-90">{pago.length ? <>Receita do pago {reais(receita(totalPago))} ÷ anúncio {reaisCentavos(t.investimento)}</> : "Sem tráfego pago no filtro atual."}</p>
            </div>
            <div className="rounded-xl bg-espresso p-4 text-champagne-light">
              <p className="text-xs">ROI · retorno sobre tudo</p>
              <p className="num mt-1 text-3xl font-bold text-champagne">{vezes(roi(linhasTodas, fixos))}</p>
              <p className="num mt-2 text-[11px] opacity-90">Receita total {reais(receita(tTodas))} ÷ (anúncio {reaisCentavos(tTodas.investimento)} + custos fixos do período {reais(fixos)})</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-muted">O ROI ignora o filtro de canal. Os custos fixos mensais ({reais(fixosMes)}) entram na proporção dos {dias} {dias === 1 ? "dia" : "dias"} do período.</p>
        </Painel>

        <Painel titulo="Metas" sub="Valores usados nos medidores da Visão Geral.">
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-3 text-sm">
              Meta de CPLQ (R$)
              <input type="number" min="0" step="1" placeholder="0" value={metas.cplq || ""} onChange={(e) => setMetas({ ...metas, cplq: numero(e.target.value) })} className={campo} />
            </label>
            <label className="flex items-center justify-between gap-3 text-sm">
              Tempo de resposta da Madu (min)
              <input type="number" min="0" step="1" placeholder="0" value={metas.respostaMin || ""} onChange={(e) => setMetas({ ...metas, respostaMin: numero(e.target.value) })} className={campo} />
            </label>
          </div>
          <p className="mt-4 text-sm">
            CPLQ atual: <strong className="num">{reaisCentavos(custo)}</strong>
            {status && <span className={`ml-2 font-semibold ${COR_STATUS[status]}`}>{ROTULO_META[status].texto}</span>}
          </p>
        </Painel>

        <Painel titulo="Custos fixos mensais" sub="Entram no cálculo do ROI. Edite os valores.">
          <ul className="space-y-2">
            {custos.map((c, i) => (
              <li key={i} className="flex items-center gap-2">
                <input
                  aria-label={`Descrição do custo ${i + 1}`}
                  value={c.descricao}
                  onChange={(e) => setCustos(custos.map((x, j) => (j === i ? { ...x, descricao: e.target.value } : x)))}
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-white px-2 text-sm"
                />
                <input
                  aria-label={`Valor de ${c.descricao || `custo ${i + 1}`}`}
                  type="number"
                  min="0"
                  placeholder="0"
                  value={c.valor || ""}
                  onChange={(e) => setCustos(custos.map((x, j) => (j === i ? { ...x, valor: numero(e.target.value) } : x)))}
                  className={campo}
                />
                <button type="button" aria-label={`Remover ${c.descricao || `custo ${i + 1}`}`} onClick={() => setCustos(custos.filter((_, j) => j !== i))} className="min-h-11 min-w-11 rounded-lg border border-line text-sm text-muted hover:text-neg">
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between">
            <button type="button" onClick={() => setCustos([...custos, { descricao: "", valor: 0 }])} className={botaoSecundario}>
              + Adicionar custo
            </button>
            <p className="text-sm">Total por mês: <strong className="num">{reais(fixosMes)}</strong></p>
          </div>
        </Painel>

        <Painel titulo="Investimento por campanha" sub="Vem da conta de anúncios da Meta, pelo SalesWork.">
          {pago.length === 0 ? <Vazio>O filtro atual não inclui tráfego pago.</Vazio> : <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className={th}>Campanha</th>
                <th scope="col" className={thNum}>Investimento</th>
              </tr>
            </thead>
            <tbody>
              {pago.map((l) => (
                <tr key={l.id} className="border-b border-line/60">
                  <td className={td}>{l.nome}</td>
                  <td className={tdNum}>{reaisCentavos(l.investimento)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-champagne-light/40 font-bold">
                <td className={td}>Total</td>
                <td className={tdNum}>{reaisCentavos(totalPago.investimento)}</td>
              </tr>
            </tfoot>
          </table>}
        </Painel>

        <Painel titulo="Receita mensal · 12 meses" sub="Receita fechada por mês. O mês atual é parcial. Todos os canais, sem o filtro de canal." className="xl:col-span-2">
          {meses.length === 0 ? <Pendente>O SalesWork ainda não devolveu a série mensal de receita para este cliente.</Pendente> : <div className="flex h-48 items-end gap-2" role="img" aria-label={`Receita mensal: ${meses.map((m) => `${m.mes} ${reais(m.valor)}`).join(", ")}`}>
            {meses.map((m, i) => (
              <div key={`${m.mes}-${i}`} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="num text-[10px] text-muted">{(m.valor / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k</span>
                <div className={`w-full rounded-t-md ${i === meses.length - 1 ? "bg-champagne" : "bg-espresso"}`} style={{ height: `${(m.valor / max) * 80}%` }} />
                <span className="text-[11px] text-muted">{m.mes}</span>
              </div>
            ))}
          </div>}
        </Painel>
      </div>
    </div>
  );
}
