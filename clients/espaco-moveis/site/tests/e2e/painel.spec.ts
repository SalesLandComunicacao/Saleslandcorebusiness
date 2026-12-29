import { test, expect, type Page } from '@playwright/test';

const entrar = async (page: Page) => {
  await page.goto('/painel/login');
  await page.getByLabel('Usuário').fill('fernando');
  await page.getByLabel('Senha').fill('espaco123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Móveis do site' })).toBeVisible();
};

const abrir = async (page: Page, busca: string) => {
  await page.goto('/painel');
  await page.getByLabel('Buscar móvel pelo nome').fill(busca);
  await page.getByRole('link', { name: /^Editar / }).first().click();
  await expect(page.getByRole('button', { name: 'Salvar alterações' })).toBeVisible();
};

test('sem sessão: painel redireciona para o login, upload responde 401 e o painel sai com noindex', async ({ page, request }) => {
  const r0 = await page.goto('/painel');
  await expect(page).toHaveURL(/\/painel\/login$/);
  expect(r0!.headers()['x-robots-tag']).toContain('noindex');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await page.goto('/painel/produtos/novo');
  await expect(page).toHaveURL(/\/painel\/login$/);
  const r = await request.post('/api/upload', { multipart: { arquivo: { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) } } });
  expect(r.status()).toBe(401);
});

test('senha errada mostra erro e não cria sessão', async ({ page }) => {
  await page.goto('/painel/login');
  await page.getByLabel('Usuário').fill('fernando');
  await page.getByLabel('Senha').fill('errada');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Usuário ou senha incorretos.')).toBeVisible();
  await page.goto('/painel');
  await expect(page).toHaveURL(/\/painel\/login$/);
});

test('editar nome e preço reflete na página do móvel, na categoria e no sitemap; o endereço não muda', async ({ page, request }) => {
  await entrar(page);
  await abrir(page, 'cama casal mena');
  await page.getByLabel('Nome do móvel').fill('Cama Casal Mena Premium');
  await page.getByLabel('Preço à vista (R$)').fill('899,90');
  await page.getByLabel('Total no cartão (R$)').fill('1.080,00');
  await page.getByLabel('Parcelas').fill('10');
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Salvo. O site já foi atualizado.')).toBeVisible();
  await expect(page.getByLabel('Preço à vista (R$)')).toHaveValue('899,9');

  await page.goto('/produtos/cama-de-madeira-casal-cama-casal-mena-2');
  await expect(page.locator('h1')).toHaveText('Cama Casal Mena Premium');
  await expect(page.getByText('R$ 899,90').first()).toBeVisible();
  await expect(page.getByText('10x de R$ 108,00')).toBeVisible();
  await page.goto('/moveis/cama-de-madeira-casal');
  await expect(page.getByRole('link', { name: 'Cama Casal Mena Premium' }).first()).toBeVisible();
  const sm = await (await request.get('/sitemap.xml')).text();
  const bloco = sm.split('<url>').find((u) => u.includes('/produtos/cama-de-madeira-casal-cama-casal-mena-2<'));
  expect(bloco).not.toContain('<lastmod>2026-10-12');
  // Home (ambientes), catálogo e llms.txt também saem do cache.
  await page.goto('/produtos');
  await page.getByLabel('Buscar móvel').fill('mena premium');
  await expect(page.getByRole('link', { name: 'Cama Casal Mena Premium' }).first()).toBeVisible();
});

test('validação: erros aparecem e o que foi digitado continua no formulário', async ({ page }) => {
  await entrar(page);
  await page.goto('/painel/produtos/novo');
  await page.getByLabel('Nome do móvel').fill('Rack de Teste');
  await page.getByLabel('Categoria').selectOption('Racks, Homes e Painéis');
  await page.getByLabel('Preço à vista (R$)').fill('1.599');
  await page.getByLabel('Total no cartão (R$)').fill('1.000');
  await page.getByRole('button', { name: 'Criar móvel' }).click();
  await expect(page.getByText('não pode ser menor que o preço à vista')).toBeVisible();
  await expect(page.getByLabel('Nome do móvel')).toHaveValue('Rack de Teste');
  await expect(page.getByLabel('Categoria')).toHaveValue('Racks, Homes e Painéis');
  await expect(page.getByLabel('Preço à vista (R$)')).toHaveValue('1.599');
});

test('criar, enviar foto, pausar e excluir um móvel', async ({ page }) => {
  await entrar(page);
  await page.goto('/painel/produtos/novo');
  await page.getByLabel('Nome do móvel').fill('Sofá de Teste 3 lugares');
  await page.getByLabel('Categoria').selectOption('Sofás');
  await page.getByLabel('Preço à vista (R$)').fill('1.200,00');
  await page.getByLabel('Cores e opções').fill('CINZA\nBEGE');
  await page.getByLabel('Largura').fill('210');
  await page.getByLabel('Informações').fill('Tecido suede\nAssento retrátil');
  await page.getByRole('button', { name: 'Criar móvel' }).click();
  await expect(page.getByText('ainda fora do site')).toBeVisible();
  // Móvel novo nasce fora do site, para não ir ao ar sem foto.
  expect((await page.goto('/produtos/sofa-de-teste-3-lugares'))!.status()).toBe(404);
  await abrir(page, 'sofa de teste');
  await page.getByLabel('Aparece no site').check();
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Salvo. O site já foi atualizado.')).toBeVisible();

  // No ar e sem foto, a página usa a imagem de reserva.
  await page.goto('/produtos/sofa-de-teste-3-lugares');
  await expect(page.locator('h1')).toHaveText('Sofá de Teste 3 lugares');
  await expect(page.locator('main img').first()).toHaveAttribute('src', '/brand/sem-foto.svg');
  await expect(page.getByText('12x de R$ 100,00')).toBeVisible();
  await expect(page.getByText('210 cm')).toBeVisible();
  await expect(page.getByText('Assento retrátil')).toBeVisible();
  await expect(page.getByRole('button', { name: 'BEGE' })).toBeVisible();

  await abrir(page, 'sofa de teste');
  // PNG 1x1 válido
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.locator('input[type="file"]').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByText('Capa')).toBeVisible();
  await page.getByRole('button', { name: 'Salvar fotos' }).click();
  await expect(page.getByText('Fotos salvas')).toBeVisible();
  await page.goto('/produtos/sofa-de-teste-3-lugares');
  await expect(page.locator('main img').first()).toHaveAttribute('src', /^data:image\//);
  await page.goto('/moveis/sofas');
  await expect(page.getByRole('link', { name: 'Sofá de Teste 3 lugares' }).first()).toBeVisible();

  await page.goto('/painel');
  await page.getByLabel('Buscar móvel pelo nome').fill('sofa de teste');
  await page.getByRole('button', { name: 'Tirar Sofá de Teste 3 lugares do site' }).click();
  await expect(page.getByRole('button', { name: 'Mostrar Sofá de Teste 3 lugares no site' })).toBeVisible();
  expect((await page.goto('/produtos/sofa-de-teste-3-lugares'))!.status()).toBe(404);

  await abrir(page, 'sofa de teste');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Excluir este móvel' }).click();
  await expect(page.getByText('Móvel excluído.')).toBeVisible();
  await page.goto('/moveis/sofas');
  await expect(page.getByRole('link', { name: 'Sofá de Teste 3 lugares' })).toHaveCount(0);
});

test('pausar um móvel tira o cartão dele de "Mais em…" nas páginas dos outros móveis da categoria; mudar de categoria regera as duas', async ({ page }) => {
  const irma = '/produtos/sofas-conjunto-plutao-2-e-3-lugares-4';
  await page.goto(irma);
  const mais = page.locator('section', { has: page.getByRole('heading', { name: 'Mais em Sofás' }) });
  const primeiro = (await mais.locator('article a').first().getAttribute('href'))!;
  const nome = (await mais.locator('article').first().getByRole('link').nth(1).innerText()).trim();

  await entrar(page);
  await abrir(page, nome);
  await page.getByLabel('Aparece no site').uncheck();
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Salvo. O site já foi atualizado.')).toBeVisible();
  await page.goto(irma);
  await expect(mais.locator(`a[href="${primeiro}"]`)).toHaveCount(0);

  await abrir(page, nome);
  await page.getByLabel('Aparece no site').check();
  await page.getByLabel('Categoria').selectOption('Cabeceiras');
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Salvo. O site já foi atualizado.')).toBeVisible();
  await page.goto(irma);
  await expect(mais.locator(`a[href="${primeiro}"]`)).toHaveCount(0);
  await page.goto('/moveis/cabeceiras');
  await expect(page.locator(`a[href="${primeiro}"]`).first()).toBeVisible();

  // Volta para Sofás: o catálogo em memória é o mesmo para os outros testes.
  await abrir(page, nome);
  await page.getByLabel('Categoria').selectOption('Sofás');
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Salvo. O site já foi atualizado.')).toBeVisible();
  await page.goto(irma);
  await expect(mais.locator(`a[href="${primeiro}"]`).first()).toBeVisible();
});

test('categoria sem nenhum móvel no ar responde 404 e sai do sitemap', async ({ page, request }) => {
  await entrar(page);
  await page.getByLabel('Filtrar por categoria').selectOption('Cabeceiras');
  for (let i = 0; i < 7; i++) {
    await page.getByRole('button', { name: /^Tirar / }).first().click();
    await expect(page.getByRole('button', { name: /^Tirar / })).toHaveCount(6 - i);
  }
  expect((await page.goto('/moveis/cabeceiras'))!.status()).toBe(404);
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/moveis/cabeceiras');
  await page.goto('/produtos');
  await expect(page.getByRole('navigation', { name: 'Categorias' }).getByRole('link', { name: /Cabeceiras/ })).toHaveCount(0);

  // Volta tudo ao ar: o catálogo em memória é o mesmo para os outros testes.
  await page.goto('/painel');
  await page.getByLabel('Filtrar por categoria').selectOption('Cabeceiras');
  for (let i = 0; i < 7; i++) {
    await page.getByRole('button', { name: /^Mostrar / }).first().click();
    await expect(page.getByRole('button', { name: /^Mostrar / })).toHaveCount(6 - i);
  }
  expect((await page.goto('/moveis/cabeceiras'))!.status()).toBe(200);
});

test('"Mais pedidos" do painel controla os destaques da página inicial', async ({ page }) => {
  await entrar(page);
  await abrir(page, 'armario petra');
  await page.getByLabel('Mais pedidos (página inicial)').uncheck();
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Salvo. O site já foi atualizado.')).toBeVisible();
  await page.goto('/');
  const secao = page.locator('section', { has: page.getByRole('heading', { name: 'Os mais pedidos da semana' }) });
  await expect(secao.locator('article')).toHaveCount(7);
});
