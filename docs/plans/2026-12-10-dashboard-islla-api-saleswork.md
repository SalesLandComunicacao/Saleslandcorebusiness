# Dashboard Islla · ligar na API de dados do SalesWork

## Objetivo
O dashboard deixa de ser só um front de referência: passa a ler a API de dados do SalesWork (v1) no
servidor e continua funcionando em modo demonstração enquanto a clínica não tem chave.

## Abordagem
- Rotas de API no próprio Next (`/api/dados`, `/api/atualizar`, `/api/login`, `/api/logout`); a chave fica só no servidor.
- `saleswork/mapear.ts` converte pipelines, oportunidades, histórico de etapas e Meta no contrato `DadosDashboard`, com o funil por coorte.
- Acesso por senha, uma por perfil, com cookie assinado; o recorte de valores do perfil Atendimento é feito no servidor.
- Blocos que a API não cobre (agendamentos e campos personalizados) aparecem como "Ainda não disponível".
- As telas passam a receber `DadosDashboard` por propriedade, em vez de ler o mock direto.

## Casos de teste
Intervalos e período de comparação; funil por coorte (lead parado, que esfriou para o follow-up, que
recebeu orçamento em oportunidade nova, que fechou na mesma oportunidade, paciente antigo, aluna,
fora do período); follow-up por evento; cursos; sessão (vencida, adulterada, senha trocada); recorte por perfil.

## Riscos
- Sem chave real: a integração foi validada só com testes e com uma API simulada.
- O cálculo depende dos nomes e da ordem das etapas no CRM (listados no README).

## Critério de pronto
Lint, tipos, testes e build verdes; modo demonstração e modo real conferidos no navegador.
