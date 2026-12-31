import { test, expect } from '@playwright/test';

test('home: H1 único, dados estruturados da loja e catálogo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Loja de móveis em Fortaleza');
  const lds = await page.locator('script[type="application/ld+json"]').allTextContents();
  const tipos = lds.flatMap((t) => [JSON.parse(t)].flat().map((x: { '@type': string }) => x['@type']));
  expect(tipos).toEqual(expect.arrayContaining(['FurnitureStore', 'WebSite', 'ItemList']));
  await expect(page.getByRole('link', { name: /Roupeiros/ }).first()).toBeVisible();
});

test('hero: trocar a cor muda o móvel exibido e a mensagem do pedido', async ({ page }) => {
  await page.goto('/');
  const pedido = page.locator('[data-track="hero-whatsapp"]');
  await expect(pedido).toHaveAttribute('href', /cor%20grafite/);
  await page.getByRole('button', { name: 'Ver na cor bege' }).click();
  await expect(page.getByRole('button', { name: 'Ver na cor bege' })).toHaveAttribute('aria-pressed', 'true');
  await expect(pedido).toHaveAttribute('href', /cor%20bege/);
  await expect(page.locator('img[src="/img/hero/sofa-bege.webp"]')).toBeVisible();
});

test('produto: preço, parcela, pedido pelo WhatsApp e Product no JSON-LD', async ({ page }) => {
  await page.goto('/movel/armario-pilar');
  await expect(page.locator('h1')).toHaveText('Armário Pilar');
  await expect(page.getByText('R$ 1.599,00').first()).toBeVisible();
  const href = await page.locator('[data-track="produto-whatsapp"]').getAttribute('href');
  expect(href).toContain('https://wa.me/5585987861851?text=');
  expect(decodeURIComponent(href!)).toContain('Armário Pilar (R$ 1.599,00)');
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join('');
  expect(ld).toContain('"@type":"Product"');
  expect(ld).toContain('"price":"1599.00"');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://lojacearamoveis.com.br/movel/armario-pilar');
});

test('categoria e ambiente listam produtos; página inexistente dá 404', async ({ page }) => {
  await page.goto('/moveis/camas-box');
  await expect(page.locator('a[href^="/movel/"]').first()).toBeVisible();
  await page.goto('/ambientes/sala');
  await expect(page.getByRole('heading', { level: 2, name: 'Sofás' })).toBeVisible();
  expect((await page.goto('/movel/nao-existe'))!.status()).toBe(404);
  expect((await page.goto('/moveis/nao-existe'))!.status()).toBe(404);
});

test('biolink: três botões na ordem pedida e sem indexação', async ({ page }) => {
  await page.goto('/links');
  const botoes = page.locator('nav[aria-label="Links"] a');
  await expect(botoes).toHaveCount(3);
  await expect(botoes.nth(0)).toHaveAttribute('href', /wa\.me\/5585987861851/);
  await expect(botoes.nth(1)).toContainText('Faça seu pedido em 2 minutos');
  await expect(botoes.nth(2)).toHaveAttribute('href', /google\.com\/maps/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('blog: ao menos 4 artigos, cada um com BlogPosting', async ({ page }) => {
  await page.goto('/blog');
  const links = await page.locator('a[href^="/blog/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(new Set(links).size).toBeGreaterThanOrEqual(4);
  await page.goto(links[0]);
  expect((await page.locator('script[type="application/ld+json"]').allTextContents()).join('')).toContain('BlogPosting');
});

test('robots, sitemap e llms.txt', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /painel');
  expect(robots).toContain('GPTBot');
  expect(robots).toContain('Sitemap: https://lojacearamoveis.com.br/sitemap.xml');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('https://lojacearamoveis.com.br/movel/armario-pilar');
  expect(sitemap).not.toContain('.br/painel<');
  expect(sitemap).not.toContain('.br/links<');
  const llms = await request.get('/llms.txt');
  expect(llms.headers()['content-type']).toContain('text/plain');
  expect(await llms.text()).toContain('# Ceará Móveis');
});

test('preço à vista aparece como à vista, com a parcela sobre o preço normal', async ({ page }) => {
  await page.goto('/movel/mesa-simpatia-c-4-cadeiras');
  await expect(page.getByText('R$ 2.399,00 à vista')).toBeVisible();
  await expect(page.getByText('(R$ 2.699,00)')).toBeVisible();
});

test('imagem de compartilhamento em todas as páginas, cabeçalhos de segurança e 404 em português', async ({ page, request }) => {
  for (const u of ['/', '/loja', '/moveis/sofas', '/duvidas']) {
    await page.goto(u);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/lojacearamoveis\.com\.br\//);
  }
  const r = await request.get('/');
  expect(r.headers()['x-frame-options']).toBe('DENY');
  expect(r.headers()['x-content-type-options']).toBe('nosniff');
  const nf = await page.goto('/endereco-que-nao-existe');
  expect(nf!.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
  await expect(page.locator('header nav[aria-label="Principal"]')).toBeAttached();
});

test('menu do celular fecha depois de navegar', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'só no celular');
  await page.goto('/');
  await page.getByLabel('Abrir menu').click();
  await page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: 'A loja' }).click();
  await expect(page).toHaveURL(/\/loja$/);
  await expect(page.getByRole('navigation', { name: 'Menu' })).toBeHidden();
});

test('diferenciais e logo oficial aparecem na home, no produto e no biolink', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header img[src="/img/logo.svg"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const secao = page.locator('section[aria-labelledby="diferenciais-titulo"]');
  for (const t of ['Entrega e montagem grátis em até 24h', 'Pronta entrega', 'Pague só na entrega', 'Até 12x sem juros no cartão', 'Desconto especial à vista']) {
    await expect(secao.getByRole('heading', { name: t })).toBeVisible();
  }
  await expect(page.locator('footer img[src="/img/logo-branca.svg"]')).toBeVisible();
  await page.goto('/movel/armario-pilar');
  await expect(page.getByText('Entrega e montagem grátis em até 24h', { exact: true })).toBeVisible();
  await expect(page.getByText('Pronta entrega', { exact: true })).toBeVisible();
  await page.goto('/links');
  await expect(page.getByText('Desconto à vista')).toBeVisible();
  await expect(page.locator('img[src="/img/logo-empilhada.svg"]')).toBeVisible();
});
