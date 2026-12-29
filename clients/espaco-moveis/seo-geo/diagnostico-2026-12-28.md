# Espaço Móveis · diagnóstico SEO + GEO

Data: 28/12/2026 · Site: https://lojaespacomoveis.com.br · Método: skill `seo-geo-salesland`

**O negócio em uma frase:** loja de móveis online de Fortaleza (escritório e depósito na Serrinha, sem showroom), que vende pelo WhatsApp com pagamento só na entrega e entrega na capital e Região Metropolitana.

Fontes: `verificar_site.py` em 27/12 (`antes-2026-12-27.json`, 15 páginas) e 28/12 (`verificacao-2026-12-28.json`, 25 páginas de 560 no sitemap), leitura do HTML publicado com `curl` em 28/12 e leitura do código em `clients/espaco-moveis/site`. Entre as duas rodadas nada foi corrigido.

## O que está bom (Visto, 28/12)

- Os robôs de busca e de I.A abrem a home (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, Claude-SearchBot) e o `robots.txt` libera todos.
- Sitemap com 560 endereços; 25 links internos conferidos, nenhum quebrado.
- Página de produto com título, descrição, H1, canonical e JSON-LD `Product` + `Offer` próprios (10 de 10 páginas de produto lidas na amostra).

## Prioridades (em ordem de peso)

### 1. O catálogo não chega no HTML (peso 1: leitura e indexação)

- **Visto:** `https://lojaespacomoveis.com.br/produtos` entrega só "Carregando catálogo…": 0 links de produto no HTML e nenhum H1. A lista é montada no navegador.
- **Visto:** a home tem 8 links de produto e nenhum link de categoria no HTML. Logo, cerca de 530 dos 538 móveis só são alcançáveis pelo sitemap, sem nenhum link interno apontando para eles.
- **Correção:** entregar a listagem pronta no HTML (servidor) e ligar home → categoria → produto.
- Efeito não medido.

### 2. Não existe página de categoria (peso 1 e 2)

- **Visto:** as 20 categorias são o mesmo endereço com filtro (`/produtos?cat=guarda-roupas`). Todas chegam com o mesmo título ("Catálogo de móveis | Espaço Móveis"), a mesma descrição, sem H1 e sem canonical (8 de 8 lidas). O sitemap lista as 20.
- Quem procura "guarda-roupa em Fortaleza" ou "cama box casal Fortaleza" não tem uma página que responda a essa intenção: hoje só a home e a ficha de cada móvel têm texto próprio.
- **Correção:** uma URL por categoria (`/moveis/guarda-roupas`) e por ambiente (`/ambientes/quarto`), com título, descrição, H1, texto, lista de produtos e JSON-LD `ItemList`; os endereços `?cat=` redirecionam (308) para as novas.
- Efeito não medido. Volume de busca por termo não levantado (ver "O que não verifiquei").

### 3. A loja não se declara como entidade (peso 3)

- **Visto:** a home não tem JSON-LD (0 blocos). Não há `FurnitureStore`/`Organization` com nome, telefone, área de entrega, horário e perfis; o FAQ da home (6 perguntas) não tem `FAQPage`; o produto não tem `BreadcrumbList`.
- **Visto:** `https://www.lojaespacomoveis.com.br/` responde 200 sem redirecionar para o domínio sem `www`: o site inteiro existe em dois endereços.
- **Visto:** home sem canonical.
- **Correção:** JSON-LD da loja na home, `FAQPage`, `BreadcrumbList`, canonical em todas as páginas e `www` com redirecionamento 308 (configuração de domínio na Vercel).

## Acabamento (peso 4)

| Achado | Prova (Visto, 28/12) | Correção |
| --- | --- | --- |
| Título da home longo | 73 caracteres | Encurtar para até 60 |
| 404 com sinais trocados | `noindex,index, follow` na página de erro | Tirar o `robots` fixo do layout |
| `lastmod` do sitemap | `new Date()` em `src/app/sitemap.ts`: toda página "muda" a cada deploy | Data real de alteração do produto |
| Imagens sem dimensão | `<img>` sem `width`/`height` na página de produto | Declarar dimensões e `loading="lazy"` nas miniaturas |
| `llms.txt` | 404 | Opcional; efeito é **Hipótese** (ver `o-que-nao-esta-provado.md`). Custa pouco gerar do catálogo |
| 46 nomes de produto repetidos | `src/data/products.json` (ex.: mesmo modelo em categorias diferentes) | Com o painel, o Fernando diferencia pelo nome ou pausa o repetido |
| 25 produtos sem informações e 19 sem medidas | `src/data/products.json` | Preencher pelo painel |

## O que falta fora do código (perguntar ao Fernando)

| Peça | Situação |
| --- | --- |
| Search Console | `[CONFIRMAR: o domínio foi verificado e o sitemap enviado?]` Não há meta de verificação do Google no código, só a do Facebook |
| Bing Webmaster Tools | `[CONFIRMAR]` |
| Medição de visitas e contatos | **Visto:** nenhum GA4, Pixel ou `data-track` no HTML da home. Sem isso não dá para dizer quantos pedidos vêm da busca |
| Perfil da Empresa no Google | `[CONFIRMAR: existe ficha? com que nome, categoria e link?]` A loja vai até o cliente, então cabe ficha de área de atendimento |
| Depoimentos reais | Pendente desde 12/10/2026 |
| Monitor de site fora do ar | `[CONFIRMAR]` |

**O que o projeto não precisa agora:** blog. Só vale se houver perguntas sem página e alguém para manter; primeiro as páginas de categoria.

## O que não verifiquei

- Posição no Google e SERP real dos termos "móvel + Fortaleza" (precisa de Apify ou Search Console).
- Volume de busca por categoria.
- Quantas das 560 URLs estão de fato indexadas (sitemap não é indexação).
- Ficha do Google, Instagram e NAP.
- Se as I.As citam a loja: o teste pelo protocolo `teste-nas-ias.md` não foi feito; a planilha `teste-nas-ias.csv` fica para o Ives ou o time preencher.
- Velocidade em celular (LCP) e Lighthouse.
- A amostra leu 25 de 560 páginas; os achados de listagem valem para as 8 lidas e, pelo código, para as 20 categorias.
