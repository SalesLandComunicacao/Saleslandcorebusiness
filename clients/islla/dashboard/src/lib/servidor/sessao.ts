import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Papel } from "../types";

// Acesso por senha, uma por perfil (variáveis DASH_SENHA_ADMIN e DASH_SENHA_EQUIPE).
// A sessão é um cookie assinado com HMAC; trocar qualquer senha derruba as sessões abertas.
// A chave da assinatura inclui um segredo que nenhum usuário conhece (DASH_SEGREDO_SESSAO ou, na
// falta dele, a chave do SalesWork): assim quem tem a senha da equipe não consegue testar a senha
// do admin por fora, a partir do próprio cookie.

export const COOKIE_SESSAO = "islla_sessao";
export const DURACAO_SESSAO_S = 7 * 24 * 3600;

export const TAMANHO_MINIMO_SENHA = 12;

export type Senhas = { admin: string; equipe: string; segredo: string };

/** As duas senhas, diferentes entre si e com pelo menos 12 caracteres; senão, o acesso conta como não configurado. */
export function senhasDoAmbiente(env: Record<string, string | undefined> = process.env): Senhas | null {
  const admin = env.DASH_SENHA_ADMIN?.trim();
  const equipe = env.DASH_SENHA_EQUIPE?.trim();
  if (!admin || !equipe || admin === equipe || admin.length < TAMANHO_MINIMO_SENHA || equipe.length < TAMANHO_MINIMO_SENHA) return null;
  return { admin, equipe, segredo: env.DASH_SEGREDO_SESSAO?.trim() || env.SALESWORK_CHAVE?.trim() || "" };
}

const sha = (s: string) => createHash("sha256").update(s).digest();
const igual = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));
const assinatura = (corpo: string, s: Senhas) => createHmac("sha256", sha(`${s.segredo}\n${s.admin}\n${s.equipe}`)).update(corpo).digest("hex");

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

// Limite de tentativas de login por origem. Fica na memória do processo: em ambiente com várias
// instâncias é só a primeira barreira; a regra de rate limit do provedor (ex.: Vercel Firewall em
// /api/login) é a definitiva.
const MAX_FALHAS = 5;
const JANELA_MS = 15 * 60_000;
const falhas = new Map<string, { n: number; desde: number }>();

export function loginBloqueado(origem: string, agora: number = Date.now()): boolean {
  const f = falhas.get(origem);
  if (f && agora - f.desde >= JANELA_MS) falhas.delete(origem);
  return (falhas.get(origem)?.n ?? 0) >= MAX_FALHAS;
}

export function registrarFalhaDeLogin(origem: string, agora: number = Date.now()): void {
  if (falhas.size > 5000) falhas.clear();
  const f = falhas.get(origem);
  if (f && agora - f.desde < JANELA_MS) f.n += 1;
  else falhas.set(origem, { n: 1, desde: agora });
}

export const limparFalhasDeLogin = (origem: string) => void falhas.delete(origem);
