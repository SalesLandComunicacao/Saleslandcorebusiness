import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { produtosIniciais } from '@/lib/store/seed';

const ARQ = new URL('../../data/carga.json', import.meta.url);

describe('carga inicial do banco', () => {
  it('data/carga.json está em dia com o seed (gere com GERAR_CARGA=1 npm test)', () => {
    const esperado = JSON.stringify(produtosIniciais(), null, 1) + '\n';
    if (process.env.GERAR_CARGA === '1') fs.writeFileSync(ARQ, esperado);
    expect(fs.readFileSync(ARQ, 'utf8')).toBe(esperado);
  });
});
