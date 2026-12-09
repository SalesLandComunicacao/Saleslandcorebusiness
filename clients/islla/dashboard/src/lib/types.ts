// Contrato de dados do dashboard. O Saleswork deve entregar estas mesmas formas.
// A lista completa do que cada tela consome está em `DadosDashboard`, no fim do arquivo.
//
// REGRA DE CONTAGEM DO FUNIL (coorte): cada linha conta as oportunidades que ENTRARAM EM RECEPÇÃO
// no período. Os campos de etapa dizem quantas dessas chegaram àquela etapa OU A UMA POSTERIOR,
// até o momento da consulta. Quem pula uma etapa conta nas etapas puladas. Assim o funil é sempre
// decrescente e nenhuma passagem passa de 100%. Receita e orçamento seguem a mesma coorte.
// (Alternativa, se o Ives preferir "o que aconteceu no período": contar por evento de entrada
// em cada etapa. Nesse caso as passagens podem passar de 100% e o funil precisa de outro desenho.)

export type Canal = "pago" | "organico";
export type Papel = "admin" | "atendimento";
export type Aba = "visao" | "pacientes" | "cursos" | "financeiro";

/** Linha bruta: uma campanha (pago) ou uma origem (orgânico) no período. */
export type LinhaOrigem = {
  id: string;
  nome: string;
  canal: Canal;
  /** Investimento em anúncio (R$). Sempre 0 no orgânico. */
  investimento: number;
  /** Oportunidades que entraram em Recepção no período (alunas ficam no pipeline Cursos). */
  leads: number;
  /** Chegaram a Atendimento I.A: responderam à primeira mensagem da I.A. */
  atendimentoIA: number;
  /** Chegaram a Qualificado: a I.A repassou para a atendente. */
  qualificados: number;
  negociacao: number;
  agendados: number;
  confirmados: number;
  compareceram: number;
  /** Agendamentos com data passada e status no-show. Cancelados e remarcados não contam. */
  faltas: number;
  /** Chegaram à etapa Paciente (receberam orçamento) ou a Protocolo fechado. */
  orcados: number;
  protocolos: number;
  /** Receita dos protocolos fechados (R$). */
  receitaProtocolos: number;
  /** Consultas de R$ 250 pagas e não abatidas em procedimento. */
  consultasPagas: number;
  /** Soma dos orçamentos ainda abertos (R$), só das oportunidades desta linha (não é o estoque total). */
  orcamentoAberto: number;
};

export type Totais = Omit<LinhaOrigem, "id" | "nome" | "canal">;

export type NoFunil = {
  chave: keyof Totais;
  rotulo: string;
  qtd: number;
  /** Passagem a partir do nó anterior (0 a 1). `null` no primeiro nó ou sem base. */
  taxa: number | null;
  /** Valor em R$. Só existe em Orçados e Protocolos. */
  valor: number | null;
};

export type Gargalo = { de: string; para: string; taxa: number; indice: number };

export type StatusMeta = "ok" | "limite" | "acima";

export type CicloRenovacao = "Botox 120d" | "Preenchimento/Full Face 180d" | "Tecnologias 180d";

/**
 * Item da carteira de renovação. Entra só o ÚLTIMO procedimento de cada paciente em cada ciclo;
 * quem já renovou sai (o novo procedimento reinicia o ciclo). Sugestão: descartar vencidos há mais
 * de 180 dias, que deixam de ser renovação e viram reativação.
 */
export type PacienteCiclo = {
  /** Id do contato no CRM: identifica o paciente e monta o link para o card. */
  contatoId: string;
  nome: string;
  ciclo: CicloRenovacao;
  procedimento: string;
  /** Data do procedimento, ISO (aaaa-mm-dd). */
  data: string;
};

export type FaixaRenovacao = "vencido" | "30" | "60" | "90";

export type FiltroCanal = "todos" | Canal;
export type Metas = { cplq: number; respostaMin: number };
export type Custo = { descricao: string; valor: number };

// ----- Demais formas consumidas pelas telas -----

/** Atendimento humano no período. O tempo de resposta conta só o horário comercial, do repasse da I.A à 1ª mensagem de um usuário. */
export type Atendimento = {
  respostaMediaMin: number;
  respostaMedianaMin: number;
  /** Agendamentos feitos por quem não é a atendente principal (ex.: a Dra.). */
  agendadosPorOutros: number;
};

/** Leads que estavam em uma etapa do Follow-up, responderam e voltaram para Qualificado. */
export type FollowupEtapa = { etapa: string; voltaram: number; fecharam: number; receita: number };
export type MotivoPerda = { motivo: string; qtd: number };
/** `procurados` vem do campo "procedimento de interesse"; `fechados` e `receita`, do procedimento fechado. */
export type ProcedimentoResumo = { nome: string; procurados: number; fechados: number; receita: number };
export type QueixaResumo = { queixa: string; leads: number; fechados: number };
export type PrimeiraVezResumo = { grupo: string; leads: number; fechados: number };
/** Não depende do período: é a fotografia da base de pacientes. */
export type Retencao = { ciclosVencidos: number; renovaram: number; ltvMedio: number; pacientesAtivos: number; comDoisOuMais: number };
export type PacienteModelo = { contatos: number; agendados: number; proximoCurso: string };
export type CursosResumo = {
  funil: { etapa: string; qtd: number }[];
  porCurso: { curso: string; matriculas: number; receita: number }[];
  origens: { origem: string; leads: number }[];
  cicloMedioDias: number;
};
export type ReceitaMes = { mes: string; valor: number };

/**
 * Tudo o que o dashboard precisa para um período. Neste front de demonstração cada parte vem de
 * `src/lib/mock.ts`; no Saleswork, de uma consulta por período (e por canal, onde indicado).
 */
export type DadosDashboard = {
  /** Uma linha por campanha (pago) e por origem (orgânico). Base dos cards, funil, origens, campanhas e Financeiro. */
  linhas: LinhaOrigem[];
  /** As mesmas linhas para o período imediatamente anterior, de mesmo tamanho. Usadas em "vs ant.". */
  linhasAnteriores: LinhaOrigem[];
  /** Leads captados por dia no período, para o minigráfico do card. */
  tendenciaLeads: number[];
  atendimento: Atendimento;
  followup: FollowupEtapa[];
  motivosPerda: MotivoPerda[];
  procedimentos: ProcedimentoResumo[];
  queixas: QueixaResumo[];
  primeiraVez: PrimeiraVezResumo[];
  carteira: PacienteCiclo[];
  retencao: Retencao;
  pacienteModelo: PacienteModelo;
  cursos: CursosResumo;
  /** Últimos 12 meses, todos os canais. O mês corrente é parcial. */
  receitaMensal: ReceitaMes[];
  /** Soma dos custos fixos do(s) mês(es) do período, já rateada pelos dias. */
  custosFixos: Custo[];
  metas: Metas;
};
