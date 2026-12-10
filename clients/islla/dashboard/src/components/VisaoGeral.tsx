"use client";

import { useState } from "react";
import { inteiro, pct, reais, reaisCentavos, vezes } from "@/lib/format";
import { conversaoLead, dividir, metricasCampanha, receita, soOrganico, soPago, somar } from "@/lib/metrics";
import { podeVer } from "@/lib/permissoes";
import type { DadosDashboard, LinhaOrigem, Metas, Papel, Totais } from "@/lib/types";
import { KpiCards } from "./KpiCards";
import { SpiralFunnel } from "./SpiralFunnel";
import { botaoSecundario, LinhaBarra, Painel, Pendente, td, tdNum, th, thNum, tituloAba, Vazio } from "./ui";

/** `linhas` e `anteriores` já vêm com o filtro de canal aplicado; o resto de `d` é sempre de todos os canais. */
type Props = { d: DadosDashboard; linhas: LinhaOrigem[]; anteriores: LinhaOrigem[]; comparar: boolean; papel: Papel; metas: Metas };

function ReceitaPorOrigem({ linhas, papel }: { linhas: LinhaOrigem[]; papel: Papel }) {
  const [aberto, setAberto] = useState(false);
  const verReceita = podeVer(papel, "receita");
  const grupos = [
    { nome: "Pago", t: somar(soPago(linhas)), cor: "bg-espresso" },
    { nome: "Orgânico", t: somar(soOrganico(linhas)), cor: "bg-champagne" },
  ];
  const medida = (t: Totais) => (verReceita ? receita(t) : t.leads);
  const total = medida(grupos[0].t) + medida(grupos[1].t);
  const linhasTabela = aberto
    ? linhas.map((l) => ({ nome: l.nome, canal: l.canal === "pago" ? "pago" : "orgânico", t: l as Totais, cor: l.canal === "pago" ? "bg-espresso" : "bg-champagne" }))
    : grupos.map((g) => ({ ...g, canal: "" }));

  return (
    <Painel
      titulo={verReceita ? "Receita por origem" : "Leads por origem"}
      acao={
        <button type="button" onClick={() => setAberto(!aberto)} className={botaoSecundario}>
          {aberto ? "Agrupar" : "Detalhar origens"}
        </button>
      }
    >
      {total === 0 ? (
        <Vazio>Sem {verReceita ? "receita" : "leads"} no período.</Vazio>
      ) : (
        <>
          <div className="flex justify-between text-sm">
            {grupos.map((g) => (
              <div key={g.nome} className={g.nome === "Orgânico" ? "text-right" : ""}>
                <p className="font-semibold">{g.nome}: <span className="num">{pct(dividir(medida(g.t), total))}</span></p>
                <p className="num text-xs text-muted">{verReceita ? reais(receita(g.t)) : `${inteiro(g.t.leads)} leads`}</p>
              </div>
            ))}
          </div>
          <div className="mt-2 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
            {grupos.map((g) => (
              <div key={g.nome} className={g.cor} style={{ width: `${(medida(g.t) / total) * 100}%` }} />
            ))}
          </div>
        </>
      )}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[400px] border-collapse">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className={th}>Origem</th>
              <th scope="col" className={thNum}>Leads</th>
              <th scope="col" className={thNum}>Qualif.</th>
              <th scope="col" className={thNum}>Agend.</th>
              <th scope="col" className={thNum}>Protoc.</th>
              {verReceita && <th scope="col" className={thNum}>Receita</th>}
              <th scope="col" className={thNum}>Conv.</th>
            </tr>
          </thead>
          <tbody>
            {linhasTabela.map((g) => (
              <tr key={g.nome} className="border-b border-line/60">
                <td className={td}><span className="flex items-center gap-2"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${g.cor}`} aria-hidden="true" />{g.nome}{g.canal && <span className="text-xs text-muted">· {g.canal}</span>}</span></td>
                <td className={tdNum}>{inteiro(g.t.leads)}</td>
                <td className={tdNum}>{inteiro(g.t.qualificados)}</td>
                <td className={tdNum}>{inteiro(g.t.agendados)}</td>
                <td className={tdNum}>{inteiro(g.t.protocolos)}</td>
                {verReceita && <td className={tdNum}>{reais(receita(g.t))}</td>}
                <td className={tdNum}>{pct(conversaoLead(g.t))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-muted">Conv. = protocolos ÷ leads.</p>
    </Painel>
  );
}

function Atendimento({ d, linhas, papel, metaResposta }: { d: DadosDashboard; linhas: LinhaOrigem[]; papel: Papel; metaResposta: number }) {
  const t = somar(linhas);
  const semAtendimento = d.indisponiveis.includes("atendimento");
  const voltaram = d.followup.reduce((s, f) => s + f.voltaram, 0);
  const recuperado = d.followup.reduce((s, f) => s + f.receita, 0);
  const outros = Math.min(d.atendimento.agendadosPorOutros, t.agendados);
  const { respostaMediaMin: media, respostaMedianaMin: mediana } = d.atendimento;
  const min = (n: number | null) => (n === null ? "—" : n.toLocaleString("pt-BR"));
  // Meta zerada = sem meta, como no CPLQ.
  const temMeta = metaResposta > 0 && media !== null;
  const tempo = semAtendimento ? "ainda não vem da API" : media === null ? "sem repasse no período" : `${min(media)} min (mediana ${min(mediana)})`;
  const itens = [
    { rotulo: "Qualificados pela I.A", valor: `${inteiro(t.qualificados)} leads (${pct(dividir(t.qualificados, t.atendimentoIA))} dos que responderam)` },
    semAtendimento
      ? { rotulo: "Agendamentos", valor: inteiro(t.agendados) }
      : { rotulo: "Agendamentos pela Madu", valor: `${inteiro(t.agendados - outros)} de ${inteiro(t.agendados)}` },
    { rotulo: "Tempo médio de resposta (Madu)", valor: temMeta ? `${tempo} · meta: até ${metaResposta} min` : tempo, tom: temMeta ? (media! <= metaResposta ? "text-pos" : "text-neg") : undefined },
    { rotulo: "Recuperados pelo follow-up", valor: podeVer(papel, "receita") ? `${inteiro(voltaram)} contatos | ${reais(recuperado)}` : `${inteiro(voltaram)} contatos` },
  ];
  return (
    <Painel titulo="Atendimento & qualificação (I.A + Madu)" sub="Tempo de resposta conta só o horário comercial, a partir do repasse da I.A. Follow-up e tempo de resposta: todos os canais.">
      <dl>
        {itens.map((i) => (
          <div key={i.rotulo} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line/60 py-2.5 last:border-0">
            <dt className="text-sm text-espresso">{i.rotulo}</dt>
            <dd className={`num text-sm font-semibold ${i.tom ?? "text-espresso"}`}>{i.valor}</dd>
          </div>
        ))}
      </dl>
    </Painel>
  );
}

function MotivosPerda({ d }: { d: DadosDashboard }) {
  const motivos = [...d.motivosPerda].filter((m) => m.qtd > 0).sort((a, b) => b.qtd - a.qtd);
  const total = motivos.reduce((s, m) => s + m.qtd, 0);
  return (
    <Painel titulo="Motivos de perda" sub="Campo obrigatório ao marcar o lead como Perdido. Todos os canais.">
      {d.indisponiveis.includes("motivosPerda") ? (
        <Pendente>O motivo de perda é um campo do card no CRM, e a API do SalesWork ainda não envia campos personalizados.</Pendente>
      ) : total === 0 ? (
        <Vazio>Nenhum lead perdido no período.</Vazio>
      ) : (
        <ul className="space-y-3">
          {motivos.map((m) => (
            <LinhaBarra
              key={m.motivo}
              rotulo={m.motivo}
              fracao={m.qtd / motivos[0].qtd}
              valor={<><strong>{pct(m.qtd / total)}</strong> <span className="text-muted">({inteiro(m.qtd)})</span></>}
            />
          ))}
        </ul>
      )}
    </Painel>
  );
}

type Coluna = "nome" | "investimento" | "leads" | "qualificados" | "cplq" | "protocolos" | "receita" | "roas";

function Campanhas({ linhas }: { linhas: LinhaOrigem[] }) {
  const [ordem, setOrdem] = useState<{ col: Coluna; desc: boolean }>({ col: "receita", desc: true });
  const pago = soPago(linhas);
  const rows = pago
    .map((l) => ({ nome: l.nome, id: l.id, ...metricasCampanha(l) }))
    .sort((a, b) => {
      if (ordem.col === "nome") return (ordem.desc ? -1 : 1) * a.nome.localeCompare(b.nome, "pt-BR");
      const x = a[ordem.col];
      const y = b[ordem.col];
      // indicador sem base ("—") fica sempre no fim, em qualquer direção
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      return ordem.desc ? y - x : x - y;
    });
  const total = metricasCampanha(somar(pago));
  const cols: { col: Coluna; rotulo: string }[] = [
    { col: "nome", rotulo: "Campanha" },
    { col: "investimento", rotulo: "Invest." },
    { col: "leads", rotulo: "Leads" },
    { col: "qualificados", rotulo: "Qualif." },
    { col: "cplq", rotulo: "CPLQ" },
    { col: "protocolos", rotulo: "Protocolos" },
    { col: "receita", rotulo: "Receita" },
    { col: "roas", rotulo: "ROAS" },
  ];
  const celulas = (r: ReturnType<typeof metricasCampanha>) => (
    <>
      <td className={tdNum}>{reaisCentavos(r.investimento)}</td>
      <td className={tdNum}>{inteiro(r.leads)}</td>
      <td className={tdNum}>{inteiro(r.qualificados)}</td>
      <td className={tdNum}>{reaisCentavos(r.cplq)}</td>
      <td className={tdNum}>{inteiro(r.protocolos)}</td>
      <td className={tdNum}>{reais(r.receita)}</td>
      <td className={tdNum}>{vezes(r.roas)}</td>
    </>
  );
  return (
    <Painel titulo="Receita por campanha de tráfego pago" sub="Clique no título da coluna para ordenar. O total bate com a linha Pago da receita por origem.">
      {pago.length === 0 ? (
        <Vazio>O filtro atual não inclui tráfego pago.</Vazio>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                {cols.map((c) => {
                  const ativa = ordem.col === c.col;
                  return (
                    <th key={c.col} scope="col" className={`${c.col === "nome" ? th : thNum} !py-0`} aria-sort={ativa ? (ordem.desc ? "descending" : "ascending") : "none"}>
                      <button type="button" className="min-h-11 whitespace-nowrap uppercase tracking-[0.06em]" onClick={() => setOrdem({ col: c.col, desc: ativa ? !ordem.desc : c.col !== "nome" })}>
                        {c.rotulo} <span aria-hidden="true">{ativa ? (ordem.desc ? "↓" : "↑") : "⇅"}</span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line/60">
                  <td className={td}>{r.nome}</td>
                  {celulas(r)}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-champagne-light/40 font-bold">
                <td className={td}>Total</td>
                {celulas(total)}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Painel>
  );
}

export function VisaoGeral({ d, linhas, anteriores, comparar, papel, metas }: Props) {
  return (
    <div className="space-y-4">
      <h2 className={tituloAba}>Visão geral</h2>
      <KpiCards linhas={linhas} anteriores={anteriores} comparar={comparar} papel={papel} metaCplq={metas.cplq} tendencia={d.tendenciaLeads} semFaltas={d.indisponiveis.includes("faltas")} />
      <div className="grid gap-4 2xl:grid-cols-[1.55fr_1fr]">
        <div className="min-w-0 space-y-4">
          <SpiralFunnel totais={somar(linhas)} papel={papel} />
          {podeVer(papel, "campanhas") && <Campanhas linhas={linhas} />}
        </div>
        <div className="min-w-0 space-y-4">
          <ReceitaPorOrigem linhas={linhas} papel={papel} />
          <Atendimento d={d} linhas={linhas} papel={papel} metaResposta={metas.respostaMin} />
          <MotivosPerda d={d} />
        </div>
      </div>
    </div>
  );
}
