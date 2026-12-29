import { describe, it, expect, afterEach, vi } from 'vitest';
import { devLiberado, painelLiberado } from '@/lib/ambiente';
import { createSession, verifySession, checkCredentials } from '@/lib/auth/session';

afterEach(() => vi.unstubAllEnvs());

describe('padrões de desenvolvimento', () => {
  it('valem em teste e em dev', () => {
    expect(devLiberado()).toBe(true);
  });
  it('não valem em build de produção fora da Vercel, a não ser com CATALOGO_LOCAL=1', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(devLiberado()).toBe(false);
    expect(checkCredentials('fernando', 'espaco123')).toBe(false);
    expect(() => createSession('fernando')).toThrow(/SESSION_SECRET/);
    vi.stubEnv('CATALOGO_LOCAL', '1');
    expect(devLiberado()).toBe(true);
  });
  it('nunca valem com banco configurado: login e segredo têm de vir das variáveis', () => {
    vi.stubEnv('DATABASE_URL', 'postgres://exemplo');
    expect(devLiberado()).toBe(false);
    expect(checkCredentials('fernando', 'espaco123')).toBe(false);
    expect(() => createSession('fernando')).toThrow(/SESSION_SECRET/);
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('POSTGRES_URL', 'postgres://exemplo');
    expect(devLiberado()).toBe(false);
  });
  it('nunca valem na Vercel, mesmo com a flag', () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    vi.stubEnv('CATALOGO_LOCAL', '1');
    expect(devLiberado()).toBe(false);
    expect(checkCredentials('fernando', 'espaco123')).toBe(false);
  });
});

describe('painel em prévia', () => {
  it('fechado na prévia, salvo liberação explícita; aberto em produção e fora da Vercel', () => {
    expect(painelLiberado()).toBe(true);
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(painelLiberado()).toBe(true);
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(painelLiberado()).toBe(false);
    vi.stubEnv('PAINEL_NA_PREVIA', '1');
    expect(painelLiberado()).toBe(true);
  });
});

describe('sessão ligada à senha e ao usuário atuais', () => {
  it('trocar PAINEL_PASS derruba as sessões abertas', () => {
    vi.stubEnv('SESSION_SECRET', 'x'.repeat(40));
    vi.stubEnv('PAINEL_USER', 'fernando');
    vi.stubEnv('PAINEL_PASS', 'senha-antiga');
    const t = createSession('fernando');
    expect(verifySession(t)).toEqual({ u: 'fernando' });
    vi.stubEnv('PAINEL_PASS', 'senha-nova');
    expect(verifySession(t)).toBeNull();
  });
  it('trocar PAINEL_USER derruba as sessões do usuário antigo', () => {
    vi.stubEnv('SESSION_SECRET', 'x'.repeat(40));
    vi.stubEnv('PAINEL_USER', 'fernando');
    vi.stubEnv('PAINEL_PASS', 's');
    const t = createSession('fernando');
    vi.stubEnv('PAINEL_USER', 'outro');
    expect(verifySession(t)).toBeNull();
  });
  it('SESSION_SECRET curto é recusado', () => {
    vi.stubEnv('SESSION_SECRET', 'curto');
    expect(() => createSession('fernando')).toThrow(/32/);
  });
});
