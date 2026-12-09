# Plano · Front do dashboard da Dra. Islla Paiva (The Clinic)

## Objetivo
Entregar o front de referência do dashboard comercial da Dra. Islla em `clients/islla/dashboard`, com dados de demonstração consistentes, para o Thierry portar ao Saleswork. Fora de escopo: integração real com GHL, API da Meta, autenticação e qualquer alteração no Saleswork.

## Abordagem
App Next.js 16 + Tailwind 4 (mesma base do `clients/bm9-ghl`), em três camadas:
1. `src/lib/metrics.ts`: fórmulas puras da especificação (CPLQ, ROAS, ROI, no-show, gargalo, carteira de renovação); as permissões ficam em `src/lib/permissoes.ts`. É a parte que o Thierry reaproveita como contrato.
2. `src/lib/mock.ts`: dados brutos por campanha/origem; todos os totais são somados a partir deles, então cards, funil e tabelas sempre batem.
3. `src/components/*`: telas (Visão Geral, Pacientes, Cursos, Financeiro) no tema marfim/espresso/champanhe, com funil em espiral em SVG.

Alternativas descartadas: HTML estático único (não vira componente no Saleswork) e Three.js/Spline no funil (pesado para o iPad da Madu).

## Arquivos
- `clients/islla/dashboard/` (novo): configs, `src/app`, `src/lib` (types, mock, metrics, spiral, format + testes), `src/components`.
- `.claude/autopilot.md` (novo) e este plano.

## Casos de teste (vitest)
- Divisão por zero devolve `null` (CPLQ sem qualificados, ROAS sem investimento, no-show sem agendamento passado).
- Pago + Orgânico = total; soma das campanhas = linha Pago.
- Funil: 9 nós na ordem aprovada, monotônico, R$ só em Orçados e Protocolos.
- Gargalo: menor taxa entre passagens com base ≥ 20; `null` quando não há base.
- Medidor de CPLQ: abaixo da meta, no limite (até 10% acima), acima.
- Variação contra o período anterior; `null` quando o anterior é zero.
- Carteira de renovação: faixas de 30/60/90 dias, vencidos e fora da janela.
- Permissões: perfil Atendimento não enxerga receita, ROAS, CPLQ, investimento nem a aba Financeiro.
- Espiral: nós alternam esquerda/direita e descem; o raio diminui.
- Escala de período preserva a ordem do funil.

Verificação visual: build + captura no Playwright (desktop e iPad).

## Decisões (confirmadas pelo Ives em 09/12)
- Funil com 9 nós (o mockup tinha 7, sem Negociação de consulta nem Confirmado).
- Meta de CPLQ inicial de R$ 30, editável na aba Financeiro.

## Decisões assumidas
- Rótulo "Qualificados" sem a palavra "Triagem".
- Logo: monograma provisório até a clínica enviar o arquivo.

## Riscos
- Os números são de demonstração; a tela avisa isso no rodapé.
- A troca de perfil (Dra. × Madu) é só demonstração de visibilidade; o bloqueio real é no backend do Saleswork.

## Pronto quando
Lint, typecheck, testes e build verdes; capturas conferidas nas 4 abas e nos 2 perfis.
