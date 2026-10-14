# Espaço Móveis — site catálogo com pedido pelo WhatsApp

Loja de móveis online de Fortaleza (Serrinha, ao lado do Aeroporto). Instagram: @espacomoveisloja (22 mil seguidores). Modelo: a pessoa escolhe no site, monta o pedido e envia pronto para o WhatsApp da loja (85 92005-8385). Pagamento só na entrega.

## Pastas

- `site/` — Next.js 16 + Tailwind 4, estático (469 páginas). No ar em https://espaco-moveis-ten.vercel.app (projeto Vercel `espaco-moveis`; o alias espaco-moveis.vercel.app é de outra empresa). Deploy: `cd site && vercel deploy --prod`. Domínio alvo `lojaespacomoveis.com.br`.
- `catalogos/` — PDFs do Drive "CATALOGO IA" da loja (fonte atual, definida pelo Ives em 12/10/2026); `catalogos/antigo/` guarda o Drive "PDF's - Espaço móveis" + `FAQ/FAQ.xlsx` com as respostas padrão da loja (localização, pagamento, crediário, MDF x MDP).

## Dados dos produtos

`site/src/data/products.json` — 538 produtos únicos em 20 categorias, extraídos dos PDFs (template Canva 810x1440, parser `scripts/parse_c2.py`). Campos: `name`, `cat`, `variants` (cores), `images`, `avista`, `parcel`, `n` (parcelas), `total`, `dims`, `info`.

Fotos recortadas das páginas dos catálogos em `site/public/produtos/*.webp` (até 4 por produto, uma por variante de cor).

Regras usadas na extração:
- Preço à vista = valor "R$" da coluna direita (À VISTA); total no cartão = coluna esquerda (12X). Selo promocional (fonte menor, desenhado por cima) tem prioridade sobre o preço base.
- Páginas duplicadas (mesmo nome + preço) viraram variantes de cor com galeria.
- Para atualizar: trocar os PDFs em `catalogos/`, rodar `scripts/fetch_all.py` → `parse_c2.py` → `finalize.py` → `clean_badge.py` e copiar `products.json` + imagens.

## Pendências com o cliente

- Depoimentos reais (destaque "Depoimentos" do Instagram) para substituir a prova social numérica.
- Quando um PDF tem o selo "Mês das Mães" com preço promocional colado por cima, o site usa o preço do selo (é o visível). Confirmar com a loja se a promoção ainda vale.
