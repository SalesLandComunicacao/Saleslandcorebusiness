"use client";

import { useMemo, useState } from "react";
import { Cursos } from "@/components/Cursos";
import { Financeiro } from "@/components/Financeiro";
import { Header } from "@/components/Header";
import { Pacientes } from "@/components/Pacientes";
import { VisaoGeral } from "@/components/VisaoGeral";
import { Watermarks } from "@/components/Watermarks";
import { somar } from "@/lib/metrics";
import { podeVer } from "@/lib/permissoes";
import { CUSTOS_FIXOS_PADRAO, linhasDoPeriodo, METAS_PADRAO, PERIODOS, type ChavePeriodo } from "@/lib/mock";
import type { Aba, Custo, FiltroCanal, Metas, Papel } from "@/lib/types";

const hora = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Fortaleza" });

export default function Dashboard() {
  const [aba, setAba] = useState<Aba>("visao");
  const [periodo, setPeriodo] = useState<ChavePeriodo>("30d");
  const [comparar, setComparar] = useState(true);
  const [canal, setCanal] = useState<FiltroCanal>("todos");
  const [papel, setPapel] = useState<Papel>("admin");
  const [custos, setCustos] = useState<Custo[]>(CUSTOS_FIXOS_PADRAO);
  const [metas, setMetas] = useState<Metas>(METAS_PADRAO);
  const [atualizadoAs, setAtualizadoAs] = useState("11:51");

  const dados = useMemo(() => {
    const { atual, anterior, fator } = linhasDoPeriodo(periodo);
    const filtrar = (l: typeof atual) => (canal === "todos" ? l : l.filter((x) => x.canal === canal));
    const linhas = filtrar(atual);
    const todos = somar(atual).leads;
    // As listas auxiliares da Visão Geral não têm canal; acompanham a fatia de leads do filtro.
    const fatorCanal = todos === 0 ? 0 : fator * (somar(linhas).leads / todos);
    const dias = PERIODOS.find((p) => p.chave === periodo)!.dias;
    return { dias, linhas, linhasTodas: atual, anteriores: filtrar(anterior), fator, fatorCanal, totaisTodos: somar(atual) };
  }, [periodo, canal]);

  // Quem não é admin nunca fica na aba Financeiro, mesmo que ela estivesse aberta ao trocar de perfil.
  const abaVisivel: Aba = aba === "financeiro" && !podeVer(papel, "abaFinanceiro") ? "visao" : aba;

  return (
    <>
      <Watermarks />
      <Header
        aba={abaVisivel}
        setAba={setAba}
        periodo={periodo}
        setPeriodo={setPeriodo}
        comparar={comparar}
        setComparar={setComparar}
        mostrarComparar={abaVisivel === "visao"}
        mostrarCanal={abaVisivel === "visao" || abaVisivel === "financeiro"}
        canal={canal}
        setCanal={setCanal}
        papel={papel}
        setPapel={setPapel}
        atualizadoAs={atualizadoAs}
        onAtualizar={() => setAtualizadoAs(hora())}
      />
      <main className="relative z-10 mx-auto max-w-[1500px] px-4 py-6 md:px-8">
        {abaVisivel === "visao" && <VisaoGeral linhas={dados.linhas} anteriores={dados.anteriores} fator={dados.fatorCanal} comparar={comparar} papel={papel} metas={metas} />}
        {abaVisivel === "pacientes" && <Pacientes totais={dados.totaisTodos} fator={dados.fator} papel={papel} />}
        {abaVisivel === "cursos" && <Cursos fator={dados.fator} papel={papel} />}
        {abaVisivel === "financeiro" && <Financeiro linhas={dados.linhas} linhasTodas={dados.linhasTodas} dias={dados.dias} custos={custos} setCustos={setCustos} metas={metas} setMetas={setMetas} />}
        <footer className="mt-10 border-t border-line pt-4 text-xs text-muted">
          Dados de demonstração: nenhum número desta tela é real. A troca de perfil em “Ver como” só demonstra o que cada pessoa enxerga; o bloqueio de verdade é feito no servidor do Saleswork. Front de referência · Sales Land.
        </footer>
      </main>
    </>
  );
}
