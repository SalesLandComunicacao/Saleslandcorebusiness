import { defineConfig, devices } from '@playwright/test';

const PORTA = Number(process.env.E2E_PORT || 3457);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORTA}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] }, testIgnore: /painel/ },
  ],
  // Sem banco nem Blob: roda com o catálogo em memória e o login de desenvolvimento.
  webServer: {
    command: `npm run build && npx next start -p ${PORTA}`,
    url: `http://localhost:${PORTA}/robots.txt`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { INDEXAVEL: '1', CATALOGO_LOCAL: '1' },
  },
});
