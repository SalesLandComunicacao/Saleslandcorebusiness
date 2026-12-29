import { describe, it, expect } from 'vitest';
import { tentarLogin, MAX_FALHAS } from '@/lib/auth/limite';
import { createMemoryStore } from '@/lib/store/memory';

const errada = () => false;
const certa = () => true;

describe('limite de tentativas de login', () => {
  it('testa no máximo MAX_FALHAS senhas por IP; depois bloqueia até a senha certa', async () => {
    const s = createMemoryStore();
    let conferidas = 0;
    const conta = () => { conferidas++; return false; };
    for (let i = 0; i < MAX_FALHAS; i++) expect(await tentarLogin(s, 'ip', conta)).toBe('incorreto');
    expect(await tentarLogin(s, 'ip', conta)).toBe('bloqueado');
    expect(await tentarLogin(s, 'ip', certa)).toBe('bloqueado');
    expect(conferidas).toBe(MAX_FALHAS);
  });
  it('rajada em paralelo não passa do limite', async () => {
    const s = createMemoryStore();
    let conferidas = 0;
    const conta = () => { conferidas++; return false; };
    await Promise.all(Array.from({ length: 20 }, () => tentarLogin(s, 'ip', conta)));
    // Cada chamada grava antes de contar: na rajada, as senhas conferidas nunca passam do limite.
    expect(conferidas).toBeLessThanOrEqual(MAX_FALHAS);
  });
  it('senha certa zera as falhas do IP e não afeta os outros', async () => {
    const s = createMemoryStore();
    for (let i = 0; i < MAX_FALHAS - 1; i++) await tentarLogin(s, 'a', errada);
    expect(await tentarLogin(s, 'a', certa)).toBe('ok');
    expect(await s.countRecentFailures('a', 15)).toBe(0);
    for (let i = 0; i < MAX_FALHAS; i++) expect(await tentarLogin(s, 'a', errada)).toBe('incorreto');
    expect(await tentarLogin(s, 'b', certa)).toBe('ok');
  });
});
