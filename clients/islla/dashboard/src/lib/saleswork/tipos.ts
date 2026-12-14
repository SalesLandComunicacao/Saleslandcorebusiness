// Formas devolvidas pela API de dados do SalesWork v1 (https://saleswork.online/docs/api).
// Só os campos que este dashboard usa; a API pode trazer outros, que são ignorados.

export type SwEtapa = { id: string; nome: string; posicao: number };
export type SwPipeline = { id: string; nome: string; etapas: SwEtapa[] };

export type SwOrigem = {
  rotulo: string;
  pago: boolean;
  anuncioId?: string | null;
  anuncioNome?: string | null;
  campanhaId?: string | null;
  campanhaNome?: string | null;
};

export type SwOportunidade = {
  id: string;
  nome: string;
  status: "open" | "won" | "lost" | "abandoned";
  valor: number | null;
  pipelineId: string;
  etapaId: string;
  contatoId: string;
  /** ISO em UTC. */
  criadaEm: string;
  etapaMudouEm: string | null;
  origem: SwOrigem | null;
};

export type SwEvento = {
  oportunidadeId: string;
  pipelineId: string;
  etapaId: string;
  etapaAnteriorId: string | null;
  mudouEtapa: boolean;
  /** ISO em UTC. */
  ocorreuEm: string;
};

/** Linha de GET /meta com nivel=campanha e agrupar=total. */
export type SwMetaLinha = { campanhaId: string; campanhaNome: string; investimento: number };

export type SwMes = { month: string; value: number };
