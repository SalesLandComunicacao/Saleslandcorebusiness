# Site — Deputado Antônio Henrique 45111

Landing page de campanha (eleições 2026). Objetivo único: converter visitante
em membro do grupo de WhatsApp da campanha.

**Stack:** Next.js 16 (App Router, Turbopack) · Tailwind CSS 4 · TypeScript.
Página 100% estática, sem backend.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Seções

| # | Componente | Função |
|---|---|---|
| 1 | `Hero` | Layout oficial da campanha + slogan + CTA para o grupo |
| 2 | `ProvaSocial` | Números da trajetória, citação de Ciro Gomes, títulos honoríficos |
| 3 | `Whatsapp` | O que a pessoa ganha entrando no grupo + CTA |
| 4 | `Historia` | Biografia em ordem cronológica, 11 marcos com fotos |
| 5 | `CtaFinal` | Repetição do CTA sobre foto de campanha |
| 6 | `Footer` | Identificação legal da propaganda eleitoral |

Link do grupo e dados legais centralizados em `src/lib/campanha.ts`.

## Identidade visual

Extraída por amostragem do próprio layout oficial (`public/fotos/hero-layout.webp`):

- Azul `#014984` · Amarelo `#FED724` · Azul escuro `#012A4F` · Creme `#F6F5EC`

**Tipografia — atenção.** A referência (site do Ciro Gomes) usa **VVDS Fifties**,
uma fonte **paga**, servida a partir do domínio deles. Não é Google Font e não
pode ser copiada. O site usa **Archivo variável** (licença SIL, livre), que tem o
mesmo sistema de eixo de largura da Fifties — expandida nos títulos (`.display`,
`font-stretch: 118%`) e condensada na UI (`.ui-cond`, `font-stretch: 84%`).
Se a campanha licenciar a Fifties, a troca é só nas duas classes em `globals.css`.

## Rodapé legal e verificação no Meta

O rodapé traz `ANTÔNIO HENRIQUE · CNPJ 68.462.033/0001-97 · PSDB`. Esse é o dado
que o Meta cruza para aprovar a isenção de responsabilidade ("rótulo") das
campanhas de anúncio.

**Pendências para fechar a verificação da entidade** — o Meta costuma exigir,
além do CNPJ e do site no ar:

- [ ] E-mail com domínio igual ao do site (ex.: `contato@antoniohenrique.com.br`)
- [ ] Telefone da campanha
- [ ] Endereço da entidade

Sem esses três, o site sobe mas pode não fechar a verificação.

## Pendências de conteúdo

- [ ] **Fonte da citação atribuída a Ciro Gomes** (`ProvaSocial.tsx`). Não foi
      localizado registro público da declaração. Atribuir fala a pessoa real sem
      lastro é risco na Justiça Eleitoral e na política do Meta. Confirmar antes
      do go-live.
- [ ] Domínio de produção — `metadataBase` em `layout.tsx` está apontando para
      `antoniohenrique.com.br` (placeholder). Ajustar para o domínio real.
