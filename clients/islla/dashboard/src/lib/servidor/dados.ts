import { dadosDoPeriodo } from "../mock";
import { hojeEmFortaleza, intervaloAnterior, intervaloDoPeriodo, somarDias, type ChavePeriodo } from "../periodos";
import { ErroSaleswork, sw, swTudo } from "../saleswork/cliente";
import { analisar, cursosDoIntervalo, followupDoIntervalo, linhasDoIntervalo, tendenciaDeLeads } from "../saleswork/mapear";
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
  const janela = { de: anterior.inicio, ate: hoje };

  const meta = async (i: { inicio: string; fim: string }) => (await sw<{ dados: SwMetaLinha[] }>(chave, "/meta", { de: i.inicio, ate: i.fim, nivel: "campanha", agrupar: "total" })).dados;
  const [pipelines, oportunidades, historico, metas, resumo] = await Promise.all([
    sw<{ dados: SwPipeline[] }>(chave, "/pipelines"),
    swTudo<SwOportunidade>(chave, "/oportunidades", { ...janela, base: "criacao" }, 1000),
    swTudo<SwEvento>(chave, "/historico-etapas", janela, 2000),
    Promise.all([meta(atual), meta(anterior)]).catch((e: unknown) => {
      avisos.push(`Investimento da Meta indisponível (${e instanceof ErroSaleswork ? e.message : "erro de rede"}): CPLQ, ROAS e ROI ficam sem base.`);
      return [[], []] as SwMetaLinha[][];
    }),
    sw<{ resumo: { trend?: SwMes[] } }>(chave, "/resumo", { de: somarDias(hoje, -364), ate: hoje }).catch(() => null),
  ]);
  if (oportunidades.cortado || historico.cortado) avisos.push("O período tem mais registros do que o limite de leitura: os números podem estar incompletos.");

  const analise = analisar(pipelines.dados, oportunidades.dados, historico.dados);
  avisos.push(...analise.estrutura.avisos);
  const tendencia: ReceitaMes[] = (resumo?.resumo.trend ?? []).slice(-12).map((m) => ({ mes: mesCurto(m.month), valor: m.value ?? 0 }));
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
    followup: followupDoIntervalo(analise, historico.dados, atual),
    motivosPerda: [],
    procedimentos: [],
    queixas: [],
    primeiraVez: [],
    carteira: [],
    retencao: null,
    pacienteModelo: null,
    cursos: cursosDoIntervalo(analise, oportunidades.dados, atual),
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
  dados.catch(() => guardados.delete(id));
  return dados;
}

/** Pede ao SalesWork uma coleta nova do GHL e da Meta e descarta o que estava guardado. */
export async function pedirAtualizacao(): Promise<void> {
  const chave = chaveDoSaleswork();
  if (chave) await sw(chave, "/atualizar", {}, "POST");
  esquecerDados();
}

