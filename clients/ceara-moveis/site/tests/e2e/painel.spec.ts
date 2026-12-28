import { test, expect, type Page } from '@playwright/test';

const entrar = async (page: Page) => {
  await page.goto('/painel/login');
  await page.getByLabel('Usuário').fill('daniel');
  await page.getByLabel('Senha').fill('ceara123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Móveis do site' })).toBeVisible();
};

test('sem sessão: painel redireciona para o login e upload responde 401', async ({ page, request }) => {
  await page.goto('/painel');
  await expect(page).toHaveURL(/\/painel\/login$/);
  await page.goto('/painel/produtos/novo');
  await expect(page).toHaveURL(/\/painel\/login$/);
  const r = await request.post('/api/upload', { multipart: { arquivo: { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) } } });
  expect(r.status()).toBe(401);
});

test('senha errada mostra erro e não cria sessão', async ({ page }) => {
  await page.goto('/painel/login');
  await page.getByLabel('Usuário').fill('daniel');
  await page.getByLabel('Senha').fill('errada');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Usuário ou senha incorretos.')).toBeVisible();
  await page.goto('/painel');
  await expect(page).toHaveURL(/\/painel\/login$/);
});

test('editar nome, preço e descrição reflete no site; o endereço da página não muda', async ({ page }) => {
  await entrar(page);
  await page.getByLabel('Buscar móvel pelo nome').fill('comoda nalu');
  await page.getByRole('link', { name: 'Editar' }).click();
  await page.getByLabel('Nome do móvel').fill('Cômoda Nalu 8 gavetas Premium');
  await page.getByLabel('Preço (R$)').fill('1.049,90');
  await page.getByLabel('Parcela em 12x (R$)').fill('');
  await page.locator('textarea[name="descricao"]').fill('Oito gavetas para organizar o quarto.');
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Salvo. O site já foi atualizado.')).toBeVisible();

  await page.goto('/movel/comoda-nalu-8-gavetas');
  await expect(page.locator('h1')).toHaveText('Cômoda Nalu 8 gavetas Premium');
  await expect(page.getByText('R$ 1.049,90').first()).toBeVisible();
  await expect(page.getByText('R$ 87,49')).toBeVisible();
  await expect(page.getByText('Oito gavetas para organizar o quarto.')).toBeVisible();
});

test('validação: preço vazio e oferta maior que o preço', async ({ page }) => {
  await entrar(page);
  await page.goto('/painel/produtos/novo');
  await page.getByLabel('Nome do móvel').fill('Teste');
  await page.getByLabel('Categoria').selectOption('sofas');
  await page.getByLabel('Preço (R$)').fill('500');
  await page.getByLabel('Preço à vista (R$)').fill('600');
  await page.getByRole('button', { name: 'Criar móvel' }).click();
  await expect(page.getByText('precisa ser menor que o preço normal')).toBeVisible();
});

test('criar, enviar foto, pausar e excluir um móvel', async ({ page }) => {
  await entrar(page);
  await page.goto('/painel/produtos/novo');
  await page.getByLabel('Nome do móvel').fill('Sofá de Teste 3 lugares');
  await page.getByLabel('Categoria').selectOption('sofas');
  await page.getByLabel('Preço (R$)').fill('1.200,00');
  await page.getByRole('button', { name: 'Criar móvel' }).click();
  await expect(page.getByText('Agora adicione as fotos')).toBeVisible();

  // PNG 1x1 válido
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.locator('input[type="file"]').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByText('Capa')).toBeVisible();
  await page.getByRole('button', { name: 'Salvar fotos' }).click();
  await expect(page.getByText('Fotos salvas')).toBeVisible();

  await page.goto('/movel/sofa-de-teste-3-lugares');
  await expect(page.locator('h1')).toHaveText('Sofá de Teste 3 lugares');
  await page.goto('/moveis/sofas');
  await expect(page.getByRole('link', { name: /Sofá de Teste/ })).toBeVisible();

  await page.goto('/painel');
  await page.getByRole('button', { name: 'Tirar Sofá de Teste 3 lugares do site' }).click();
  await expect(page.getByRole('button', { name: 'Mostrar Sofá de Teste 3 lugares no site' })).toBeVisible();
  expect((await page.goto('/movel/sofa-de-teste-3-lugares'))!.status()).toBe(404);

  await page.goto('/painel');
  await page.getByLabel('Buscar móvel pelo nome').fill('sofa de teste');
  await page.getByRole('link', { name: 'Editar' }).click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Excluir este móvel' }).click();
  await expect(page.getByText('Móvel excluído.')).toBeVisible();
});

test('erro de validação mantém o que foi digitado; trocar a categoria persiste no formulário', async ({ page }) => {
  await entrar(page);
  await page.goto('/painel/produtos/novo');
  await page.getByLabel('Nome do móvel').fill('Rack de Teste');
  await page.getByLabel('Categoria').selectOption('bancadas-para-tv');
  await page.getByLabel('Preço (R$)').fill('1.599');
  await page.getByLabel('Preço à vista (R$)').fill('2.000');
  await page.getByRole('button', { name: 'Criar móvel' }).click();
  await expect(page.getByText('precisa ser menor que o preço normal')).toBeVisible();
  await expect(page.getByLabel('Nome do móvel')).toHaveValue('Rack de Teste');
  await expect(page.getByLabel('Categoria')).toHaveValue('bancadas-para-tv');
  await expect(page.getByLabel('Preço (R$)')).toHaveValue('1.599');

  await page.getByLabel('Preço à vista (R$)').fill('');
  await page.getByRole('button', { name: 'Criar móvel' }).click();
  await expect(page.getByText('Agora adicione as fotos')).toBeVisible();
  // "1.599" é mil quinhentos e noventa e nove
  await expect(page.getByLabel('Preço (R$)')).toHaveValue('1599');

  await page.getByLabel('Categoria').selectOption('homes-para-tv');
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Salvo. O site já foi atualizado.')).toBeVisible();
  await expect(page.getByLabel('Categoria')).toHaveValue('homes-para-tv');
  await page.goto('/moveis/homes-para-tv');
  await expect(page.getByRole('link', { name: /Rack de Teste/ })).toBeVisible();
  await expect(page.getByText('R$ 1.599,00').first()).toBeVisible();

  await page.goBack();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Excluir este móvel' }).click();
  await expect(page.getByText('Móvel excluído.')).toBeVisible();
});
