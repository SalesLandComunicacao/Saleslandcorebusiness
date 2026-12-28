import { describe, it, expect, afterEach, vi } from 'vitest';
import { indexavel } from '@/lib/seo/meta';

afterEach(() => vi.unstubAllEnvs());

describe('indexação', () => {
  it('produção na Vercel sem a variável do Go-Live não é indexável', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(indexavel()).toBe(false);
  });
  it('produção com INDEXAVEL=1 é indexável', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('INDEXAVEL', '1');
    expect(indexavel()).toBe(true);
  });
  it('prévia nunca é indexável', () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    vi.stubEnv('INDEXAVEL', '1');
    expect(indexavel()).toBe(false);
  });
});
