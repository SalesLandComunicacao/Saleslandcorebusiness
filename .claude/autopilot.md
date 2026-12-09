# .claude/autopilot.md · padrão deste projeto

## Projeto
- Nome: Saleslandcorebusiness (monorepo de clientes, propostas e apresentações)
- Frente: Sales Land (núcleo) e paralelos, cada um na sua pasta em `clients/` e `presentations/`
- Branch base: main
- Estratégia de merge: squash

## Comandos
Não há comandos na raiz. Cada subprojeto tem o seu `package.json`; rode dentro da pasta do subprojeto tocado:
- Instalar: `npm install` (ou `npm ci` se houver lockfile)
- Lint: `npm run lint`
- Typecheck: `npx tsc --noEmit`
- Testes: `npm test` (quando existir)
- Build: `npm run build`

## Testes
- Framework: vitest para lógica pura (`*.test.ts` ao lado do código); Playwright (dependência da raiz) para checagem visual
- Sites estáticos (HTML puro): build + checagem no navegador
- Banco de teste: nunca o banco de produção

## Deploy
- O merge na main dispara deploy em produção? Não por padrão: os deploys são feitos por projeto, via Vercel CLI, dentro da pasta do subprojeto.
- Todo deploy em produção: o Ives revisa o diff antes.

## Ganchos pós-merge
- Notificar o Ives no Telegram: (ativar quando o canal estiver no ar)
- Outros: nenhum

## Convenções do projeto
- Um subprojeto por pasta em `clients/<cliente>/<entrega>`; não misturar Sales Land com projetos paralelos.
- Next.js + Tailwind 4 + TypeScript nos apps; textos em PT-BR com acentuação correta.
- O código do Saleswork não está neste repositório.
