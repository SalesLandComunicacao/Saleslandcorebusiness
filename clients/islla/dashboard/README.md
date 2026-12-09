# Dashboard comercial · The Clinic | Dra. Islla

Front de referência do dashboard da Dra. Islla Paiva, para ser portado ao Saleswork.
**Todos os números são de demonstração.**

## Rodar
```bash
npm install
npm run dev      # http://localhost:3040
npm test         # fórmulas e geometria da espiral
npm run lint && npm run typecheck && npm run build
```

## Onde está cada coisa
| Arquivo | Conteúdo |
|---|---|
| `src/lib/types.ts` | Contrato de dados: o que o Saleswork precisa entregar por campanha/origem |
| `src/lib/metrics.ts` | Fórmulas (CPLQ, ROAS, ROI, no-show, gargalo, renovação) |
| `src/lib/permissoes.ts` | O que cada perfil enxerga |
| `src/lib/spiral.ts` | Geometria do funil em espiral (adapta-se ao número de etapas) |
| `src/lib/mock.ts` | Dados de demonstração; trocar pela leitura real do GHL |
| `src/components/` | Abas Visão Geral, Pacientes, Cursos e Financeiro |

## O que é demonstração e precisa virar real no Saleswork
- **Permissões:** o seletor "Ver como" só mostra o que cada perfil enxerga; neste front todos os dados chegam ao navegador. No Saleswork a API não pode enviar receita, CPLQ, ROAS, investimento nem custos ao perfil Atendimento: o filtro é no servidor.
- **Listas auxiliares** (procedimentos, queixas, motivos de perda, follow-up, cursos): são independentes das linhas de campanha/origem e só acompanham o tamanho do período. Com dado real, saem da mesma base.
- **Gargalo:** menor passagem com base de pelo menos 20 oportunidades e abaixo de 70% (`LIMITE_GARGALO`). O limite é uma proposta; ajustar com o Ives.
- **Atualizar:** só troca o horário; no Saleswork dispara a reconciliação com o GHL.
- **Períodos:** os dados são reescalados a partir dos 30 dias; não há intervalo livre de datas.
- **Custos fixos e metas:** ficam em memória; precisam ser persistidos. Ratear o custo fixo mensal pelos dias do período.
- **Filtro por tipo de contato** (Paciente / Paciente modelo): previsto na especificação, ainda não implementado aqui.
- **Carteira de renovação:** cada paciente deve abrir o card no CRM.
- **Logo:** monograma provisório, até a clínica enviar o arquivo.

## Decisões do Ives (09/12)
- Meta inicial de CPLQ: R$ 30 (editável na aba Financeiro).
- Funil de atendimento com 9 etapas.

## A confirmar
- Etapas e valores do pipeline Cursos.
- Limite do gargalo (70%).
