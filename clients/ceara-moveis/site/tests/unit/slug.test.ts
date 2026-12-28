import { describe, it, expect } from 'vitest';
import { slugify, slugUnico } from '@/lib/slug';

describe('slugify', () => {
  it('remove acentos e pontuação', () => {
    expect(slugify('Armário Sicília')).toBe('armario-sicilia');
    expect(slugify("Painel Evo Tv 55'")).toBe('painel-evo-tv-55');
    expect(slugify('Mesa Granito c/ 4 Cadeiras Tubular')).toBe('mesa-granito-c-4-cadeiras-tubular');
    expect(slugify('  Cômoda   Nalu — 8 gavetas ')).toBe('comoda-nalu-8-gavetas');
  });
  it('nunca devolve vazio', () => {
    expect(slugify("'''")).toBe('movel');
  });
});

describe('slugUnico', () => {
  it('acrescenta sufixo quando o slug já existe', () => {
    const usados = new Set(['mesa-granito']);
    expect(slugUnico('Mesa Granito', usados)).toBe('mesa-granito-2');
    usados.add('mesa-granito-2');
    expect(slugUnico('Mesa Granito', usados)).toBe('mesa-granito-3');
  });
  it('mantém o slug quando está livre', () => {
    expect(slugUnico('Sofá Novo', new Set())).toBe('sofa-novo');
  });
});
