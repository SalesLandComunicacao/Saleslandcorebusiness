import { test, expect } from '@playwright/test';

const SITE = 'https://lojaespacomoveis.com.br';
const tipos = (lds: string[]) => lds.flatMap((t) => [JSON.parse(t)].flat().map((x: { '@type': string }) => x['@type']));

test('home: H1 único, canonical, dados da loja e links para ambientes e produtos no HTML', async ({ page, request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('href="/ambientes/quarto"');
  expect(html.match(/href="\/produtos\/[a-z0-9-]+"/g)?.length).toBeGreaterThanOrEqual(8);
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE);
  expect((await page.title()).length).toBeLessThanOrEqual(60);
  const t = tipos(await page.locator('script[type="application/ld+json"]').allTextContents());
  expect(t).toEqual(expect.arrayContaining(['FurnitureStore', 'WebSite', 'FAQPage']));
});

test('catálogo: os links de produto e de categoria chegam no HTML, sem JavaScript', async ({ request }) => {
  const html = await (await request.get('/produtos')).text();
  expect(html).not.toContain('Carregando catálogo');
  expect(html).toMatch(/<h1[^>]*>Catálogo de móveis<\/h1>/);
  expect(new Set(html.match(/href="\/produtos\/[a-z0-9-]+"/g)).size).toBeGreaterThanOrEqual(36);
  expect(new Set(html.match(/href="\/moveis\/[a-z0-9-]+"/g)).size).toBe(20);
  expect(html).toContain(`<link rel="canonical" href="${SITE}/produtos"`);
});

test('categoria: título, descrição e H1 próprios, todos os móveis no HTML e ItemList', async ({ page, request }) => {
  const html = await (await request.get('/moveis/guarda-roupas')).text();
  expect(new Set(html.match(/href="\/produtos\/guarda-roupas-[a-z0-9-]+"/g)).size).toBe(55);
  await page.goto('/moveis/guarda-roupas');
  await expect(page).toHaveTitle('Guarda-roupas em Fortaleza | Espaço Móveis');
  await expect(page.locator('h1')).toHaveText('Guarda-roupas em Fortaleza');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/moveis/guarda-roupas`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^Guarda-roupas em Fortaleza: 55 modelos a partir de R\$/);
  // "A partir de" não conta acessório: o travesseiro de R$ 20 fica de fora.
  await page.goto('/moveis/cama-box-casal');
  await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content', /R\$\s20,00/);
  await page.goto('/moveis/guarda-roupas');
  const t = tipos(await page.locator('script[type="application/ld+json"]').allTextContents());
  expect(t).toEqual(expect.arrayContaining(['BreadcrumbList', 'ItemList']));

  await page.goto('/moveis/sofas');
  await expect(page).toHaveTitle('Sofás em Fortaleza | Espaço Móveis');
  expect((await page.goto('/moveis/nao-existe'))!.status()).toBe(404);
});

test('ambiente: H1 próprio e seções por categoria', async ({ page }) => {
  await page.goto('/ambientes/quarto');
  await expect(page.locator('h1')).toHaveText('Móveis para quarto em Fortaleza');
  await expect(page.getByRole('heading', { level: 2, name: 'Guarda-roupas' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/ambientes/quarto`);
  expect((await page.goto('/ambientes/garagem'))!.status()).toBe(404);
});

test('endereços antigos de filtro redirecionam (308) para as páginas novas, sem a query', async ({ request }) => {
  const r1 = await request.get('/produtos?cat=guarda-roupas', { maxRedirects: 0 });
  expect(r1.status()).toBe(308);
  expect(new URL(r1.headers().location, 'http://x').pathname + new URL(r1.headers().location, 'http://x').search).toBe('/moveis/guarda-roupas');
  const r2 = await request.get('/produtos?ambiente=sala', { maxRedirects: 0 });
  expect(r2.status()).toBe(308);
  expect(new URL(r2.headers().location, 'http://x').pathname).toBe('/ambientes/sala');
  expect((await request.get('/produtos?cat=inexistente', { maxRedirects: 0 })).status()).toBe(200);
  expect((await request.get('/produtos?utm_source=ig', { maxRedirects: 0 })).status()).toBe(200);
});

test('produto: preço, pedido pelo WhatsApp, trilha e Product no JSON-LD', async ({ page }) => {
  await page.goto('/produtos/aparadores-e-buffets-adega-jb-4009-luxo-1');
  await expect(page.locator('h1')).toHaveText('Adega JB 4009 Luxo');
  await expect(page.getByText('R$ 540,00').first()).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/produtos/aparadores-e-buffets-adega-jb-4009-luxo-1`);
  const href = await page.getByRole('link', { name: 'Pedir este móvel no WhatsApp' }).getAttribute('href');
  expect(decodeURIComponent(href!)).toContain('Adega JB 4009 Luxo (OFF WHITE / PÉ DOURADO)');
  const lds = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(tipos(lds)).toEqual(expect.arrayContaining(['Product', 'BreadcrumbList']));
  expect(lds.join('')).toContain('"price":"540.00"');
  await expect(page.getByRole('navigation', { name: 'Você está em' }).getByRole('link', { name: 'Aparadores e Buffets' })).toHaveAttribute('href', '/moveis/aparadores-e-buffets');
  const img = page.locator('main img').first();
  await expect(img).toHaveAttribute('width', '800');
});

test('pedido: adicionar ao pedido monta a mensagem com nome e preço', async ({ page }) => {
  await page.goto('/moveis/sofas');
  await page.getByRole('button', { name: 'Adicionar ao pedido' }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const href = await page.getByRole('dialog').getByRole('link', { name: 'Enviar pedido no WhatsApp' }).getAttribute('href');
  expect(decodeURIComponent(href!)).toMatch(/• 1x .+\n {2}R\$\s[\d.,]+ à vista ou \d+x de R\$/);
  await page.reload();
  await page.getByRole('button', { name: /Abrir meu pedido, 1 itens/ }).first().click();
  await expect(page.getByRole('dialog').getByText('Total à vista')).toBeVisible();
});

test('páginas de listagem levam imagem e nome do site no Open Graph', async ({ page }) => {
  for (const u of ['/moveis/guarda-roupas', '/ambientes/sala', '/produtos']) {
    await page.goto(u);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /opengraph\.jpg$/);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'Espaço Móveis');
  }
  await page.goto('/moveis/guarda-roupas');
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', 'Guarda-roupas em Fortaleza | Espaço Móveis');
});

test('busca do catálogo encontra pela cor', async ({ page }) => {
  await page.goto('/produtos');
  await page.getByLabel('Buscar móvel').fill('off white');
  await expect(page.locator('article').first()).toBeVisible();
  await expect(page.getByText('Não achamos esse móvel')).toHaveCount(0);
});

test('pedido guardado: móvel que saiu do site é removido e o preço é atualizado ao abrir', async ({ page }) => {
  // Antes de qualquer script da página: se gravar depois, a hidratação pode sobrescrever com o pedido vazio.
  await page.addInitScript(() => localStorage.setItem('espaco-moveis-pedido-v2', JSON.stringify([
    { slug: 'movel-que-nao-existe', qty: 1, name: 'Fantasma', avista: 10, n: 12, parcel: 1, image: '/x.webp' },
    { slug: 'aparadores-e-buffets-aparador-cairo-3', qty: 1, name: 'Aparador Cairo', avista: 1, n: 12, parcel: 1, image: '/x.webp' },
  ])));
  await page.goto('/');
  await page.getByRole('button', { name: /Abrir meu pedido, 2 itens/ }).click();
  await expect(page.getByRole('dialog').getByText('Fantasma')).toHaveCount(0);
  await expect(page.getByRole('dialog').getByText('R$ 810,00').first()).toBeVisible();
});

test('404: só noindex, sem "index" junto', async ({ page }) => {
  const r = await page.goto('/pagina-que-nao-existe');
  expect(r!.status()).toBe(404);
  const robots = await page.locator('meta[name="robots"]').evaluateAll((ms) => ms.map((m) => m.getAttribute('content')));
  expect(robots).toEqual(['noindex']);
  await expect(page.getByRole('link', { name: 'Ver catálogo' })).toBeVisible();
});

test('robots, sitemap e llms.txt', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /painel');
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  const sm = await (await request.get('/sitemap.xml')).text();
  expect(sm).toContain(`<loc>${SITE}/moveis/guarda-roupas</loc>`);
  expect(sm).toContain(`<loc>${SITE}/ambientes/quarto</loc>`);
  expect(sm).not.toContain('?cat=');
  expect(sm).not.toContain('/painel');
  expect(sm.match(/<loc>/g)?.length).toBe(2 + 5 + 20 + 538);
  expect(sm).toContain('<lastmod>2026-10-12');
  const llms = await request.get('/llms.txt');
  expect(llms.headers()['content-type']).toContain('text/plain');
  expect(await llms.text()).toContain(`[Guarda-roupas](${SITE}/moveis/guarda-roupas): 55 modelos`);
});
