import type { DadosDashboard, Papel } from "./types";

/**
 * O que o perfil Atendimento não pode receber: valores em dinheiro (investimento, receita, orçamento,
 * LTV, custos, meta de CPLQ) nem os avisos de operação. Roda no servidor, antes de a resposta sair; esconder na tela não basta.
 */
export function recortarPorPapel(d: DadosDashboard, papel: Papel): DadosDashboard {
  if (papel === "admin") return d;
  const semDinheiro = <T extends DadosDashboard["linhas"][number]>(l: T): T => ({ ...l, investimento: 0, receitaProtocolos: 0, consultasPagas: 0, orcamentoAberto: 0 });
  return {
    ...d,
    linhas: d.linhas.map(semDinheiro),
    linhasAnteriores: d.linhasAnteriores.map(semDinheiro),
    followup: d.followup.map((f) => ({ ...f, receita: 0 })),
    procedimentos: d.procedimentos.map((p) => ({ ...p, receita: 0 })),
    retencao: d.retencao && { ...d.retencao, ltvMedio: null },
    cursos: { ...d.cursos, porCurso: d.cursos.porCurso.map((c) => ({ ...c, receita: 0 })) },
    receitaMensal: [],
    custosFixos: [],
    metas: { ...d.metas, cplq: 0 },
    // Os avisos falam da estrutura do CRM e trazem mensagens da API: só para o admin.
    avisos: [],
  };
}
