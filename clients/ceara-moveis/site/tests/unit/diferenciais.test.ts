import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { SITE } from '@/content/site';
import { FAQ } from '@/content/faq';
import { llmsTxt, llmsFullTxt } from '@/lib/seo/llms';
import { produtosIniciais } from '@/lib/store/seed';

const pub = path.resolve(import.meta.dirname, '../../public');

describe('diferenciais da loja', () => {
  it('traz os cinco diferenciais informados pela loja, cada um com título, rótulo curto e texto', () => {
    expect(SITE.diferenciais.map((d) => d.id)).toEqual(['entrega', 'pronta-entrega', 'pagamento', 'parcelas', 'a-vista']);
    for (const d of SITE.diferenciais) {
      expect(d.titulo.length).toBeGreaterThan(5);
      expect(d.curto.length).toBeLessThanOrEqual(28);
      expect(d.texto.endsWith('.')).toBe(true);
    }
  });
  it('a loja tem 26 anos', () => {
    expect(SITE.numeros.anos).toBe(26);
  });
  it('as dúvidas respondem sobre pronta entrega e desconto à vista', () => {
    const t = FAQ.map((f) => `${f.pergunta} ${f.resposta}`).join(' ').toLowerCase();
    expect(t).toContain('pronta entrega');
    expect(t).toContain('desconto');
    expect(t).toContain('à vista');
  });
  it('o llms.txt e o llms-full.txt citam todos os diferenciais', () => {
    const produtos = produtosIniciais();
    for (const t of [llmsTxt(produtos), llmsFullTxt(produtos)]) {
      for (const d of SITE.diferenciais) expect(t, d.id).toContain(d.titulo);
      expect(t).toContain('26 anos');
    }
  });
});

describe('marca', () => {
  it('as versões da logo oficial existem, sem texto dependente de fonte nem recurso externo', () => {
    for (const f of ['logo.svg', 'logo-branca.svg', 'logo-empilhada.svg', 'logo-quadrada.svg']) {
      const s = fs.readFileSync(path.join(pub, 'img', f), 'utf8');
      expect(s, f).toContain('<svg');
      expect(s, f).not.toContain('<text');
      expect(s, f).not.toContain('inkscape');
      expect(s, f).not.toMatch(/<script|href="(?!data:image\/png)/);
    }
  });
});
