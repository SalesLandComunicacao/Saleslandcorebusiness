"use client";

import { useEffect, useMemo, useState } from "react";
import { Cursos } from "@/components/Cursos";
import { Financeiro } from "@/components/Financeiro";
import { Header } from "@/components/Header";
import { Login } from "@/components/Login";
import { Pacientes } from "@/components/Pacientes";
import { VisaoGeral } from "@/components/VisaoGeral";
import { Watermarks } from "@/components/Watermarks";
import { intervaloBR, type ChavePeriodo } from "@/lib/periodos";
import { podeVer } from "@/lib/permissoes";
import type { Aba, Custo, FiltroCanal, Metas, Papel } from "@/lib/types";
import type { RespostaDados } from "./api/dados/route";

type Falha = { status: number; codigo: string; mensagem: string; logado: boolean };
type Resultado = { pedido: string; resposta?: RespostaDados; falha?: Falha };
type Ajustes = { custos?: Custo[]; metas?: Metas };

const hora = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Fortaleza" });

// Metas e custos fixos não existem na API do SalesWork: o admin ajusta aqui e o navegador guarda.
const CHAVE_AJUSTES = "islla-dashboard:ajustes";
function lerAjustes(): Ajustes {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(CHAVE_AJUSTES) ?? "{}") as Ajustes;
  } catch {
    return {};
  }
}

export default function Dashboard() {
  const [aba, setAba] = useState<Aba>("visao");
  const [periodo, setPeriodo] = useState<ChavePeriodo>("30d");
  const [comparar, setComparar] = useState(true);
  const [canal, setCanal] = useState<FiltroCanal>("todos");
  const [verComo, setVerComo] = useState<Papel>("admin");
  const [versao, setVersao] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  // Recado do botão Atualizar: vale só para a carga de dados que ele mesmo disparou.
  const [nota, setNota] = useState<{ texto: string; versao: number } | null>(null);
  const [ajustes, setAjustes] = useState<Ajustes>(lerAjustes);

  const pedido = `${periodo}|${verComo}|${versao}`;
  useEffect(() => {
    let ativo = true;
    fetch(`/api/dados?periodo=${periodo}&verComo=${verComo}`, { cache: "no-store" })
      .then(async (r) => {
        const corpo = await r.json().catch(() => null);
        if (!ativo) return;
        if (r.ok && corpo?.dados) setResultado({ pedido, resposta: corpo as RespostaDados });
        else setResultado({ pedido, falha: { status: r.status, codigo: corpo?.erro?.codigo ?? "erro", mensagem: corpo?.erro?.mensagem ?? "Não foi possível carregar os dados.", logado: corpo?.logado === true } });
      })
      .catch(() => ativo && setResultado({ pedido, falha: { status: 0, codigo: "sem_conexao", mensagem: "Sem conexão com o servidor.", logado: false } }));
    return () => {
      ativo = false;
    };
  }, [pedido, periodo, verComo]);

  // Enquanto o pedido novo não volta, a tela mantém os dados anteriores, esmaecidos.
  const [ultima, setUltima] = useState<RespostaDados | null>(null);
  if (resultado?.resposta && resultado.resposta !== ultima) setUltima(resultado.resposta);
  const carregando = resultado?.pedido !== pedido;
  const falha = carregando ? undefined : resultado?.falha;
  const resposta = falha ? null : ultima;
  const d = resposta?.dados;

  const linhas = useMemo(() => (d ? (canal === "todos" ? d.linhas : d.linhas.filter((l) => l.canal === canal)) : []), [d, canal]);
  const anteriores = useMemo(() => (d ? (canal === "todos" ? d.linhasAnteriores : d.linhasAnteriores.filter((l) => l.canal === canal)) : []), [d, canal]);

  const recarregar = () => setVersao((v) => v + 1);

  // Os ajustes do admin não ficam no aparelho quando a sessão acaba ou quando entra outro perfil.
  const semSessao = falha?.status === 401;
  const outroPerfil = resposta ? resposta.logado && !resposta.podeTrocarPapel : false;
  useEffect(() => {
    if (!semSessao && !outroPerfil) return;
    try {
      window.localStorage.removeItem(CHAVE_AJUSTES);
    } catch {
      // sem armazenamento, não há o que apagar
    }
  }, [semSessao, outroPerfil]);

  if (semSessao) {
    // Sem sessão, nada do que estava na tela continua valendo (pode ser de outro perfil).
    if (ultima) setUltima(null);
    return (<><Watermarks /><Login onEntrar={() => { setAjustes({}); recarregar(); }} /></>);
  }

  const papel: Papel = resposta?.papel ?? "atendimento";
  // Os ajustes guardados são do admin: outro perfil não os lê nem os grava.
  const meus = papel === "admin" ? ajustes : {};
  const metas = meus.metas ?? d?.metas ?? { cplq: 0, respostaMin: 0 };
  const custos = meus.custos ?? d?.custosFixos ?? [];
  const guardar = (novo: Ajustes) => {
    if (papel !== "admin") return;
    const tudo = { ...ajustes, ...novo };
    setAjustes(tudo);
    try {
      window.localStorage.setItem(CHAVE_AJUSTES, JSON.stringify(tudo));
    } catch {
      // navegador sem armazenamento: o ajuste vale só nesta sessão
    }
  };

  async function atualizar() {
    setAtualizando(true);
    setNota(null);
    let texto: string | null = null;
    try {
      const r = await fetch("/api/atualizar", { method: "POST" });
      const corpo = (await r.json().catch(() => null)) as { concluida?: boolean; erro?: { mensagem?: string } } | null;
      if (r.status === 401) texto = null;
      else if (!r.ok) texto = corpo?.erro?.mensagem ?? "Não foi possível pedir a atualização. Tente de novo em um minuto.";
      else if (corpo?.concluida === false) texto = "A coleta ainda está em andamento no SalesWork. Os números novos aparecem em alguns minutos.";
    } catch {
      texto = "Sem conexão com o servidor.";
    } finally {
      setAtualizando(false);
      if (texto) setNota({ texto, versao: versao + 1 });
      recarregar();
    }
  }

  async function sair() {
    const r = await fetch("/api/logout", { method: "POST" }).catch(() => null);
    if (!r || !r.ok) {
      // Sem rede ou com recusa do servidor a sessão continua aberta: nada é apagado e a tela avisa.
      setNota({ texto: r ? "Não foi possível sair agora. Tente de novo." : "Sem conexão: a sessão continua aberta neste aparelho. Tente sair de novo quando a conexão voltar.", versao });
      return;
    }
    // Custos e metas não ficam no aparelho depois de sair (ele pode ser dividido com a equipe).
    try {
      window.localStorage.removeItem(CHAVE_AJUSTES);
    } catch {
      // sem armazenamento, não há o que apagar
    }
    setAjustes({});
    setResultado(null);
    setUltima(null);
    recarregar();
  }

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
        setPapel={setVerComo}
        podeTrocarPapel={resposta?.podeTrocarPapel ?? false}
        intervalo={d ? intervaloBR(d) : "…"}
        fonte={d?.fonte ?? null}
        atualizadoAs={d ? hora(d.atualizadoEm) : "…"}
        atualizando={atualizando}
        onAtualizar={atualizar}
        onSair={resposta?.logado || falha?.logado ? sair : undefined}
      />
      <main className="relative z-10 mx-auto max-w-[1500px] px-4 py-6 md:px-8" aria-busy={carregando}>
        {falha && (
          <div role="alert" className="rounded-2xl border border-neg/40 bg-white/70 p-5 text-sm text-espresso">
            <p className="font-semibold">Não foi possível carregar os dados.</p>
            <p className="mt-1">{falha.mensagem}</p>
            <button type="button" onClick={recarregar} className="mt-3 min-h-11 rounded-lg bg-espresso px-4 text-sm font-semibold text-champagne-light">Tentar de novo</button>
          </div>
        )}
        {nota?.versao === versao && <p role="status" className="mb-4 rounded-2xl border border-line bg-white/70 p-4 text-sm text-espresso">{nota.texto}</p>}
        {!d && !falha && <p role="status" className="py-16 text-center text-sm text-muted">Carregando…</p>}
        {d && (
          <div className={carregando ? "opacity-60 transition-opacity" : "transition-opacity"}>
            {d.avisos.length > 0 && podeVer(papel, "abaFinanceiro") && (
              <ul className="mb-4 space-y-1 rounded-2xl border border-dashed border-champagne bg-champagne-light/30 p-4 text-sm text-espresso">
                {d.avisos.map((a) => <li key={a}>⚠ {a}</li>)}
              </ul>
            )}
            {abaVisivel === "visao" && <VisaoGeral d={d} linhas={linhas} anteriores={anteriores} comparar={comparar} papel={papel} metas={metas} />}
            {abaVisivel === "pacientes" && <Pacientes d={d} papel={papel} />}
            {abaVisivel === "cursos" && <Cursos d={d} papel={papel} />}
            {abaVisivel === "financeiro" && (
              <Financeiro linhas={linhas} linhasTodas={d.linhas} periodo={d} meses={d.receitaMensal} custos={custos} setCustos={(c) => guardar({ custos: c })} metas={metas} setMetas={(m) => guardar({ metas: m })} />
            )}
          </div>
        )}
        <footer className="mt-10 border-t border-line pt-4 text-xs text-muted">
          {d?.fonte === "saleswork"
            ? "Dados do CRM e da Meta, lidos pelo SalesWork a cada 10 minutos. Metas e custos fixos ficam salvos neste navegador até a sessão terminar."
            : "Dados de demonstração: nenhum número desta tela é real. A troca de perfil em “Ver como” mostra o que cada pessoa enxerga."}{" "}
          Sales Land.
        </footer>
      </main>
    </>
  );
}
