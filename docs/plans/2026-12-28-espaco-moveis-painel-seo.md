# Plano · Espaço Móveis: painel de admin do catálogo + correções de SEO/GEO

Data: 28/12/2026 · Frente: Sales Land (cliente) · Pasta: `clients/espaco-moveis/site` · Domínio: lojaespacomoveis.com.br

## 1. Objetivo

- **Problema.** O catálogo (538 móveis) é um JSON gerado de PDFs: para mudar um preço ou uma foto o Fernando depende da Sales Land. E o diagnóstico de 28/12 (`clients/espaco-moveis/seo-geo/diagnostico-2026-12-28.md`) mostrou que o catálogo não chega no HTML, não há página de categoria e a loja não se declara como entidade.
- **Resultado esperado.** Um painel em `/painel` onde o Fernando troca fotos, preços, nome, cores, medidas e informações, cria, pausa e exclui móveis, com o site atualizado na hora. E as correções técnicas das 3 prioridades do diagnóstico.
- **Fora de escopo.** Pagamento online, CRM e I.A, blog, páginas por bairro, Search Console/Bing/ficha do Google (dependem de acesso do cliente), medição (GA4/Pixel), qualquer coisa no Saleswork.

## 2. Abordagens

| | Abordagem | Prós | Contras |
|---|---|---|---|
| A | **Neon Postgres + Vercel Blob** (Marketplace da Vercel), login por cookie assinado, mesmo desenho do painel da Ceará Móveis (PR #3) | Já validado e revisado; tudo na conta Vercel da Sales Land; código de login, upload e store reaproveitado | Login simples (usuário e senha em variável de ambiente) |
| B | Supabase | Login com recuperação de senha | O Supabase conectado é a organização da UniFatecie; misturaria clientes |
| C | Planilha Google como fonte + rebuild | Sem banco | Fotos pela planilha é ruim; sem atualização na hora |

**Escolhida: A.**

## 3. Arquitetura

- **Dados.** Tabela `produtos`: `id`, `slug` (único e estável; os 538 atuais são mantidos), `nome`, `categoria`, `cores` (jsonb), `fotos` (jsonb, lista ordenada de URLs), `avista`, `total_cartao`, `parcelas` (padrão 12; a parcela é calculada), `largura`, `altura`, `profundidade`, `comprimento` (texto), `info` (jsonb, uma linha por item), `ativo`, `destaque` (substitui a lista fixa de "mais pedidos" da home), `ordem`, `criado_em`, `atualizado_em`. Tabela `login_attempts`. `db/schema.sql` idempotente.
- **Camada de dados.** `src/lib/store` (interface, `postgres`, `memory` para desenvolvimento e testes). `src/lib/products.ts` fica só com tipos, constantes e funções puras; as páginas passam a ler do store.
- **Fotos.** As 1.203 atuais continuam em `public/produtos`; as novas vão para o Vercel Blob, reduzidas a 1600 px e convertidas para WebP no navegador.
- **Publicação.** Páginas geradas no servidor com cache; salvar no painel chama `revalidatePath('/', 'layout')`.
- **Painel.** `/painel` com login (`PAINEL_USER`, `PAINEL_PASS`, cookie HMAC de 7 dias, limite de 5 tentativas em 15 min), `noindex`, fora do sitemap, bloqueado no robots. Telas: lista com busca e filtro por categoria; formulário do móvel; fotos (enviar, reordenar, excluir); criar, pausar e excluir.
- **Carrinho.** Passa a guardar nome, preço e foto do item no momento em que é adicionado, sem depender do JSON no navegador.

## 4. SEO/GEO (prioridades do diagnóstico)

1. `/produtos` renderizado no servidor, com os links no HTML.
2. `/moveis/[categoria]` (20) e `/ambientes/[ambiente]` (5) com título, descrição, H1, texto, `ItemList` e canonical. `/produtos?cat=x` e `?ambiente=y` redirecionam (308) para as novas. **Mudança de URL: precisa do ok do Ives.**
3. JSON-LD `FurnitureStore` + `FAQPage` na home, `BreadcrumbList` no produto; canonical em todas as páginas.
4. Acabamento: título da home até 60 caracteres, 404 sem sinais trocados, `lastmod` real no sitemap, dimensões nas imagens, `llms.txt` gerado do catálogo (efeito é hipótese).
5. `www` → sem `www` (308) é configuração de domínio na Vercel: feito no deploy, com ok.

## 5. Arquivos

```
clients/espaco-moveis/site/
  src/app/           page, layout, sitemap, robots, not-found, llms.txt/route
  src/app/produtos/  page, [slug]/page
  src/app/moveis/[categoria]/page · src/app/ambientes/[ambiente]/page
  src/app/painel/    layout, login, (protegido)/{layout,page,produtos/novo,produtos/[id]}, actions.ts
  src/app/api/upload/route.ts
  src/components/    Catalogo, ProductCard, Galeria, CartDrawer, painel/*
  src/lib/           products.ts, cart.tsx, store/*, auth/*, produto-form.ts, fotos.ts, ambiente.ts, seo/jsonld.ts
  db/schema.sql · scripts/db-migrate.mjs · scripts/carga-inicial.mjs · data/carga.json
  tests/unit/* (vitest) · tests/e2e/* (playwright)
  next.config.ts (redirecionamentos e cabeçalhos) · vercel.json
clients/espaco-moveis/seo-geo/  diagnóstico e registros técnicos
```

Mais de 10 arquivos e schema novo: **plano grande, espera o ok do Ives**.

## 6. Casos de teste

- **Formulário:** preço à vista zero, negativo ou vazio é rejeitado; total no cartão menor que o à vista é rejeitado; parcelas fora de 1 a 24 é rejeitado; parcela = total ÷ parcelas; categoria fora da lista é rejeitada; `info` e `cores` viram listas sem linhas vazias.
- **Slug:** os 538 slugs atuais não mudam; nome repetido ao criar ganha sufixo; renomear não altera o slug.
- **Store (memória):** leitura pública só devolve ativos; pausado dá 404 e sai do sitemap; ordem das fotos preservada; excluir remove.
- **Auth:** cookie adulterado ou vencido é recusado; 6ª tentativa errada bloqueia; upload sem sessão responde 401.
- **Fotos:** recusa o que não é imagem (assinatura do arquivo) e acima de 4 MB; URL de foto fora do Blob da loja ou de `public/produtos` é recusada.
- **JSON-LD:** `Product` com e sem foto; `ItemList` da categoria; `FAQPage`.
- **E2E:** `/produtos` e `/moveis/guarda-roupas` trazem links de produto no HTML; `?cat=guarda-roupas` redireciona; canonical em todas; 404 só com `noindex`; login → editar preço → página pública mostra o preço novo; criar, pausar e excluir; `/painel` com `noindex`.

## 7. Riscos

- **Site em produção.** O domínio já está no ar. Nada vai para produção sem o Ives revisar o diff; primeiro uma prévia na Vercel.
- **Banco no build.** O build lê o banco; migração e carga vêm antes do primeiro deploy. Prévia e produção usam o mesmo banco (como na Ceará).
- **Troca de URL das categorias.** As 20 `?cat=` estão no sitemap; com o 308 o Google transfere. Efeito não medido.
- **Pipeline de PDFs.** Depois da carga, o banco é a fonte da verdade: rodar o pipeline de novo não atualiza o site. Fica documentado no README.
- **Custos.** Neon e Blob no plano gratuito cobrem 538 produtos; confirmar na criação.
- **Senha.** Gerada e guardada em `clients/espaco-moveis/implementacao/.env` (fora do git).

## 8. Critério de pronto

Lint, typecheck, testes e build verdes; 3 a 5 ciclos de review local e 2 a 3 na PR; `verificar_site.py --falhar` sem crítico na prévia; prévia com os 538 produtos e o painel funcionando; diff revisado pelo Ives antes de produção.
