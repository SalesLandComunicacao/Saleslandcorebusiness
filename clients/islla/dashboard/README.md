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
| `src/lib/types.ts` | Contrato de dados. `DadosDashboard` lista tudo o que as telas consomem; o topo do arquivo traz a regra de contagem do funil |
| `src/lib/metrics.ts` | Fórmulas (CPLQ, ROAS, ROI, no-show, gargalo, renovação) |
| `src/lib/permissoes.ts` | O que cada perfil enxerga |
| `src/lib/spiral.ts` | Geometria do funil em espiral (adapta-se ao número de etapas) |
| `src/lib/mock.ts` | Dados de demonstração; trocar pela leitura real do GHL |
| `src/components/` | Abas Visão Geral, Pacientes, Cursos e Financeiro |

## O que é demonstração e precisa virar real no Saleswork
- **Permissões:** o seletor "Ver como" só mostra o que cada perfil enxerga; neste front todos os dados chegam ao navegador. No Saleswork a API não pode enviar receita, CPLQ, ROAS, investimento nem custos ao perfil Atendimento: o filtro é no servidor.
- **Listas auxiliares:** procedimentos, queixas e "primeira vez" são repartidos a partir dos totais dos cards; motivos de perda, follow-up e cursos têm base própria no mock. Com dado real, cada uma é uma consulta própria, com a forma descrita em `DadosDashboard`.
- **Regra de contagem do funil:** por coorte (leads que entraram no período e até onde chegaram), descrita no topo de `types.ts`. É o que mantém o funil decrescente. Se a decisão for contar por evento, o funil e os tooltips precisam mudar.
- **Custos fixos:** o contrato entrega o valor mensal cheio; o rateio pelos dias do período é feito por `ratearCustos` (mês de 30 dias na demonstração; no real, usar `inicio` e `fim` do período e os dias reais de cada mês).
- **`dadosDoPeriodo` em `mock.ts`:** monta o `DadosDashboard` inteiro e serve de exemplo de resposta. As telas ainda leem as peças do mock direto; ao portar, trocar por uma única consulta.
- **Minigráfico do card de leads:** série fixa; no real, leads por dia do período.
- **Gargalo:** menor passagem com base de pelo menos 20 oportunidades e abaixo de 70% (`LIMITE_GARGALO`). O limite é uma proposta; ajustar com o Ives.
- **Atualizar:** só troca o horário; no Saleswork dispara a reconciliação com o GHL.
- **Períodos:** os dados são reescalados a partir dos 30 dias; não há intervalo livre de datas.
- **Custos fixos e metas:** ficam em memória; precisam ser persistidos.
- **Receita mensal:** no real é por data de fechamento; os cards são por coorte. Na demonstração os dois batem de propósito.
- **Período de comparação:** regra por tipo de período descrita em `linhasAnteriores` (`types.ts`).
- **Filtro por tipo de contato** (Paciente / Paciente modelo): previsto na especificação, ainda não implementado aqui.
- **Carteira de renovação:** cada paciente deve abrir o card no CRM.
- **Logo:** monograma provisório, até a clínica enviar o arquivo.

## Decisões do Ives (09/12)
- Meta inicial de CPLQ: R$ 30 (editável na aba Financeiro).
- Funil de atendimento com 9 etapas.

## A confirmar
- Regra de contagem do funil: coorte (adotada aqui) ou evento.
- Etapas e valores do pipeline Cursos.
- Limite do gargalo (70%).
