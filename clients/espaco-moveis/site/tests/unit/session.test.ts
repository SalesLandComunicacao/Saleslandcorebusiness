import { describe, it, expect } from 'vitest';
import { createSession, verifySession, MAX_AGE } from '@/lib/auth/session';

const K = 'chave-de-teste';

describe('sessão do painel', () => {
  it('aceita um cookie válido', () => {
    expect(verifySession(createSession('fernando', 1000, K), 2000, K)).toEqual({ u: 'fernando' });
  });
  it('recusa cookie adulterado', () => {
    const t = createSession('fernando', 1000, K);
    const [p, s] = t.split('.');
    const falso = Buffer.from(JSON.stringify({ u: 'admin', exp: 9999999999 })).toString('base64url');
    expect(verifySession(`${falso}.${s}`, 2000, K)).toBeNull();
    expect(verifySession(`${p}.${s.slice(0, -2)}xx`, 2000, K)).toBeNull();
  });
  it('recusa cookie vencido, vazio ou assinado com outra chave', () => {
    const t = createSession('fernando', 0, K);
    expect(verifySession(t, (MAX_AGE + 1) * 1000, K)).toBeNull();
    expect(verifySession('', 0, K)).toBeNull();
    expect(verifySession(undefined, 0, K)).toBeNull();
    expect(verifySession(t, 1000, 'outra')).toBeNull();
  });
});
