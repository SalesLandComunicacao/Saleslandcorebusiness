# Ceará Móveis · site catálogo, biolink e painel

Site da Loja Ceará Móveis (Jangurussu, Fortaleza). Domínio oficial: `lojacearamoveis.com.br`.

- **Site público**: home com hero de produto (troca de cor com gsap), ambientes, categorias, página de cada móvel, loja, entrega, pagamento, dúvidas e blog.
- **Biolink**: `/links` (WhatsApp, catálogo online, Maps, avaliações e fotos da loja).
- **Painel**: `/painel` (login por usuário e senha). A loja edita nome, preço, oferta, descrição, medidas e fotos, cria, pausa e exclui móveis. Ao salvar, o site é regerado.
- **SEO/GEO**: JSON-LD (FurnitureStore, Product, BreadcrumbList, FAQPage, ItemList, BlogPosting), `robots.txt`, `sitemap.xml`, `llms.txt` e `llms-full.txt`. Antes do Go-Live tudo sai com `noindex` (variável `INDEXAVEL`).

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000, catálogo em memória, login daniel / ceara123 (só fora da Vercel)
npm run lint && npx tsc --noEmit && npm test && CATALOGO_LOCAL=1 npm run build   # a flag libera o catálogo em memória num build local
npm run e2e        # Playwright: sobe o build local e testa site e painel
```

## Variáveis de ambiente (Vercel)

| Variável | Uso |
|---|---|
| `DATABASE_URL` | Neon Postgres (Marketplace da Vercel) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob, fotos enviadas pelo painel |
| `PAINEL_USER`, `PAINEL_PASS` | Login do painel |
| `SESSION_SECRET` | Assinatura do cookie de sessão (32+ caracteres aleatórios) |
| `INDEXAVEL` | `1` só em Production e só a partir do Go-Live. Sem ela o site inteiro sai com `noindex` e `Disallow: /` |

Sem `DATABASE_URL` em preview ou produção o site falha de propósito: o catálogo em memória é só para desenvolvimento.

## Banco

```bash
vercel env pull .vercel/.env.local   # fora da raiz: o Next não carrega, então dev e testes locais nunca tocam o banco real
npm run db:migrate   # cria as tabelas (idempotente)
npm run db:carga     # insere os 71 móveis de data/carga.json; não sobrescreve o que já existe
```

`data/carga.json` é gerado do seed (`lib/store/seed.ts`) com `GERAR_CARGA=1 npm test`. O catálogo de origem (texto do WhatsApp e fotos enviados pela loja em 28/12/2026) fica fora do git, em `clients/ceara-moveis/catalogo/` na máquina da Sales Land; `data/produtos.json` é a cópia já extraída.

## Conteúdo

- Dados da marca: `content/site.ts` (o que a loja ainda não confirmou está marcado como PENDENTE).
- Categorias e ambientes: `content/categorias.ts`. Dúvidas: `content/faq.ts`. Blog: `content/blog.ts`. Avaliações do Google: `content/avaliacoes.json`.
- Fotos iniciais: `public/produtos/N.webp`, geradas uma vez por `scripts/midia.mjs` a partir das fotos originais (o script pede as pastas de origem como argumento).

## Ordem no primeiro deploy

1. `npm run db:migrate` e `npm run db:carga` (o build lê o banco para gerar as páginas; sem as tabelas ele falha).
2. Deploy. Depois de qualquer carga feita por script, faça um novo deploy: só o painel revalida as páginas sozinho.
3. No Go-Live (domínio apontado): `vercel env add INDEXAVEL -e production --value 1`, novo deploy de produção e conferir `robots.txt` e a meta `robots`.

## Cuidados

- **Preview usa o mesmo banco e o mesmo Blob de produção** (as variáveis do Neon e do Blob estão em Production e Preview, porque o build precisa do banco). Editar ou excluir no painel de uma prévia altera o catálogo real. Para testar com dados descartáveis, crie um branch no Neon e outro store de Blob só para Preview.
- **Sair** apaga o cookie do aparelho. Para derrubar todas as sessões abertas, troque `PAINEL_PASS`.
- `atualizar` no Postgres lê e regrava o móvel inteiro: com duas abas salvando o mesmo móvel ao mesmo tempo, vale a última.
- O driver Postgres não tem teste automatizado; é exercitado pelo roteiro manual na prévia (login, criar, enviar foto, editar, pausar, excluir).
- Antes do Go-Live, confirmar com a loja o que está marcado como PENDENTE em `content/site.ts` (endereço e horário), que vai para o JSON-LD e o `llms.txt`.
