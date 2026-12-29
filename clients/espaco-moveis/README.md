# Espaço Móveis — site catálogo com pedido pelo WhatsApp

Loja de móveis online de Fortaleza (Serrinha, ao lado do Aeroporto). Instagram: @espacomoveisloja (22 mil seguidores). Modelo: a pessoa escolhe no site, monta o pedido e envia pronto para o WhatsApp da loja (85 92005-8385). Pagamento só na entrega.

## Pastas

- `site/` — Next.js 16 + Tailwind 4. Catálogo em banco (Neon Postgres) e fotos novas no Vercel Blob, com painel da loja em `/painel`. Projeto Vercel `espaco-moveis` (o alias espaco-moveis.vercel.app é de outra empresa). Domínio: `lojaespacomoveis.com.br`. Detalhes em `site/README.md`.
- `seo-geo/` — diagnóstico e registros técnicos da skill `seo-geo-salesland`.
- `catalogos/` — PDFs do Drive "CATALOGO IA" da loja (fora do git); `catalogos/antigo/` guarda o Drive "PDF's - Espaço móveis" + `FAQ/FAQ.xlsx` com as respostas padrão da loja.

## Dados dos produtos

Desde a entrega do painel (dez/2026) **o banco é a fonte da verdade**: o Fernando edita nome, preços, cores, medidas, informações e fotos em `/painel`, e o site se atualiza na hora.

`site/src/data/products.json` (538 produtos extraídos dos PDFs em 12/10/2026 pelo parser `scripts/parse_c2.py`) é só a carga inicial do banco e o catálogo de desenvolvimento. Rodar o pipeline de PDFs de novo **não** atualiza o site.

Regras usadas na extração original:
- Preço à vista = valor "R$" da coluna direita (À VISTA); total no cartão = coluna esquerda (12X). Selo promocional tem prioridade sobre o preço base.
- Páginas duplicadas (mesmo nome + preço) viraram variantes de cor com galeria.

## Pendências com o cliente

- Depoimentos reais (destaque "Depoimentos" do Instagram) para substituir a prova social numérica.
- Quando um PDF tem o selo "Mês das Mães" com preço promocional colado por cima, o site usa o preço do selo (é o visível). Confirmar com a loja se a promoção ainda vale.
