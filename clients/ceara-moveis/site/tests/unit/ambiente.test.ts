import { describe, it, expect, afterEach, vi } from 'vitest';
import { devLiberado } from '@/lib/ambiente';
import { createSession, verifySession, checkCredentials } from '@/lib/auth/session';

afterEach(() => vi.unstubAllEnvs());

describe('padrões de desenvolvimento', () => {
  it('valem em teste e em dev', () => {
    expect(devLiberado()).toBe(true);
  });
  it('não valem em build de produção fora da Vercel, a não ser com CATALOGO_LOCAL=1', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(devLiberado()).toBe(false);
    expect(checkCredentials('daniel', 'ceara123')).toBe(false);
    expect(() => createSession('daniel')).toThrow(/SESSION_SECRET/);
    vi.stubEnv('CATALOGO_LOCAL', '1');
    expect(devLiberado()).toBe(true);
  });
  it('nunca valem na Vercel, mesmo com a flag', () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    vi.stubEnv('CATALOGO_LOCAL', '1');
    expect(devLiberado()).toBe(false);
    expect(checkCredentials('daniel', 'ceara123')).toBe(false);
  });
});

describe('sessão ligada à senha e ao usuário atuais', () => {
  it('trocar PAINEL_PASS derruba as sessões abertas', () => {
    vi.stubEnv('SESSION_SECRET', 'x'.repeat(40));
    vi.stubEnv('PAINEL_USER', 'daniel');
    vi.stubEnv('PAINEL_PASS', 'senha-antiga');
    const t = createSession('daniel');
    expect(verifySession(t)).toEqual({ u: 'daniel' });
    vi.stubEnv('PAINEL_PASS', 'senha-nova');
    expect(verifySession(t)).toBeNull();
  });
  it('trocar PAINEL_USER derruba as sessões do usuário antigo', () => {
    vi.stubEnv('SESSION_SECRET', 'x'.repeat(40));
    vi.stubEnv('PAINEL_USER', 'daniel');
    vi.stubEnv('PAINEL_PASS', 's');
    const t = createSession('daniel');
    vi.stubEnv('PAINEL_USER', 'outro');
    expect(verifySession(t)).toBeNull();
  });
  it('SESSION_SECRET curto é recusado', () => {
    vi.stubEnv('SESSION_SECRET', 'curto');
    expect(() => createSession('daniel')).toThrow(/32/);
  });
});
