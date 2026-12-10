import { ehChavePeriodo } from "@/lib/periodos";
import { recortarPorPapel } from "@/lib/recorte";
import { ErroSaleswork } from "@/lib/saleswork/cliente";
import { acessoAtual, erro, recusa } from "@/lib/servidor/acesso";
import { carregarDados } from "@/lib/servidor/dados";
import type { DadosDashboard, Papel } from "@/lib/types";

export const dynamic = "force-dynamic";

export type RespostaDados = {
  dados: DadosDashboard;
  /** Perfil com que os dados foram recortados. */
  papel: Papel;
  /** Perfil de quem está vendo: só o admin (ou a demonstração aberta) pode usar "Ver como". */
  podeTrocarPapel: boolean;
  /** Há sessão aberta: mostra o botão Sair. */
  logado: boolean;
};

export async function GET(pedido: Request) {
  const acesso = await acessoAtual();
  const recusado = recusa(acesso);
  if (recusado) return recusado;

  const url = new URL(pedido.url);
  const periodo = url.searchParams.get("periodo") ?? "30d";
  if (!ehChavePeriodo(periodo)) return erro(400, "periodo_invalido", "Período desconhecido.");

  const proprio: Papel = acesso.tipo === "logado" ? acesso.papel : "admin";
  // "Ver como" só rebaixa: o admin pode ver como atendimento, nunca o contrário.
  const papel: Papel = proprio === "admin" && url.searchParams.get("verComo") === "atendimento" ? "atendimento" : proprio;

  // Mesmo com erro, a tela precisa saber que há sessão aberta, para oferecer o botão Sair.
  const falha = (status: number, codigo: string, mensagem: string) => Response.json({ erro: { codigo, mensagem }, logado: acesso.tipo === "logado" }, { status });
  try {
    const dados = recortarPorPapel(await carregarDados(periodo), papel);
    const corpo: RespostaDados = { dados, papel, podeTrocarPapel: proprio === "admin", logado: acesso.tipo === "logado" };
    return Response.json(corpo, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    if (e instanceof ErroSaleswork) {
      // Chave errada ou revogada é problema de configuração, não do usuário: não vira pedido de login.
      const status = e.status === 401 || e.status === 403 ? 502 : e.status >= 400 && e.status < 600 ? e.status : 502;
      // A mensagem da API é só para o admin (mesma regra dos avisos em recorte.ts).
      return falha(status, e.codigo, papel === "admin" ? e.message : "Não foi possível ler os dados agora. Avise a administração.");
    }
    console.error("Falha ao montar os dados do dashboard", e);
    return falha(500, "erro_interno", "Não foi possível montar os dados agora.");
  }
}
