import { cookies } from "next/headers";
import { outraOrigem } from "@/lib/servidor/acesso";
import { COOKIE_SESSAO } from "@/lib/servidor/sessao";

export const dynamic = "force-dynamic";

export async function POST(pedido: Request) {
  const recusado = outraOrigem(pedido);
  if (recusado) return recusado;
  (await cookies()).delete(COOKIE_SESSAO);
  return Response.json({ ok: true });
}
