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
    expect(SITE.historia).toContain(`Há ${SITE.numeros.anos} anos`);
  });
  it('as dúvidas respondem sobre pronta entrega e desconto à vista', () => {
    const pronta = FAQ.find((f) => /pronta entrega/i.test(f.pergunta));
    const vista = FAQ.find((f) => /desconto/i.test(f.pergunta) && /à vista/i.test(f.pergunta));
    expect(pronta?.resposta).toMatch(/sem encomenda/);
    expect(vista?.resposta).toMatch(/desconto especial à vista/);
  });
  it('o llms.txt e o llms-full.txt citam todos os diferenciais', () => {
    const produtos = produtosIniciais();
    for (const t of [llmsTxt(produtos), llmsFullTxt(produtos)]) {
      for (const d of SITE.diferenciais) expect(t, d.id).toContain(d.titulo);
      expect(t).toContain('26 anos');
    }
  });
});

describe('prazo de entrega', () => {
  it('nenhum texto do site promete "em 24h" sem o "até" informado pela loja', () => {
    const raiz = path.resolve(import.meta.dirname, '../..');
    const ruins: string[] = [];
    const varre = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) varre(p);
        else if (/\.(tsx?|json)$/.test(e.name)) {
          const texto = fs.readFileSync(p, 'utf8');
          for (const m of texto.matchAll(/(?<!\bat[ée]\s+)(?<![-\w])24 ?(h(s|rs)?\b(?!-)|horas?)/gi)) {
            ruins.push(`${path.relative(raiz, p)}:${texto.slice(0, m.index).split('\n').length}`);
          }
        }
      }
    };
    for (const d of ['app', 'components', 'content', 'lib']) varre(path.join(raiz, d));
    expect(ruins).toEqual([]);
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
