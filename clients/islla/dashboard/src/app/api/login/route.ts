import { cookies } from "next/headers";
import { erro, outraOrigem } from "@/lib/servidor/acesso";
import { COOKIE_SESSAO, criarSessao, DURACAO_SESSAO_S, limparFalhasDeLogin, loginBloqueado, papelDaSenha, registrarFalhaDeLogin, senhasDoAmbiente } from "@/lib/servidor/sessao";

export const dynamic = "force-dynamic";

export async function POST(pedido: Request) {
  const recusado = outraOrigem(pedido);
  if (recusado) return recusado;
  const senhas = senhasDoAmbiente();
  if (!senhas) return erro(503, "sem_senhas", "O acesso por senha não está configurado.");
  const origem = pedido.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecida";
  if (loginBloqueado(origem)) return erro(429, "muitas_tentativas", "Muitas tentativas. Aguarde 15 minutos e tente de novo.");
  const corpo = (await pedido.json().catch(() => null)) as { senha?: unknown } | null;
  const papel = typeof corpo?.senha === "string" ? papelDaSenha(corpo.senha, senhas) : null;
  if (!papel) {
    registrarFalhaDeLogin(origem);
    await new Promise((r) => setTimeout(r, 800));
    return erro(401, "senha_incorreta", "Senha incorreta.");
  }
  limparFalhasDeLogin(origem);
  (await cookies()).set(COOKIE_SESSAO, criarSessao(papel, senhas), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO_SESSAO_S,
  });
  return Response.json({ ok: true, papel });
}
