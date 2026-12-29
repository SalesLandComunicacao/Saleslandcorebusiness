# Espaço Móveis · site catálogo e painel da loja

Domínio: `lojaespacomoveis.com.br`. Projeto Vercel: `espaco-moveis`.

- **Site público**: home, catálogo (`/produtos`), uma página por ambiente (`/ambientes/quarto`), por categoria (`/moveis/guarda-roupas`) e por móvel (`/produtos/<slug>`). Pedido montado no navegador e enviado pronto ao WhatsApp.
- **Painel**: `/painel` (usuário e senha). A loja edita nome, categoria, preço à vista, total no cartão, parcelas, cores, medidas, informações e fotos; cria, pausa e exclui móveis; marca os "mais pedidos" da página inicial. Ao salvar, o site é regerado.
- **SEO/GEO**: canonical em todas as páginas, JSON-LD (`FurnitureStore`, `WebSite`, `FAQPage`, `Product`, `BreadcrumbList`, `ItemList`), `robots.txt`, `sitemap.xml` com a data real de alteração e `llms.txt` gerado do catálogo. Os endereços antigos `/produtos?cat=` e `?ambiente=` redirecionam (308) em `src/proxy.ts`.

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000, catálogo em memória, login fernando / espaco123 (só fora da Vercel)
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
| `PAINEL_NA_PREVIA` | `1` só em Preview e só durante o roteiro manual: libera o login do painel numa prévia |

Sem `DATABASE_URL` em preview ou produção o site falha de propósito: o catálogo em memória é só para desenvolvimento.

## Banco

```bash
vercel env pull .vercel/.env.local   # fora da raiz: o Next não carrega, então dev e testes locais nunca tocam o banco real
npm run db:migrate   # cria as tabelas (idempotente)
npm run db:carga     # insere os 538 móveis de data/carga.json; não sobrescreve o que já existe
```

`data/carga.json` é gerado do seed (`src/lib/store/seed.ts`, que lê `src/data/products.json`) com `GERAR_CARGA=1 npm test`.

## Ordem no primeiro deploy

1. Criar o Neon e o Blob no projeto, definir `PAINEL_USER`, `PAINEL_PASS` e `SESSION_SECRET`.
2. `npm run db:migrate` e `npm run db:carga` (o build lê o banco; sem as tabelas ele falha).
3. Deploy de prévia, roteiro manual do painel, depois produção com o diff revisado.
4. Na Vercel, `www.lojaespacomoveis.com.br` deve redirecionar (308) para o domínio sem `www`.

## Cuidados

- **Prévia e produção usam o mesmo banco e o mesmo Blob**, mas a prévia só revalida o próprio cache. Por isso o login do painel é recusado em prévias. Para o roteiro manual antes do primeiro Go-Live do painel, defina `PAINEL_NA_PREVIA=1` só no ambiente Preview. Ao terminar, remova a variável **e apague o deployment de prévia usado** (`vercel rm <url>`): a variável fica gravada no deployment já criado, e ele continuaria aceitando o painel.
- Com `DATABASE_URL` definido (inclusive em `.env.local`), o login de desenvolvimento deixa de valer: defina `PAINEL_USER`, `PAINEL_PASS` e `SESSION_SECRET`. Os testes ponta a ponta zeram `DATABASE_URL` e nunca tocam o banco real.
- **Sair** apaga o cookie do aparelho. Para derrubar todas as sessões, troque `PAINEL_PASS`.
- `atualizar` no Postgres lê e regrava o móvel inteiro: com duas abas salvando o mesmo móvel, vale a última.
- As consultas ao Neon usam o `fetch` do `undici`, não o global: o Next guarda por 1 h (e entre builds) as respostas do `fetch` global em página estática, e o site sairia com o catálogo antigo.
- O driver Postgres não tem teste automatizado; é exercitado pelo roteiro manual na prévia (login, criar, enviar foto, editar, pausar, excluir).
- Todas as páginas são geradas no build (o build lê o banco). Salvar no painel regera na hora a página do móvel, as listagens, a home, o sitemap e o `llms.txt`; as páginas dos outros móveis da mesma categoria também (mostram o móvel em "Mais em <categoria>"); o restante tem revalidação de hora em hora como rede de segurança. Depois de uma carga feita por script, faça um novo deploy.
- O pedido guardado no navegador do cliente leva o preço do momento em que o item foi adicionado; a loja confirma os valores no atendimento.
