// Contrato de dados do dashboard. O Saleswork deve entregar estas mesmas formas.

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
  leads: number;
  atendimentoIA: number;
  qualificados: number;
  negociacao: number;
  agendados: number;
  confirmados: number;
  compareceram: number;
  /** Agendamentos com data passada e status no-show. */
  faltas: number;
  orcados: number;
  protocolos: number;
  /** Receita dos protocolos fechados (R$). */
  receitaProtocolos: number;
  /** Consultas de R$ 250 pagas e não abatidas em procedimento. */
  consultasPagas: number;
  /** Soma dos orçamentos ainda abertos (R$). */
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

export type PacienteCiclo = {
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
