import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { produtosIniciais } from '@/lib/store/seed';

const arquivo = path.resolve(import.meta.dirname, '../../data/carga.json');

describe('carga inicial', () => {
  it('data/carga.json está em dia com o seed (gere com GERAR_CARGA=1 npm test)', () => {
    const esperado = JSON.stringify(produtosIniciais(), null, 2) + '\n';
    if (process.env.GERAR_CARGA === '1') fs.writeFileSync(arquivo, esperado);
    expect(fs.readFileSync(arquivo, 'utf8')).toBe(esperado);
  });
});
