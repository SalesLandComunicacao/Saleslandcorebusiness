// Períodos do seletor e seus intervalos de datas (aaaa-mm-dd, America/Fortaleza, inclusivos nas duas pontas).

export type ChavePeriodo = "hoje" | "7d" | "14d" | "30d" | "mes" | "mesPassado" | "90d";
export type Intervalo = { inicio: string; fim: string; dias: number };

export const PERIODOS: { chave: ChavePeriodo; rotulo: string }[] = [
  { chave: "hoje", rotulo: "Hoje" },
  { chave: "7d", rotulo: "7 dias" },
  { chave: "14d", rotulo: "14 dias" },
  { chave: "30d", rotulo: "30 dias" },
  { chave: "mes", rotulo: "Este mês" },
  { chave: "mesPassado", rotulo: "Mês passado" },
  { chave: "90d", rotulo: "90 dias" },
];

const CORRIDOS: Partial<Record<ChavePeriodo, number>> = { hoje: 1, "7d": 7, "14d": 14, "30d": 30, "90d": 90 };
const DIA = 86_400_000;
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

export const ehChavePeriodo = (v: unknown): v is ChavePeriodo => PERIODOS.some((p) => p.chave === v);
export const somarDias = (d: string, n: number) => iso(ms(d) + n * DIA);
export const diasEntre = (inicio: string, fim: string) => Math.round((ms(fim) - ms(inicio)) / DIA) + 1;
const intervalo = (inicio: string, fim: string): Intervalo => ({ inicio, fim, dias: diasEntre(inicio, fim) });
const primeiroDoMes = (d: string) => `${d.slice(0, 8)}01`;

export function hojeEmFortaleza(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza" }).format(agora);
}

/** Data local (Fortaleza e Brasília, UTC-3, sem horário de verão) de um instante ISO em UTC. */
export const diaLocal = (isoUtc: string) => iso(Date.parse(isoUtc) - 3 * 3_600_000);

export function intervaloDoPeriodo(chave: ChavePeriodo, hoje: string): Intervalo {
  const n = CORRIDOS[chave];
  if (n) return intervalo(somarDias(hoje, -(n - 1)), hoje);
  if (chave === "mes") return intervalo(primeiroDoMes(hoje), hoje);
  const fim = somarDias(primeiroDoMes(hoje), -1);
  return intervalo(primeiroDoMes(fim), fim);
}

/**
 * Período de comparação: corridos → os N dias imediatamente anteriores; "Este mês" → os mesmos dias
 * do mês anterior; "Mês passado" → o mês de calendário anterior a ele, inteiro.
 */
export function intervaloAnterior(chave: ChavePeriodo, atual: Intervalo): Intervalo {
  const fimMesAnterior = somarDias(atual.inicio, -1);
  if (CORRIDOS[chave]) return intervalo(somarDias(fimMesAnterior, -(atual.dias - 1)), fimMesAnterior);
  const inicio = primeiroDoMes(fimMesAnterior);
  if (chave === "mesPassado") return intervalo(inicio, fimMesAnterior);
  const fim = somarDias(inicio, atual.dias - 1);
  return intervalo(inicio, fim > fimMesAnterior ? fimMesAnterior : fim);
}

const br = (d: string) => d.split("-").reverse().join("/");
export const intervaloBR = (i: Pick<Intervalo, "inicio" | "fim">) => (i.inicio === i.fim ? br(i.inicio) : `${br(i.inicio)} até ${br(i.fim)}`);
