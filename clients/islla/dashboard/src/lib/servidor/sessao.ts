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

type Ambiente = Record<string, string | undefined>;

/** Alguém tentou configurar o acesso por senha (mesmo que de forma incompleta). */
export const senhasInformadas = (env: Ambiente = process.env) => Boolean(env.DASH_SENHA_ADMIN?.trim() || env.DASH_SENHA_EQUIPE?.trim());

/**
 * As duas senhas, diferentes entre si e com pelo menos 12 caracteres, mais um segredo para assinar
 * a sessão (DASH_SEGREDO_SESSAO ou a chave do SalesWork). Faltando algo, o acesso conta como mal
 * configurado e nada é servido.
 */
export function senhasDoAmbiente(env: Ambiente = process.env): Senhas | null {
  const admin = env.DASH_SENHA_ADMIN?.trim();
  const equipe = env.DASH_SENHA_EQUIPE?.trim();
  const segredo = env.DASH_SEGREDO_SESSAO?.trim() || env.SALESWORK_CHAVE?.trim();
  if (!admin || !equipe || !segredo || admin === equipe || admin.length < TAMANHO_MINIMO_SENHA || equipe.length < TAMANHO_MINIMO_SENHA) return null;
  return { admin, equipe, segredo };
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
const MAX_TENTATIVAS = 5;
const JANELA_MS = 15 * 60_000;
const tentativas = new Map<string, { n: number; ultima: number }>();

/**
 * Conta a tentativa e diz se ela pode seguir. Chamar ANTES de qualquer espera, para que pedidos
 * simultâneos não passem todos pela checagem. O bloqueio dura 15 minutos a partir da última tentativa.
 */
export function tentarLogin(origem: string, agora: number = Date.now()): boolean {
  // Mapa cheio: sai só o que já venceu. Bloqueio em vigor nunca é apagado por excesso de origens.
  if (tentativas.size > 5000) for (const [o, v] of tentativas) if (agora - v.ultima >= JANELA_MS) tentativas.delete(o);
  const t = tentativas.get(origem);
  // Ainda cheio só com bloqueios e contagens em vigor: origem nova é recusada, o mapa não cresce.
  if (!t && tentativas.size > 5000) return false;
  const n = t && agora - t.ultima < JANELA_MS ? t.n + 1 : 1;
  tentativas.set(origem, { n, ultima: agora });
  return n <= MAX_TENTATIVAS;
}

/**
 * Login certo devolve a tentativa, mas não apaga os erros anteriores: quem tem a senha da equipe
 * não consegue zerar o contador para seguir testando a senha do admin.
 */
export function loginCerto(origem: string): void {
  const t = tentativas.get(origem);
  if (t) t.n = Math.max(t.n - 1, 0);
}
