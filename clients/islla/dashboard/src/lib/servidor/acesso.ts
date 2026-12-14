import { cookies } from "next/headers";
import type { Papel } from "../types";
import { chaveDoSaleswork } from "./dados";
import { COOKIE_SESSAO, lerSessao, senhasDoAmbiente, senhasInformadas } from "./sessao";

export type Acesso =
  /** Demonstração sem senhas: qualquer um vê, e o perfil é escolhido na tela. */
  | { tipo: "aberto" }
  | { tipo: "logado"; papel: Papel }
  | { tipo: "sem-login" }
  /** Há chave do SalesWork, ou senhas incompletas, sem o acesso por senha estar válido: nada é servido. */
  | { tipo: "mal-configurado" };

export async function acessoAtual(): Promise<Acesso> {
  const senhas = senhasDoAmbiente();
  if (!senhas) return chaveDoSaleswork() || senhasInformadas() ? { tipo: "mal-configurado" } : { tipo: "aberto" };
  const papel = lerSessao((await cookies()).get(COOKIE_SESSAO)?.value, senhas);
  return papel ? { tipo: "logado", papel } : { tipo: "sem-login" };
}

export const erro = (status: number, codigo: string, mensagem: string) => Response.json({ erro: { codigo, mensagem } }, { status });

export function recusa(a: Acesso): Response | null {
  if (a.tipo === "sem-login") return erro(401, "sem_login", "Entre com a sua senha.");
  if (a.tipo === "mal-configurado") return erro(503, "sem_senhas", "Acesso mal configurado: defina DASH_SENHA_ADMIN e DASH_SENHA_EQUIPE (diferentes entre si, com 12 caracteres ou mais) e, se não houver SALESWORK_CHAVE, também DASH_SEGREDO_SESSAO.");
  return null;
}

/** Recusa POST vindo de outro site (CSRF): quando o navegador manda Origin, ele tem de ser o próprio host. */
export function outraOrigem(pedido: Request): Response | null {
  const origem = pedido.headers.get("origin");
  if (!origem) return null;
  const host = pedido.headers.get("x-forwarded-host") ?? pedido.headers.get("host");
  let mesmo = false;
  try {
    mesmo = new URL(origem).host === host;
  } catch {
    mesmo = false;
  }
  return mesmo ? null : erro(403, "origem_invalida", "Pedido recusado.");
}
