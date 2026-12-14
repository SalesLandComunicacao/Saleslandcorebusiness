import { ErroSaleswork } from "@/lib/saleswork/cliente";
import { acessoAtual, erro, outraOrigem, recusa } from "@/lib/servidor/acesso";
import { pedirAtualizacao } from "@/lib/servidor/dados";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(pedido: Request) {
  const acesso = await acessoAtual();
  const recusado = outraOrigem(pedido) ?? recusa(acesso);
  if (recusado) return recusado;
  const admin = acesso.tipo !== "logado" || acesso.papel === "admin";
  try {
    return Response.json({ ok: true, concluida: await pedirAtualizacao() });
  } catch (e) {
    if (!(e instanceof ErroSaleswork)) console.error("Falha ao pedir a atualização", e);
    return erro(502, e instanceof ErroSaleswork ? e.codigo : "erro_interno", e instanceof ErroSaleswork && admin ? e.message : "Não foi possível pedir a atualização.");
  }
}
