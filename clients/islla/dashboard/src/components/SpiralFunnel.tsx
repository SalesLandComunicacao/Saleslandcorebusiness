"use client";

import { useId, useState } from "react";
import { inteiro, pct, reaisCompacto } from "@/lib/format";
import { BASE_MINIMA_GARGALO, gargalo, LIMITE_GARGALO, montarFunil } from "@/lib/metrics";
import { podeVer } from "@/lib/permissoes";
import { nosDaEspiral, trechosDaEspiral, type ConfigEspiral } from "@/lib/spiral";
import type { Papel, Totais } from "@/lib/types";
import { botaoSecundario, Painel, td, tdNum, th, thNum, Vazio } from "./ui";

// viewBox estreito de propósito: o texto ocupa mais da largura e continua legível no iPad em pé.
// Cada lado reserva ~275 unidades para os rótulos.
const L = 880;
const A = 640;
const CFG: ConfigEspiral = { cx: L / 2, topo: 70, altura: 500, raioTopo: 130, raioBase: 8, achatamento: 0.22 };

export function SpiralFunnel({ totais, papel }: { totais: Totais; papel: Papel }) {
  const [tabela, setTabela] = useState(false);
  const uid = useId();
  const nos = montarFunil(totais);
  const temBase = nos.some((n, i) => i > 0 && nos[i - 1].qtd >= BASE_MINIMA_GARGALO);
  const g = gargalo(nos);
  const verValor = podeVer(papel, "pipeline");
  const pos = nosDaEspiral(nos.length, CFG);
  const trechos = trechosDaEspiral(nos.length, CFG);
  const espessura = (t: number) => 13 - t * 8;
  const semDados = totais.leads === 0;

  const linha2 = (i: number) => {
    const n = nos[i];
    const partes = [inteiro(n.qtd)];
    if (verValor && n.valor !== null) partes.push(reaisCompacto(n.valor));
    if (n.taxa !== null) partes.push(pct(n.taxa));
    return partes.join(" · ");
  };

  return (
    <Painel
      titulo={`Funil de atendimento · ${nos.length} etapas`}
      sub="Da primeira mensagem ao protocolo fechado. O percentual de cada etapa é quanto avançou a partir da etapa anterior."
      acao={
        <button type="button" onClick={() => setTabela(!tabela)} className={botaoSecundario}>
          {tabela ? "Ver espiral" : "Ver como tabela"}
        </button>
      }
    >
      {semDados ? (
        <Vazio>Ainda não há leads neste período.</Vazio>
      ) : (
        <>
          {g ? (
            <p className="mb-3 rounded-xl border border-dashed border-amber bg-amber-bg px-4 py-2.5 text-sm text-espresso">
              <strong className="text-amber-text">⚠ Gargalo crítico:</strong> o lead trava entre <strong>{g.de}</strong> e <strong>{g.para}</strong>. Só {pct(g.taxa)} avançam.
            </p>
          ) : (
            <p className="mb-3 rounded-xl border border-dashed border-line bg-white/50 px-4 py-2.5 text-sm text-muted">
              {temBase
                ? `Nenhum gargalo: todas as passagens com base suficiente estão em ${pct(LIMITE_GARGALO)} ou mais.`
                : `Dados insuficientes para apontar um gargalo (mínimo de ${BASE_MINIMA_GARGALO} oportunidades por etapa).`}
            </p>
          )}

          {tabela ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse">
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className={th}>Etapa</th>
                    <th scope="col" className={thNum}>Quantidade</th>
                    <th scope="col" className={thNum}>Passagem</th>
                    {verValor && <th scope="col" className={thNum}>Valor</th>}
                  </tr>
                </thead>
                <tbody>
                  {nos.map((n, i) => (
                    <tr key={n.chave} className={`border-b border-line/60 ${g?.indice === i ? "bg-amber-bg" : ""}`}>
                      <th scope="row" className={`${td} text-left font-normal`}>{i + 1}. {n.rotulo}</th>
                      <td className={tdNum}>{inteiro(n.qtd)}</td>
                      <td className={tdNum}>{pct(n.taxa)}</td>
                      {verValor && <td className={tdNum}>{reaisCompacto(n.valor)}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <svg viewBox={`0 0 ${L} ${A}`} className="mx-auto w-full max-w-[880px]" role="img" aria-label={`Funil em espiral com ${nos.length} etapas: ${nos.map((n) => `${n.rotulo} ${inteiro(n.qtd)}`).join(", ")}`}>
              <defs>
                <linearGradient id={`${uid}fita`} x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#E8D5C4" />
                  <stop offset="0.45" stopColor="#C9A27E" />
                  <stop offset="1" stopColor="#5A4334" />
                </linearGradient>
                <linearGradient id={`${uid}fundo`} x1="0" x2="1">
                  <stop offset="0" stopColor="#6B5142" />
                  <stop offset="1" stopColor="#2A211C" />
                </linearGradient>
                <filter id={`${uid}brilho`} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" />
                </filter>
              </defs>

              {/* fundo da hélice primeiro, frente por cima */}
              {[false, true].map((frente) =>
                trechos
                  .filter((t) => t.frente === frente)
                  .map((t) => {
                    const critico = g?.indice === t.passagem;
                    return (
                      <g key={t.d} fill="none" strokeLinecap="round">
                        {critico && <path d={t.d} stroke="#E8A23D" strokeWidth={espessura(t.t) + 12} opacity="0.5" filter={`url(#${uid}brilho)`} className="pulso" />}
                        <path d={t.d} stroke={critico ? "#D9963A" : frente ? `url(#${uid}fita)` : `url(#${uid}fundo)`} strokeWidth={espessura(t.t)} opacity={frente ? 1 : 0.85} />
                                                <path d={t.d} stroke="#FFF6EA" strokeWidth="1.6" opacity={frente ? 0.75 : 0.3} className="fluxo" />
                      </g>
                    );
                  }),
              )}

              {pos.map((p, i) => {
                const esquerda = p.lado === "esquerda";
                const xRotulo = esquerda ? CFG.cx - CFG.raioTopo - 34 : CFG.cx + CFG.raioTopo + 34;
                const critico = g?.indice === i;
                return (
                  <g key={nos[i].chave}>
                    <line x1={p.x} y1={p.y} x2={xRotulo + (esquerda ? 8 : -8)} y2={p.y} stroke="#C9A27E" strokeWidth="1" />
                    <circle cx={p.x} cy={p.y} r="6" fill={critico ? "#B9741F" : "#2A211C"} stroke="#F5F0E8" strokeWidth="2" />
                    <text x={xRotulo} y={p.y - 3} textAnchor={esquerda ? "end" : "start"} fontSize="19" fontWeight="700" fill="#2A211C">
                      {i + 1}. {nos[i].rotulo}
                    </text>
                    <text x={xRotulo} y={p.y + 17} textAnchor={esquerda ? "end" : "start"} fontSize="15.5" fill="#6B5D52" style={{ fontVariantNumeric: "tabular-nums" }}>
                      {linha2(i)}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </>
      )}
    </Painel>
  );
}
