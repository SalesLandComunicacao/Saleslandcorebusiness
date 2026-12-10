import { cookies } from "next/headers";
import { erro } from "@/lib/servidor/acesso";
import { COOKIE_SESSAO, criarSessao, DURACAO_SESSAO_S, papelDaSenha, senhasDoAmbiente } from "@/lib/servidor/sessao";

export const dynamic = "force-dynamic";

export async function POST(pedido: Request) {
  const senhas = senhasDoAmbiente();
  if (!senhas) return erro(503, "sem_senhas", "O acesso por senha não está configurado.");
  const corpo = (await pedido.json().catch(() => null)) as { senha?: unknown } | null;
  const papel = typeof corpo?.senha === "string" ? papelDaSenha(corpo.senha, senhas) : null;
  if (!papel) {
    // Atraso fixo: desestimula tentativa em massa sem depender de armazenamento.
    await new Promise((r) => setTimeout(r, 800));
    return erro(401, "senha_incorreta", "Senha incorreta.");
  }
  (await cookies()).set(COOKIE_SESSAO, criarSessao(papel, senhas), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO_SESSAO_S,
  });
  return Response.json({ ok: true, papel });
}
