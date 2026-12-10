import { dadosDoPeriodo } from "../mock";
import { hojeEmFortaleza, intervaloAnterior, intervaloDoPeriodo, somarDias, type ChavePeriodo } from "../periodos";
import { ErroSaleswork, sw, swTudo } from "../saleswork/cliente";
import { analisar, cursosDoIntervalo, followupDoIntervalo, linhasDoIntervalo, protocolosSemValor, tendenciaDeLeads } from "../saleswork/mapear";
import type { SwEvento, SwMes, SwMetaLinha, SwOportunidade, SwPipeline } from "../saleswork/tipos";
import type { DadosDashboard, Indisponivel, ReceitaMes } from "../types";

/** Metas iniciais do modo real. CPLQ de R$ 30 definido pelo Ives em 09/12; o admin ajusta na aba Financeiro. */
const METAS_INICIAIS = { cplq: 30, respostaMin: 5 };

const SEM_DADO_NA_API: Indisponivel[] = ["faltas", "consultasPagas", "atendimento", "motivosPerda", "procedimentos", "queixas", "carteira", "retencao", "pacienteModelo", "cursosPorCurso"];

export const chaveDoSaleswork = () => process.env.SALESWORK_CHAVE?.trim() || null;

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const mesCurto = (m: string) => {
  const n = /^\d{4}-(\d{2})/.exec(m);
  return n ? (MESES[Number(n[1]) - 1] ?? m) : m;
};

async function doSaleswork(chave: string, periodo: ChavePeriodo): Promise<DadosDashboard> {
  const hoje = hojeEmFortaleza();
  const atual = intervaloDoPeriodo(periodo, hoje);
  const anterior = intervaloAnterior(periodo, atual);
  const avisos: string[] = [];
  const indisponiveis = [...SEM_DADO_NA_API];
  // Um pedido só cobre os dois períodos e o pós-venda dos leads (que é sempre criado depois do lead).
  // A janela recua pelo menos 90 dias: quem volta do follow-up no período pode ter entrado bem antes,
  // e sem a oportunidade dele não dá para saber se fechou.
  const recuo = somarDias(atual.inicio, -90);
  const janela = { de: recuo < anterior.inicio ? recuo : anterior.inicio, ate: hoje };

  const meta = async (i: { inicio: string; fim: string }) => (await sw<{ dados: SwMetaLinha[] }>(chave, "/meta", { de: i.inicio, ate: i.fim, nivel: "campanha", agrupar: "total" })).dados;
  const [pipelines, oportunidades, historico, metas, resumo] = await Promise.all([
    sw<{ dados: SwPipeline[] }>(chave, "/pipelines"),
    swTudo<SwOportunidade>(chave, "/oportunidades", { ...janela, base: "criacao" }, 1000),
    swTudo<SwEvento>(chave, "/historico-etapas", janela, 2000),
    Promise.all([meta(atual), meta(anterior)]).catch((e: unknown) => {
      avisos.push(`Investimento da Meta indisponível (${e instanceof ErroSaleswork ? e.message : "erro de rede"}): CPLQ, ROAS e ROI ficam sem base.`);
      return [[], []] as SwMetaLinha[][];
    }),
    // base=movimento: a série mensal deve seguir a data do fechamento, não a da criação do lead.
    sw<{ resumo?: { trend?: SwMes[] } }>(chave, "/resumo", { de: somarDias(hoje, -364), ate: hoje, base: "movimento" }).catch(() => null),
  ]);
  // A lista vem do mais recente para o mais antigo: um registro novo entre duas páginas repete o
  // último da página anterior. Registros sem data válida são descartados.
  const unicos = <T,>(itens: T[], id: (i: T) => string, data: (i: T) => string) => {
    const vistos = new Set<string>();
    return itens.filter((i) => !Number.isNaN(Date.parse(data(i))) && !vistos.has(id(i)) && vistos.add(id(i)));
  };
  const ops = unicos(oportunidades.dados, (o) => o.id, (o) => o.criadaEm);
  const eventos = unicos(historico.dados, (e) => `${e.oportunidadeId}|${e.ocorreuEm}|${e.etapaId}`, (e) => e.ocorreuEm);
  if (oportunidades.cortado || historico.cortado) avisos.push("O período tem mais registros do que o limite de leitura: os números podem estar incompletos.");

  const analise = analisar(pipelines.dados, ops, eventos);
  avisos.push(...analise.estrutura.avisos);
  const semValor = protocolosSemValor(analise, atual);
  if (semValor > 0) avisos.push(`${semValor} protocolo(s) fechado(s) no período estão sem valor na oportunidade: a receita deles não entra. O valor precisa estar no campo de valor da oportunidade, no Pós-venda.`);
  const tendencia: ReceitaMes[] = (resumo?.resumo?.trend ?? []).slice(-12).map((m) => ({ mes: mesCurto(m.month), valor: m.value ?? 0 }));
  if (tendencia.length === 0) indisponiveis.push("receitaMensal");

  return {
    fonte: "saleswork",
    indisponiveis,
    avisos,
    atualizadoEm: oportunidades.atualizadoEm ?? new Date().toISOString(),
    dataReferencia: hoje,
    linhas: linhasDoIntervalo(analise, atual, metas[0]),
    linhasAnteriores: linhasDoIntervalo(analise, anterior, metas[1]),
    tendenciaLeads: tendenciaDeLeads(analise, atual),
    atendimento: { respostaMediaMin: null, respostaMedianaMin: null, agendadosPorOutros: 0 },
    followup: followupDoIntervalo(analise, eventos, atual),
    motivosPerda: [],
    procedimentos: [],
    queixas: [],
    primeiraVez: [],
    carteira: [],
    retencao: null,
    pacienteModelo: null,
    cursos: cursosDoIntervalo(analise, ops, atual),
    receitaMensal: tendencia,
    custosFixos: [],
    ...atual,
    metas: METAS_INICIAIS,
  };
}

// A API é atualizada a cada 10 minutos e aceita 120 pedidos por minuto: guardar por 5 minutos evita
// repetir os mesmos pedidos a cada troca de aba ou de perfil.
const VALIDADE_MS = 5 * 60_000;
const guardados = new Map<string, { em: number; dados: Promise<DadosDashboard> }>();

export const esquecerDados = () => guardados.clear();

/** Dados completos do período (perfil admin). Quem chama recorta pelo perfil antes de responder. */
export function carregarDados(periodo: ChavePeriodo): Promise<DadosDashboard> {
  const chave = chaveDoSaleswork();
  if (!chave) return Promise.resolve(dadosDoPeriodo(periodo));
  const id = `${periodo}|${hojeEmFortaleza()}`;
  const guardado = guardados.get(id);
  if (guardado && Date.now() - guardado.em < VALIDADE_MS) return guardado.dados;
  const dados = doSaleswork(chave, periodo);
  guardados.set(id, { em: Date.now(), dados });
  // Só apaga se ainda for esta a entrada guardada (um Atualizar pode ter posto outra no lugar).
  dados.catch(() => guardados.get(id)?.dados === dados && guardados.delete(id));
  return dados;
}

const INTERVALO_ATUALIZAR_MS = 60_000;
let ultimaAtualizacao = 0;

type Situacao = { sincronizacao?: { concluidaEm?: string | null; rodando?: boolean } };
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Pede ao SalesWork uma coleta nova do GHL e da Meta e acompanha até ela terminar (até ~45 s).
 * Devolve `true` quando os dados novos já estão disponíveis. No máximo uma coleta por minuto:
 * cliques repetidos não gastam a cota da chave.
 */
export async function pedirAtualizacao(agora: number = Date.now(), pausaMs = 5000): Promise<boolean> {
  const chave = chaveDoSaleswork();
  if (!chave) return true;
  if (agora - ultimaAtualizacao < INTERVALO_ATUALIZAR_MS) return true;
  const antes = (await sw<Situacao>(chave, "/status")).sincronizacao?.concluidaEm ?? null;
  await sw(chave, "/atualizar", {}, "POST");
  ultimaAtualizacao = agora;
  for (let i = 0; i < 9; i++) {
    await espera(pausaMs);
    const s = (await sw<Situacao>(chave, "/status")).sincronizacao;
    if (s && !s.rodando && s.concluidaEm && s.concluidaEm !== antes) {
      esquecerDados();
      return true;
    }
  }
  // A coleta segue no SalesWork; o que está guardado vence sozinho em até 5 minutos.
  return false;
}

