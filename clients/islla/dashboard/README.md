# Dashboard comercial · The Clinic | Dra. Islla

Dashboard externo da Dra. Islla Paiva. Lê os dados da **API de dados do SalesWork**
(https://saleswork.online/docs/api) e, enquanto não há chave configurada, roda em **modo demonstração**
com dados fictícios.

## Rodar
```bash
npm install
npm run dev      # http://localhost:3040
npm test
npm run lint && npm run typecheck && npm run build
```

## Ligar nos dados reais
1. No SalesWork, abrir o cliente → **Chaves de API** → gerar uma chave de **leitura**.
2. Copiar `.env.example` para `.env.local` (ou cadastrar as variáveis na Vercel) e preencher:
   - `SALESWORK_CHAVE`: a chave `swk_...`.
   - `DASH_SENHA_ADMIN` e `DASH_SENHA_EQUIPE`: senhas da Dra. e da Madu, diferentes entre si e com 12 caracteres ou mais.
3. Subir de novo. O selo "Demonstração" some e aparece a tela de senha.

Com chave e sem senhas válidas, o dashboard não serve nada (evita publicar receita sem proteção).
Para abrir sem senha de propósito, defina `DASH_ACESSO_ABERTO=sim`: qualquer pessoa com o link vê tudo, inclusive receita e custos. Para voltar a exigir senha, apague a variável e publique de novo.
Para proteger a demonstração por senha (sem chave), defina as duas senhas e também `DASH_SEGREDO_SESSAO`.

## Como os números são montados (modo real)
Tudo em `src/lib/saleswork/mapear.ts`, com testes. O dashboard pede ao SalesWork os pipelines, as
oportunidades, o histórico de etapas e o investimento da Meta, e monta o funil **por coorte**: dos leads
criados no período, até onde cada um chegou.

Convenções do CRM das quais o cálculo depende:
- Pipelines chamados **Atendimento**, **Follow-up**, **Pós-venda** e **Cursos**.
- Atendimento com 7 etapas, de Recepção a Compareceu, nessa ordem.
- Pós-venda com **Paciente** na 1ª etapa (orçamento aberto) e **Protocolo fechado** na 2ª.
- **O valor nativo da oportunidade no Pós-venda é o valor do orçamento e, depois, da venda.** A API não envia campos personalizados, então o valor não pode ficar em campo personalizado (os campos "Valor do orçamento" e "Valor fechado" foram apagados do CRM em 10/12). O dashboard avisa quando há protocolo fechado sem valor. O mesmo vale para o valor da matrícula no pipeline Cursos.
- "Orçado" = oportunidade no Pós-venda com valor preenchido (ou já fechada). Sem valor, conta só como compareceu.
- **Protocolo fechado também deve ser marcado como Ganho.** Os cards contam quem chegou à etapa Protocolo fechado ou está como Ganho; o gráfico de receita mensal vem do SalesWork, que conta o que foi ganho.
- Pós-venda sem lead de origem (paciente antigo que voltou direto, ou lead criado mais de 90 dias antes do período) fica fora do funil e da receita dos cards; o dashboard avisa quantos são e quanto somam.
- Lead = oportunidade que está ou já esteve no Atendimento, ou que está no Follow-up.
- Recuperados pelo follow-up: cada lead conta uma vez, na etapa de onde voltou por último no período; a venda fechada depois da primeira volta é creditada a essa etapa. Quem está ou já esteve no pipeline Cursos conta só na aba Cursos.
- O Pós-venda pode ser a mesma oportunidade movida ou uma nova do mesmo contato, criada depois do lead.
  Use um modelo só: se a oportunidade for movida e a automação também criar uma nova, as duas com valor, a receita conta em dobro.

## O que a API do SalesWork ainda não entrega
A v1 não tem agendamentos nem campos personalizados. Esses blocos aparecem como "Ainda não disponível":

| Bloco | O que falta na API |
|---|---|
| No-show e show-up | Status dos agendamentos (compareceu / faltou) |
| Tempo de resposta e "agendados por outros" | Horário do repasse da I.A e da 1ª resposta humana |
| Motivos de perda | Campo "Motivo de perda" da oportunidade |
| Procedimentos, queixas, primeira vez | Campos do contato e da oportunidade |
| Carteira de renovação e retenção | Procedimento fechado e data do procedimento |
| Paciente modelo | Campo "Tipo de contato" |
| Matrículas por curso | Campo com o nome do curso (hoje aparece só o total) |
| Consultas de R$ 250 pagas | Campo "Consulta paga" |

Quando a API passar a enviar esses dados, basta preencher os campos correspondentes em
`servidor/dados.ts` e tirar o bloco de `SEM_DADO_NA_API`.

## Onde está cada coisa
| Arquivo | Conteúdo |
|---|---|
| `src/lib/types.ts` | Contrato de dados das telas (`DadosDashboard`) e a regra de contagem do funil |
| `src/lib/metrics.ts` | Fórmulas (CPLQ, ROAS, ROI, no-show, gargalo, renovação, custos fixos do período) |
| `src/lib/periodos.ts` | Intervalos de datas de cada período e do período de comparação |
| `src/lib/saleswork/` | Cliente HTTP da API e conversão das respostas para o contrato |
| `src/lib/servidor/` | Carga dos dados (com guarda de 5 min), sessão por senha e controle de acesso |
| `src/lib/recorte.ts` | Tira os valores em dinheiro da resposta para o perfil Atendimento, no servidor |
| `src/lib/mock.ts` | Dados fictícios do modo demonstração |
| `src/app/api/` | Rotas `dados`, `atualizar`, `login` e `logout` |
| `src/components/` | Abas Visão Geral, Pacientes, Cursos e Financeiro |

## Acesso
- Uma senha por perfil. A da equipe não recebe valores em dinheiro, meta de CPLQ nem avisos de operação: o corte é feito no servidor (`recorte.ts`).
- Sessão de 7 dias em cookie assinado. "Sair" apaga o cookie do navegador; para derrubar todas as sessões de uma vez (aparelho perdido, troca de funcionária), troque uma das senhas.
- O login aceita 5 tentativas por origem; depois disso bloqueia até passarem 15 minutos sem nova tentativa. Esse contador vive na memória do servidor; ao publicar na Vercel, criar também uma regra de rate limit no Firewall para `/api/login`.

## Limites conhecidos
- **Sem teste contra a API real:** ainda não existe chave para este cliente. A integração foi conferida
  com testes e com uma API simulada que segue a documentação. Validar os números com a primeira chave.
- **Metas e custos fixos** não existem na API: o admin ajusta na aba Financeiro e o navegador guarda
  até a sessão terminar (ao sair, ao vencer os 7 dias ou ao entrar outro perfil, é preciso redigitar; não sincroniza entre aparelhos).
- **Guarda de 5 minutos e limite de uma coleta por minuto** ficam na memória de cada instância do servidor: com mais de uma instância, o Atualizar pode levar até 5 minutos para aparecer. Meta inicial de CPLQ: R$ 30.
- **Receita mensal (12 meses):** usa a série `trend` do `/resumo` do SalesWork (com `base=movimento`), pelas regras de lá. Conferir com a primeira chave se ela agrupa pela data do fechamento.
- **Anúncios de curso:** todo o investimento da Meta entra no CPLQ e no ROAS de pacientes, mesmo o de campanhas de curso (os leads delas vão para a aba Cursos). Se houver campanha de curso, separar por nome de campanha.
- **Follow-up:** "fecharam" só enxerga leads criados até 90 dias antes do início do período.
- **Atualizar:** pede a coleta ao SalesWork e acompanha por até 40 segundos; no máximo uma coleta por minuto.
- **Histórico de etapas:** só existe a partir de quando o SalesWork começou a gravar. Sem ele, vale a etapa
  atual: uma oportunidade que já está no Pós-venda e não tem histórico de Atendimento fica sem lead de
  origem (aparece no aviso, não no funil).
- **Gargalo:** menor passagem com base de pelo menos 20 oportunidades e abaixo de 70%. O limite é uma proposta.
- **Períodos:** não há intervalo livre de datas.
- **Logo:** monograma provisório, até a clínica enviar o arquivo.

## A confirmar com o Ives
- Regra de contagem do funil: coorte (adotada) ou evento.
- Etapas e valores do pipeline Cursos.
- Limite do gargalo (70%).
