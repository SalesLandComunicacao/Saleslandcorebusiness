# Plano · Ceará Móveis: site catálogo com painel de admin, SEO/GEO e biolink

Data: 28/12/2026 · Frente: Sales Land (cliente) · Pasta: `clients/ceara-moveis/site` · Domínio oficial: lojacearamoveis.com.br (decisão do Ives em 28/12)

## 1. Objetivo

- **Problema.** A loja só vende pelo WhatsApp e pelo Instagram. O site da ficha do Google está vencido, o segundo site é institucional e invisível para o Google, e nenhuma I.A recomenda a loja.
- **Resultado esperado.** Um site catálogo no lojacearamoveis.com.br com os 71 móveis do catálogo do WhatsApp, pedido direto no WhatsApp, estrutura de SEO e GEO do processo O04, um painel onde a loja edita foto, nome, valor e descrição sem depender da Sales Land, e um biolink de 3 botões.
- **Fora de escopo.** Carrinho e pagamento online, CRM e I.A de atendimento, tráfego pago, edição da ficha do Google (depende do acesso, segue pelo checklist), qualquer alteração no Saleswork.

## 2. Abordagens avaliadas

| | Abordagem | Prós | Contras |
|---|---|---|---|
| A | Next.js 16 + **Neon Postgres e Vercel Blob** (Marketplace da Vercel), login por cookie assinado | Tudo na conta Vercel da Sales Land; mesmo desenho do biolink com painel da Baratão, já em produção; sem conta nova | Login simples (usuários em variável de ambiente), sem "esqueci a senha" |
| B | Next.js 16 + Supabase (banco, fotos e login) | Login pronto com e-mail e recuperação de senha; RLS | O Supabase conectado nesta sessão é a organização da UniFatecie; criar o projeto lá mistura clientes. Exige uma organização da Sales Land |
| C | `build.py` estático + planilha | Mais simples | Não atende o painel de admin pedido |

**Escolhida: A**, salvo decisão contrária do Ives. Motivo: não mistura clientes, repete um desenho já validado e o painel tem um único operador (Daniel). O acesso a dados fica atrás de uma interface (`lib/store`), então trocar para Supabase depois muda um arquivo.

## 3. Arquitetura

- **Stack.** Next.js 16 App Router, TypeScript, Tailwind 4 (igual ao site da Espaço Móveis). Projeto Vercel novo `ceara-moveis-site` no time da Sales Land.
- **Dados.** Tabelas `produtos` (slug único e estável, nome, categoria, descrição, altura, largura, profundidade, material, preço, parcela 12x, preço de oferta, ativo, destaque, ordem, atualizado_em) e `fotos` (produto, url, ordem, alt). Migração em `db/schema.sql`.
- **Fotos.** Vercel Blob. No upload do painel a imagem é reduzida e convertida para WebP no navegador (máx. 1600 px) antes de subir.
- **Páginas públicas.** Geradas no servidor com cache; ao salvar no painel, `revalidateTag` atualiza a página do produto, a categoria, a home, o sitemap e o `llms.txt`.
- **Painel.** `/painel` com login (usuário e senha em variáveis de ambiente, cookie HMAC com validade, limite de tentativas), `noindex`, fora do sitemap e bloqueado no robots. Telas: lista com busca e filtro por categoria; edição (nome, descrição, valores, medidas, material, categoria, ativo, destaque); fotos (enviar, reordenar, excluir); criar, pausar e excluir produto.
- **Slug.** Criado uma vez a partir do nome; renomear o produto não muda o endereço.
- **Marca.** `content/site.ts` é a fonte única de nome, endereço, telefone, horário e condições, usada pelo site, pelo biolink e pelo JSON-LD.
- **Driver de memória** com os 71 produtos de `catalogo/produtos.json` para desenvolvimento e testes; nunca em produção.

## 4. Mapa de páginas (uma URL por intenção)

- `/` home: destaques, categorias, condições (12x, entrega e montagem), avaliações do Google, loja.
- `/moveis/[categoria]`: 11 categorias (armários de cozinha, cozinhas, roupeiros, mesas e cadeiras, multiuso e escrivaninhas, cômodas, camas box, painéis para TV, bancadas para TV, homes para TV, sofás).
- `/movel/[slug]`: 71 páginas de produto com fotos, medidas, material, preço, parcela e botão "Pedir pelo WhatsApp" com mensagem pronta (nome e preço do móvel).
- `/loja` (endereço, mapa, horário, fotos), `/entrega-e-montagem`, `/formas-de-pagamento`, `/duvidas` (FAQ).
- `/links` biolink.
- `/politica-de-privacidade` e `/termos-de-uso` (conteúdo do site atual).
- Páginas por bairro e cidade ficam para a fase 2, quando a loja confirmar a área de entrega.

## 5. SEO e GEO (processo O04)

- JSON-LD: `FurnitureStore` (home e loja), `Product` + `Offer` (produto), `BreadcrumbList`, `FAQPage`, `ItemList` (categoria). `aggregateRating` só na página onde a nota aparece.
- `robots.txt` liberando os robôs de I.A e bloqueando `/painel` e `/api`; `sitemap.xml` com `lastmod` vindo do banco; `llms.txt` e `llms-full.txt` gerados do banco.
- Canonical sem www; www redireciona. Metadados e Open Graph por página. Imagens com `alt` gerado dos campos.
- Meta: Lighthouse ≥ 90 nas 4 notas e `squirrel audit` ≥ 90.
- Depois do ar: Search Console, Bing Webmaster, IndexNow e registro do "antes" pela skill `seo-geo-salesland`.

## 6. Biolink (`/links`)

Pedido do Ives: 3 botões e, abaixo, provas sociais e fotos da loja.

1. **WhatsApp** → wa.me/5585987861851
2. **Nosso site / Catálogo online** (faça seu pedido em 2 minutos) → home
3. **Como chegar** → link do Google Maps enviado pelo Ives

Abaixo: nota 4,8 com 67 avaliações (14/12/2026) e avaliações reais do Google, com nome; fotos da fachada e do showroom. `noindex`, cliques medidos por `data-track`. É o endereço que vai na bio do Instagram.

## 7. Identidade visual

Logo da loja (vermelho, amarelo e azul) e o padrão das artes do Instagram: faixas vermelhas, cartões brancos, preço em destaque. Fotos de fachada e loja já coletadas em `clients/propostas/ceara-moveis/img`. Referências adicionais do @lojacearamoveis.

## 8. Arquivos

```
clients/ceara-moveis/site/
  app/            layout, page, moveis/[categoria], movel/[slug], loja, entrega-e-montagem,
                  formas-de-pagamento, duvidas, links, politica-de-privacidade, termos-de-uso,
                  robots.ts, sitemap.ts, llms.txt/route.ts, llms-full.txt/route.ts
  app/painel/     login, lista, produto/[id], novo
  app/api/painel/ login, logout, upload
  components/     site/*, biolink/*, painel/*
  content/        site.ts, categorias.ts, faq.ts
  lib/            store/* (interface, neon, memory), auth/*, seo/* (jsonld, metadata),
                  slug.ts, preco.ts, whatsapp.ts, imagem.ts
  db/schema.sql · scripts/db-migrate.mjs, carga-inicial.mjs (71 produtos + 137 fotos)
  tests/unit/* (vitest) · tests/e2e/* (playwright)
.claude/autopilot.md  (padrão do repositório, criado na Etapa 0)
```

Mais de 10 arquivos e schema novo: **plano grande, espera o ok do Ives**.

## 9. Casos de teste

- **Slug:** acentos, apóstrofo e aspas ("Painel Evo Tv 55'"), nome repetido (duas "Mesa Granito c/ 4 Cadeiras Tubular") gera sufixo, renomear não altera o slug.
- **Preço:** formato R$ 1.049,00; parcela 12x calculada do preço quando o campo está vazio; preço de oferta maior que o preço é rejeitado; preço zero ou negativo é rejeitado.
- **WhatsApp:** mensagem com nome, preço e link do produto codificada corretamente.
- **JSON-LD:** `Product` válido com e sem oferta; produto pausado sai com `OutOfStock`; produto sem foto não quebra.
- **Store:** leitura pública devolve só ativos; produto pausado responde 404 na página e sai do sitemap; ordem das fotos preservada.
- **Auth:** cookie adulterado ou vencido é recusado; rotas `/api/painel/*` sem sessão respondem 401; limite de tentativas de login.
- **Upload:** recusa arquivo que não é imagem e acima do limite; exige sessão.
- **E2E:** home → categoria → produto → link do WhatsApp; login → editar preço → página pública mostra o preço novo; biolink com os 3 botões; `/painel` com `noindex`.

## 10. Riscos

- **Troca de domínio.** O lojacearamoveis.com.br está atrás do Cloudflare com o site do Lovable. Apontar para a Vercel tira o site atual do ar: só com ok do Ives, depois de revisar o diff, e com redirecionamento das URLs antigas.
- **Fotos de fabricante.** A maior parte das fotos é imagem de divulgação das fábricas, a mesma usada por outras lojas; pesa menos em SEO de imagem. Fotos próprias entram pelo painel com o tempo.
- **Arte com preço.** A foto 112 (Cama Box Casal Flex Ortonobre) é uma arte com preço e endereço escritos; se o preço mudar no painel, a foto fica desatualizada.
- **Dados a confirmar.** Endereço com número, horário, razão social e pendências do catálogo (lista em `clients/ceara-moveis/catalogo/pendencias.md`). O site entra com o que a loja publica hoje e cada ponto é um campo de `content/site.ts`.
- **Custos.** Neon e Blob no plano gratuito cobrem este volume (71 produtos, cerca de 11 MB de fotos); confirmar na criação.

## 11. Critério de pronto

Lint, typecheck, testes e build verdes; 3 a 5 ciclos de review local e 2 a 3 na PR; prévia na Vercel com os 71 produtos e o painel funcionando; Lighthouse ≥ 90; diff revisado pelo Ives antes de apontar o domínio.

## Adendo de 28/12/2026 (pedidos do Ives depois do plano)

- **Banco e fotos.** Confirmado: Neon + Vercel Blob, como no painel da Baratão. As fotos ficam em uma coluna JSONB de `produtos` (a ordem da lista é a ordem de exibição), sem tabela `fotos`. As 137 fotos iniciais são estáticas em `public/produtos`; só as novas vão para o Blob.
- **Cache.** Ao salvar no painel, `revalidatePath('/', 'layout')` regera o site inteiro (71 produtos, custo baixo), em vez de tags por página.
- **Template de front.** Referência do Pinterest enviada pelo Ives: cabeçalho com navegação, hero com título à esquerda e produto à direita, faixa de 4 benefícios, cartões de categoria, banner de condição, grade de destaques. Adaptado com a identidade da loja (vermelho, amarelo e azul da logo sobre fundo creme) e as fotos do catálogo e do Instagram.
- **Efeito da hero.** Referência "Sneaker Product Page Hero": o Estofado Jessica Cemara recortado, em 3 cores; ao trocar a cor o móvel sobe e sai, o novo entra por baixo, o fundo assume o tom, o nome da cor passa gigante atrás e um brilho varre a peça (gsap). Respeita "reduzir movimento".
- **Estrutura.** Navegação de loja de móveis: ambiente (`/ambientes/[ambiente]`) → categoria (`/moveis/[categoria]`) → móvel (`/movel/[slug]`), mais `/blog` com 5 artigos escritos a partir de posts do Instagram da loja.
- **Biolink.** `/links` com 3 botões (WhatsApp, catálogo online, Maps), avaliações do Google e fotos da loja.
- **Verificação.** Unitários (vitest) e ponta a ponta (Playwright) cobrindo site, biolink, robots, sitemap, llms.txt e o painel (login, edição, validação, fotos, pausar, excluir). O driver Postgres só é exercitado na prévia da Vercel.
