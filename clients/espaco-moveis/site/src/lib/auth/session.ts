import { createHmac, timingSafeEqual, createHash } from 'node:crypto';
import { devLiberado } from '@/lib/ambiente';

export const COOKIE = 'em_painel';
export const MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

const b64u = (b: Buffer | string) => Buffer.from(b).toString('base64url');

const usuarioAtual = () => (process.env.PAINEL_USER || (devLiberado() ? 'fernando' : '')).trim().toLowerCase();
const senhaAtual = () => process.env.PAINEL_PASS || (devLiberado() ? 'espaco123' : '');

function segredoBase(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) {
    if (!devLiberado()) throw new Error('SESSION_SECRET não definido');
    return 'dev-only-secret-not-for-production';
  }
  if (s.length < 32) throw new Error('SESSION_SECRET precisa ter 32 caracteres ou mais');
  return s;
}

/** A chave do cookie inclui a senha atual: trocar PAINEL_PASS encerra todas as sessões abertas. */
function secret(override?: string): string {
  if (override != null) return override;
  return `${segredoBase()}:${createHash('sha256').update(senhaAtual()).digest('hex')}`;
}

function sign(data: string, key: string): string {
  return b64u(createHmac('sha256', key).update(data).digest());
}

export function createSession(user: string, now = Date.now(), key?: string): string {
  const payload = b64u(JSON.stringify({ u: user, exp: Math.floor(now / 1000) + MAX_AGE }));
  return `${payload}.${sign(payload, secret(key))}`;
}

export function verifySession(token: string | undefined | null, now = Date.now(), key?: string): { u: string } | null {
  if (!token || typeof token !== 'string') return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(payload, secret(key)));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { u?: string; exp?: number };
    if (!data.u || typeof data.exp !== 'number' || data.exp * 1000 < now) return null;
    // Fora dos testes com chave própria, a sessão só vale para o usuário configurado hoje.
    if (key == null && data.u !== usuarioAtual()) return null;
    return { u: data.u };
  } catch {
    return null;
  }
}

const sha = (s: string) => createHash('sha256').update(s, 'utf8').digest();

/** Usuário (sem diferenciar maiúsculas) e senha, comparados em tempo constante. Há um par só de desenvolvimento (ver lib/ambiente). */
export function checkCredentials(user: string, pass: string): boolean {
  const U = usuarioAtual();
  const P = senhaAtual();
  if (!U || !P) return false;
  const okU = timingSafeEqual(sha(user.trim().toLowerCase()), sha(U));
  const okP = timingSafeEqual(sha(pass), sha(P));
  return okU && okP;
}

export function hashIp(ip: string): string {
  return createHmac('sha256', segredoBase()).update(ip).digest('hex');
}
