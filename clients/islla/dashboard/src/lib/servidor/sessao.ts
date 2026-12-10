import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Papel } from "../types";

// Acesso por senha, uma por perfil (variáveis DASH_SENHA_ADMIN e DASH_SENHA_EQUIPE).
// A sessão é um cookie assinado com HMAC; trocar qualquer senha derruba as sessões abertas.

export const COOKIE_SESSAO = "islla_sessao";
export const DURACAO_SESSAO_S = 7 * 24 * 3600;

export type Senhas = { admin: string; equipe: string };

export function senhasDoAmbiente(env: Record<string, string | undefined> = process.env): Senhas | null {
  const admin = env.DASH_SENHA_ADMIN?.trim();
  const equipe = env.DASH_SENHA_EQUIPE?.trim();
  return admin && equipe && admin !== equipe ? { admin, equipe } : null;
}

const sha = (s: string) => createHash("sha256").update(s).digest();
const igual = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));
const assinatura = (corpo: string, s: Senhas) => createHmac("sha256", sha(`${s.admin}\n${s.equipe}`)).update(corpo).digest("hex");

export function papelDaSenha(senha: string, s: Senhas): Papel | null {
  // Compara com as duas sempre, para o tempo de resposta não dizer qual quase acertou.
  const admin = igual(senha, s.admin);
  const equipe = igual(senha, s.equipe);
  return admin ? "admin" : equipe ? "atendimento" : null;
}

export function criarSessao(papel: Papel, s: Senhas, agora: number = Date.now()): string {
  const corpo = `${papel}.${Math.floor(agora / 1000) + DURACAO_SESSAO_S}`;
  return `${corpo}.${assinatura(corpo, s)}`;
}

export function lerSessao(valor: string | undefined, s: Senhas, agora: number = Date.now()): Papel | null {
  if (!valor) return null;
  const [papel, expira, assinado, ...resto] = valor.split(".");
  if (resto.length || !assinado || (papel !== "admin" && papel !== "atendimento")) return null;
  if (!igual(assinado, assinatura(`${papel}.${expira}`, s))) return null;
  return Number(expira) * 1000 > agora ? papel : null;
}
