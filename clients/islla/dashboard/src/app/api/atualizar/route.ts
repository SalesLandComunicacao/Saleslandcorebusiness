import { ErroSaleswork } from "@/lib/saleswork/cliente";
import { acessoAtual, erro, recusa } from "@/lib/servidor/acesso";
import { pedirAtualizacao } from "@/lib/servidor/dados";

export const dynamic = "force-dynamic";

export async function POST() {
  const recusado = recusa(await acessoAtual());
  if (recusado) return recusado;
  try {
    await pedirAtualizacao();
    return Response.json({ ok: true });
  } catch (e) {
    return erro(502, e instanceof ErroSaleswork ? e.codigo : "erro_interno", e instanceof ErroSaleswork ? e.message : "Não foi possível pedir a atualização.");
  }
}
