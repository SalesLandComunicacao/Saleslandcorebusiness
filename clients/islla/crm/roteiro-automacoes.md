# Roteiro das automações · Dra. Islla Paiva (The Clinic)

Para montar no construtor de workflows do GHL (a API não cria workflow). IDs de pipelines, etapas e campos: `estado-subconta.md`.
A I.A de atendimento (2 mensagens + D0.1/D0.2) roda no n8n, com o Thierry; aqui ficam só os gatilhos do CRM.

Regra geral do WhatsApp oficial: fora da janela de 24h só sai **template aprovado pela Meta**. Todo passo marcado com (template) depende dessa aprovação. A API oficial não envia para grupo: avisos internos vão por notificação do app do CRM ou por um número separado.

## Já existem (vieram do modelo Sales Clinic): revisar, não recriar
| Workflow | Conferir |
|---|---|
| Cria lead | Cria a oportunidade em Atendimento › Recepção; preencher Tipo de contato = Paciente por padrão e Canal/Origem quando vier de anúncio |
| Envia mensagem 2.0 | Continua apontando para o webhook do n8n da Islla |
| IA_OFF | Etiqueta `ia_off` pausa a I.A quando a Madu assume |
| Vendas_off | Manter como no modelo |

## Atendimento
| # | Gatilho | Condição | Ação |
|---|---|---|---|
| A1 | A I.A identifica que o lead é de cursos (webhook do n8n) ou a Madu marca Tipo de contato = Aluna | Em qualquer etapa do Atendimento | Tipo de contato = Aluna; mover a oportunidade para Cursos › Interesse (sai do Atendimento); etiqueta `ia_off`; notificar a Madu |
| A2 | Lead respondeu a 1ª mensagem da I.A | Está em Recepção | Mover para Atendimento I.A |
| A3 | I.A concluiu as 2 perguntas (webhook do n8n) | — | Mover para Qualificado; etiqueta `ia_off`; notificar a Madu com o resumo (nome, primeira vez, queixa); atribuir a oportunidade à Madu |
| A4 | Madu apresentou a avaliação de R$ 250 | Manual | Madu move para Negociação de consulta |
| A5 | Agendamento criado no calendário "Avaliação · Dra. Islla" | — | Mover para Agendado; mensagem de confirmação do agendamento com data, hora e endereço |
| A6 | 1 dia antes do agendamento | Status agendado | (template) Confirmação D-1 com botões Confirmo / Preciso remarcar |
| A7 | Resposta "Confirmo" | — | Mover para Confirmado; status do agendamento = confirmado |
| A8 | Resposta "Preciso remarcar" | — | Tarefa para a Madu remarcar; notificar |
| A9 | 2 horas antes do agendamento | Status confirmado ou agendado | (template) Lembrete com endereço: Av. Santos Dumont, 1510, sala 605, Manhattan Square Garden |
| A10 | Status do agendamento = compareceu | — | Mover para Compareceu; criar oportunidade em Pós-venda › Paciente |
| A11 | Status do agendamento = no-show | — | Tarefa para a Madu reagendar; se não reagendar em 2 dias, marcar Perdido (motivo: Sem retorno) |
| A12 | 2h sem resposta do lead | Em Atendimento I.A, dentro da janela de 24h | Mover para Follow-up › D0.1 (a I.A manda o D0.1) |
| A13 | Oportunidade parada há mais de 2 dias | Em Qualificado ou Negociação de consulta | Notificar a Madu; mover para Follow-up › D3 ligação |
| A14 | Oportunidade marcada como Perdida | — | Exigir Motivo de perda; mover para Follow-up › Reciclo |

## Follow-up
| # | Etapa | Quando | Ação |
|---|---|---|---|
| F1 | D0.1 | 2h sem resposta | Mensagem da I.A (n8n), dentro da janela de 24h |
| F2 | D0.2 | Mais 20h sem resposta, ainda na janela | 2ª mensagem da I.A (n8n) |
| F3 | D3 ligação | 3 dias | Tarefa para a Madu ligar; registrar o resultado |
| F4 | D7 vídeo | 7 dias | (template) Mensagem com o vídeo da Dra. sobre Full Face 3D |
| F5 | D15 | 15 dias | (template) Última tentativa, com foto de resultado da queixa |
| F6 | Reciclo | Sem resposta após D15 | Etiqueta `follow_up`; fica para campanhas futuras |
| F7 | Qualquer etapa | Lead respondeu | Tirar do Follow-up; voltar para Atendimento › Qualificado; notificar a Madu |

## Pós-venda
| # | Gatilho | Ação |
|---|---|---|
| P1 | Entrou em Paciente | Tarefa para a Madu registrar o orçamento no **valor da oportunidade** (campo nativo) e a Consulta paga |
| P2 | Movido para Protocolo fechado | Exigir Procedimento fechado, Data do procedimento e o **valor da oportunidade** atualizado com o valor vendido; marcar a oportunidade como **Ganho** (o gráfico de receita mensal do dashboard conta o que foi ganho); etiqueta `pos_venda` |
| P3 | 1 dia após a Data do procedimento | Tarefa para a Madu: "como você está?" + pedido de avaliação no Google e de indicação |
| P4 | 3 dias após | Tarefa para a Madu: acompanhamento |
| P5 | Procedimento = toxina botulínica, 110 dias após | Mover para Botox 120d; tarefa para a Madu chamar para renovar |
| P6 | Procedimento = preenchimento ou Full Face, 170 dias após | Mover para Preenchimento/Full Face 180d; tarefa para a Madu |
| P7 | Procedimento = tecnologia (ex.: Ultraformer), 170 dias após | Mover para Tecnologias 180d; tarefa para a Madu |

Renovação de paciente da casa passa sempre pela Madu: a automação só cria a tarefa e o lembrete, não envia oferta sozinha.

## Cursos
| # | Gatilho | Ação |
|---|---|---|
| C1 | Entrou em Interesse | Notificar a Madu; ela envia as artes com o plano de aula e move para Material enviado |
| C2 | 7 dias em Material enviado sem resposta | Tarefa para a Madu retomar (o ciclo é longo, cerca de 2 meses) |
| C3 | Movido para Matriculada | Registrar o curso e o valor da matrícula no **valor da oportunidade**; notificar a Dra. |

## Valor da venda: sempre no campo nativo da oportunidade
O dashboard lê o **valor da oportunidade** (campo nativo do GHL) como orçamento e, depois, como venda. A API do SalesWork não envia campos personalizados, por isso os campos "Valor do orçamento" e "Valor fechado" foram apagados da subconta em 10/12: a Madu preenche direto o valor da oportunidade.

A oportunidade só conta como "orçada" no dashboard quando tem valor. A14 (Perdido → Follow-up › Reciclo) vale para qualquer pipeline: o dashboard já trata orçamento perdido e aluna perdida sem contar como lead novo.

## Regras de preenchimento (validar na mudança de etapa)
- Origem obrigatória em todo contato.
- Agendado exige data e hora no calendário.
- Protocolo fechado exige procedimento, valor e data.
- Perdido exige motivo.
- Só a Madu move cards manualmente.

## Dependem da clínica
- Textos das mensagens e templates (confirmação, D7, D15, 120/180 dias): mensagens pré-prontas da Madu e aprovação da Dra.
- Vídeo do Full Face 3D e fotos de resultado por queixa.
- Lista de tecnologias do ciclo de 180 dias e ficha de procedimentos com valores.
- Etapas definitivas do pipeline Cursos.
