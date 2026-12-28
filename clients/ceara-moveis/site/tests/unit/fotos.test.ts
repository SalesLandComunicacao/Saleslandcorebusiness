import { describe, it, expect } from 'vitest';
import { validarFotos, tipoDaImagem, MAX_FOTOS } from '@/lib/fotos';

describe('validarFotos', () => {
  it('aceita fotos do catálogo inicial e do Blob, cortando o alt', () => {
    const r = validarFotos([
      { url: '/produtos/12.webp', alt: '  Mesa  ' },
      { url: 'https://abc123.public.blob.vercel-storage.com/produtos/x.webp' },
    ]);
    expect(r).toEqual([
      { url: '/produtos/12.webp', alt: 'Mesa' },
      { url: 'https://abc123.public.blob.vercel-storage.com/produtos/x.webp' },
    ]);
  });
  it('recusa endereço de fora, javascript: e caminho com ..', () => {
    expect(validarFotos([{ url: 'https://evil.com/a.webp' }])).toBeNull();
    expect(validarFotos([{ url: 'javascript:alert(1)' }])).toBeNull();
    expect(validarFotos([{ url: '/produtos/../../etc.webp' }])).toBeNull();
    expect(validarFotos([{ url: 'https://public.blob.vercel-storage.com.evil.com/a.webp' }])).toBeNull();
  });
  it('data URL só quando permitido (desenvolvimento)', () => {
    const f = [{ url: 'data:image/webp;base64,AAAA' }];
    expect(validarFotos(f)).toBeNull();
    expect(validarFotos(f, { permitirData: true })).toHaveLength(1);
  });
  it('recusa o que não é lista, lista grande demais e alt longo', () => {
    expect(validarFotos('x')).toBeNull();
    expect(validarFotos(Array.from({ length: MAX_FOTOS + 1 }, () => ({ url: '/produtos/1.webp' })))).toBeNull();
    expect(validarFotos([{ url: '/produtos/1.webp', alt: 'a'.repeat(200) }])).toBeNull();
  });
});

describe('tipoDaImagem', () => {
  it('reconhece WebP, JPEG e PNG pelos primeiros bytes', () => {
    expect(tipoDaImagem(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe('webp');
    expect(tipoDaImagem(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpg');
    expect(tipoDaImagem(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('png');
  });
  it('recusa SVG e HTML', () => {
    expect(tipoDaImagem(new TextEncoder().encode('<svg onload=alert(1)>'))).toBeNull();
  });
});

describe('validarFotos com o Blob da loja', () => {
  const blobHost = 'abc123.public.blob.vercel-storage.com';
  it('só aceita o host da loja e a pasta produtos/', () => {
    expect(validarFotos([{ url: `https://${blobHost}/produtos/x.webp` }], { blobHost })).toHaveLength(1);
    expect(validarFotos([{ url: 'https://outra999.public.blob.vercel-storage.com/produtos/x.webp' }], { blobHost })).toBeNull();
    expect(validarFotos([{ url: `https://${blobHost}/outra/x.webp` }], { blobHost })).toBeNull();
  });
  it('recusa fotos repetidas', () => {
    expect(validarFotos([{ url: '/produtos/1.webp' }, { url: '/produtos/1.webp' }])).toBeNull();
  });
});

describe('hostDoBlob', () => {
  it('deriva o host do token de leitura e escrita', async () => {
    const { hostDoBlob } = await import('@/lib/fotos');
    expect(hostDoBlob('vercel_blob_rw_AbC123xyz_segredoSEGREDO')).toBe('abc123xyz.public.blob.vercel-storage.com');
    expect(hostDoBlob(undefined)).toBeNull();
    expect(hostDoBlob('qualquer')).toBeNull();
  });
});
