// Cliente HTTP da API de dados do SalesWork. Só roda no servidor: a chave nunca vai ao navegador.

const OFICIAL = "https://saleswork.online/api/v1/dados";
// SALESWORK_URL aponta para uma API simulada em teste local. Só vale para localhost: a chave nunca
// é enviada a outro endereço, mesmo que a variável seja definida por engano em produção.
const teste = process.env.SALESWORK_URL?.trim();
const BASE = teste && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(teste) ? teste : OFICIAL;

export class ErroSaleswork extends Error {
  constructor(public status: number, public codigo: string, mensagem: string) {
    super(mensagem);
  }
}

type Parametros = Record<string, string | number | undefined>;

export async function sw<T>(chave: string, caminho: string, parametros: Parametros = {}, metodo: "GET" | "POST" = "GET", limiteMs = 20_000): Promise<T> {
  const url = new URL(BASE + caminho);
  for (const [k, v] of Object.entries(parametros)) if (v !== undefined) url.searchParams.set(k, String(v));
  let resposta: Response;
  try {
    resposta = await fetch(url, { method: metodo, headers: { Authorization: `Bearer ${chave}`, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(limiteMs) });
  } catch {
    throw new ErroSaleswork(502, "sem_resposta", "O SalesWork não respondeu. Tente de novo em instantes.");
  }
  const corpo = (await resposta.json().catch(() => null)) as { ok?: boolean; erro?: { codigo?: string; mensagem?: string } } | null;
  if (!resposta.ok || !corpo || corpo.ok === false) {
    throw new ErroSaleswork(resposta.status, corpo?.erro?.codigo ?? "erro_desconhecido", corpo?.erro?.mensagem ?? `O SalesWork respondeu ${resposta.status}.`);
  }
  return corpo as T;
}

type Paginada<T> = { dados: T[]; paginacao: { totalPaginas: number }; atualizadoEm?: string };

/** Percorre todas as páginas. `maxPaginas` protege o limite de 120 pedidos por minuto. */
export async function swTudo<T>(chave: string, caminho: string, parametros: Parametros, porPagina: number, maxPaginas = 25): Promise<{ dados: T[]; atualizadoEm?: string; cortado: boolean }> {
  const dados: T[] = [];
  let atualizadoEm: string | undefined;
  let total = 1;
  for (let pagina = 1; pagina <= total && pagina <= maxPaginas; pagina++) {
    const r = await sw<Paginada<T>>(chave, caminho, { ...parametros, pagina, porPagina });
    dados.push(...r.dados);
    total = r.paginacao?.totalPaginas ?? 1;
    atualizadoEm ??= r.atualizadoEm;
  }
  return { dados, atualizadoEm, cortado: total > maxPaginas };
}
