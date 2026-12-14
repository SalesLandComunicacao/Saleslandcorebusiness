// Contrato de dados do dashboard: o que as telas consomem, venha do modo demonstração (`mock.ts`)
// ou da API de dados do SalesWork (`saleswork/mapear.ts`). A lista completa está em `DadosDashboard`.
//
// REGRA DE CONTAGEM DO FUNIL (coorte): cada linha conta os leads CRIADOS no período (oportunidades
// que entraram pelo Atendimento). Os campos de etapa dizem quantas dessas chegaram àquela etapa OU A UMA POSTERIOR,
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
  /** Leads criados no período: oportunidades que entraram pelo Atendimento (alunas ficam no pipeline Cursos). */
  leads: number;
  /** Chegaram a Atendimento I.A: responderam à primeira mensagem da I.A. */
  atendimentoIA: number;
  /** Chegaram a Qualificado: a I.A repassou para a atendente. */
  qualificados: number;
  negociacao: number;
  agendados: number;
  confirmados: number;
  compareceram: number;
  /**
   * Oportunidades desta linha cujo ÚLTIMO agendamento já passou e está como no-show (quem faltou e
   * depois compareceu conta só em `compareceram`). Cancelados e remarcados não contam. É contagem de
   * oportunidades, como os demais campos, e segue a coorte, não a data da falta.
   */
  faltas: number;
  /** Receberam orçamento: estão no Pós-venda com valor preenchido, ou já fecharam protocolo. */
  orcados: number;
  protocolos: number;
  /** Receita dos protocolos fechados (R$). */
  receitaProtocolos: number;
  /** Consultas de R$ 250 pagas e não abatidas em procedimento. */
  consultasPagas: number;
  /**
   * Soma dos orçamentos ainda abertos (R$), só das oportunidades desta linha (não é o estoque total).
   * Orçamento de oportunidade marcada como Perdida não entra.
   */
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
  /** Id do contato no CRM: identifica o paciente e monta o link para o card. O mesmo contato pode aparecer em mais de um ciclo. */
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

/**
 * Atendimento humano, sempre todos os canais.
 * Tempo de resposta: dos repasses da I.A ocorridos no período (por evento), só em horário comercial,
 * do repasse à 1ª mensagem de um usuário. `null` quando não houve repasse no período.
 */
export type Atendimento = {
  respostaMediaMin: number | null;
  respostaMedianaMin: number | null;
  /**
   * Das oportunidades contadas em `linhas.agendados` (mesma coorte), quantas foram agendadas por quem
   * não é a atendente principal (ex.: a Dra.). Nunca passa do total de agendados.
   */
  agendadosPorOutros: number;
};

/**
 * Leads que estavam em uma etapa do Follow-up, responderam e voltaram para o Atendimento NO PERÍODO
 * (por evento: data da volta; cada lead conta uma vez, na etapa de onde voltou por último). `fecharam` e `receita` são desses que voltaram e fecharam protocolo depois da volta, até o momento da consulta.
 */
export type FollowupEtapa = { etapa: string; voltaram: number; fecharam: number; receita: number };
/** Oportunidades marcadas como Perdidas no período (por evento: data da perda), pelo motivo obrigatório. */
export type MotivoPerda = { motivo: string; qtd: number };
/** `procurados` vem do campo "procedimento de interesse"; `fechados` e `receita`, do procedimento fechado. */
export type ProcedimentoResumo = { nome: string; procurados: number; fechados: number; receita: number };
export type QueixaResumo = { queixa: string; leads: number; fechados: number };
export type PrimeiraVezResumo = { grupo: string; leads: number; fechados: number };
/** Não depende do período: é a fotografia da base de pacientes. */
export type Retencao = {
  /** Ciclos (120/180 dias) que venceram nos últimos 12 meses. */
  ciclosVencidos: number;
  /** Desses, quantos tiveram novo procedimento do mesmo ciclo até 30 dias depois do vencimento. */
  renovaram: number;
  /** Receita de protocolos ÷ pacientes ativos. `null` sem pacientes. */
  ltvMedio: number | null;
  /** Contatos com pelo menos um protocolo fechado nos últimos 24 meses. */
  pacientesAtivos: number;
  /** Dos ativos, quantos têm 2 ou mais protocolos fechados. */
  comDoisOuMais: number;
};
/**
 * Contatos com Tipo de contato = Paciente modelo criados no período (por evento) e quantos já têm
 * agendamento. Eles TAMBÉM entram em `linhas.leads`, pois passam pelo pipeline Atendimento.
 */
export type PacienteModelo = { contatos: number; agendados: number; proximoCurso: string };
/**
 * Pipeline Cursos, por coorte: oportunidades criadas no período que estão ou já estiveram nele, e
 * até onde chegaram. `cicloMedioDias` = média de dias entre a criação da oportunidade e a chegada
 * a Matriculada; `null` sem matrícula.
 */
export type CursosResumo = {
  funil: { etapa: string; qtd: number }[];
  porCurso: { curso: string; matriculas: number; receita: number }[];
  origens: { origem: string; leads: number }[];
  cicloMedioDias: number | null;
};
/**
 * Receita do mês pela DATA DO FECHAMENTO (caixa), não por coorte: mês fechado não muda mais.
 * Por isso, com dado real, a barra de um mês NÃO precisa ser igual ao card "Receita faturada" do mesmo
 * mês (que é por coorte): quem entrou em outubro e fechou em novembro está no card de outubro e na
 * barra de novembro.
 */
export type ReceitaMes = { mes: string; valor: number };

/**
 * Tudo o que o dashboard precisa para um período. No modo demonstração vem de `src/lib/mock.ts`
 * (`dadosDoPeriodo`); com chave configurada, da API do SalesWork (`servidor/dados.ts`).
 *
 * Filtro de canal: só `linhas` e `linhasAnteriores` têm canal, e o front filtra sozinho. Todo o resto
 * vem sempre com todos os canais. Na demonstração, follow-up, motivos de perda e "agendados por outros"
 * da Visão Geral são reduzidos pela fatia de leads do canal só para a tela não se contradizer; se quiser
 * isso com dado real, `followup`, `motivosPerda` e `atendimento` precisam vir também por canal.
 */
/**
 * Blocos que a API de dados do SalesWork v1 ainda não entrega (não há agendamentos nem campos
 * personalizados nela). A tela mostra "ainda não disponível" em vez de zero.
 */
export type Indisponivel =
  | "faltas"
  | "consultasPagas"
  | "atendimento"
  | "motivosPerda"
  | "procedimentos"
  | "queixas"
  | "carteira"
  | "retencao"
  | "pacienteModelo"
  | "cursosPorCurso"
  | "receitaMensal";

export type DadosDashboard = {
  /** De onde vieram os números: dados fictícios ou a API do SalesWork. */
  fonte: "demo" | "saleswork";
  /** Blocos sem dado nesta fonte. Vazio na demonstração. */
  indisponiveis: Indisponivel[];
  /** Avisos para quem opera (ex.: Meta não conectada, pipeline não encontrado). */
  avisos: string[];
  /** Uma linha por campanha (pago) e por origem (orgânico). Base dos cards, funil, origens, campanhas e Financeiro. */
  linhas: LinhaOrigem[];
  /** Horário da última sincronização com o CRM (ISO), mostrado no cabeçalho. */
  atualizadoEm: string;
  /** "Hoje" em America/Fortaleza (aaaa-mm-dd). Base da carteira de renovação. */
  dataReferencia: string;
  /**
   * As mesmas linhas para o período de comparação, usadas em "vs ant.":
   * - períodos corridos (Hoje, 7, 14, 30, 90 dias): os N dias imediatamente anteriores;
   * - "Este mês": os mesmos dias do mês anterior (ex.: 01 a 09/12 contra 01 a 09/11);
   * - "Mês passado": o mês de calendário anterior a ele, inteiro.
   */
  linhasAnteriores: LinhaOrigem[];
  /** Leads captados por dia no período, para o minigráfico do card. Com menos de 2 pontos o gráfico não aparece. */
  tendenciaLeads: number[];
  atendimento: Atendimento;
  followup: FollowupEtapa[];
  motivosPerda: MotivoPerda[];
  procedimentos: ProcedimentoResumo[];
  queixas: QueixaResumo[];
  primeiraVez: PrimeiraVezResumo[];
  carteira: PacienteCiclo[];
  retencao: Retencao | null;
  pacienteModelo: PacienteModelo | null;
  cursos: CursosResumo;
  /** Últimos 12 meses, todos os canais. O mês corrente é parcial. */
  receitaMensal: ReceitaMes[];
  /** Custos fixos MENSAIS, valor cheio, como o admin cadastra. O front rateia pelo período com `custosDoPeriodo`. */
  custosFixos: Custo[];
  /** Primeiro e último dia do período (aaaa-mm-dd, America/Fortaleza) e total de dias corridos. */
  inicio: string;
  fim: string;
  dias: number;
  metas: Metas;
};
