# Estado da subconta após a construção (09/12/2026)

## Pipelines e etapas (IDs para o n8n e o Saleswork)

### Atendimento · `YK1dUpnEgU7TGRSVb4BV`
- Recepção · `194ff9dd-dc70-4ba1-8a55-43767c1783cf`
- Atendimento I.A · `c00c4d45-2784-4d2c-acbb-ce95df716506`
- Qualificado · `3b6ba70d-7b60-415e-a9d9-e7babb3b3aac`
- Negociação de consulta · `e5f58ff6-f3ad-4999-9bc1-0ee6abf2dc4d`
- Agendado · `1d8bebfd-d648-4a95-bbda-676b186d1ae7`
- Confirmado · `089f5cea-70e1-42c4-9798-50815f8ac50b`
- Compareceu · `3af54d8f-6f36-4faf-9786-92020a148e54`

### Pós-venda · `lGH3HN9p8bG8pXW2RZi5`
- Paciente · `2b9cadd4-39d6-4331-89ce-824061af4e4b`
- Protocolo fechado · `34226616-3b4b-436b-afc6-9c72dfe5f327`
- Botox 120d · `8f7a72e8-1887-4caa-86a8-a8d4dc5d9680`
- Preenchimento/Full Face 180d · `6cb82a8b-3298-4949-83ce-1f48f12c07d1`
- Tecnologias 180d · `4b4a759d-2b42-4695-bfba-57cbd442fed8`

### Follow-up · `GR53ixbtAZ6D42gQlDhH`
- D0.1 · `dceeaae2-58b1-4d3a-b5b6-1b29f6aa9dff`
- D0.2 · `f9b21266-7905-468a-b7b3-1dfef2a9c8ac`
- D3 ligação · `7748a7d8-0f85-4d39-9e07-9a16f133d349`
- D7 vídeo · `16b6ffd3-f176-4373-a11c-28b7fda0aa88`
- D15 · `d3cadf2e-93d1-4284-bde5-da12172585c5`
- Reciclo · `ec5a11a3-dbf5-45d0-afdc-c692ebc834e0`

### BLOQUEADOS(colaboradores) · `RpNOEezjo6M0FKLzo23p`
- Operadores · `c1459bd1-c1ea-40f7-9af0-7063378ad45b`

### Cursos · `38qIIvK0DJgL1HFxpdvO`
- Interesse · `1edecc49-b63d-4155-81d2-ccfeb84b89d1`
- Material enviado · `e2179ae4-9242-4e72-85be-03bc5db0aa8e`
- Negociação · `79d7e443-1210-4515-86ac-d9b2f3b62e64`
- Matriculada · `14133b1f-a2d3-4cd6-8c16-06194e873096`

## Campos personalizados

### Contato
- link_agenda · TEXT · `contact.link_agenda` · `421riumhNWPz9e2N3Ssh`
- Campanha / anúncio · TEXT · `contact.campanha__anncio` · `DVIvTK3oqhquTtnJjJuj`
- Queixa principal · TEXT · `contact.queixa_principal` · `HYtgw8pDl2nAOJHR5CdU`
- Canal · SINGLE_OPTIONS · `contact.canal` · `LPvHccMnoLixg7A6Gzn5` · opções: Pago; Orgânico
- Primeira vez? · SINGLE_OPTIONS · `contact.primeira_vez` · `YfASkFQlt8t4P7t2E0Kv` · opções: Sim; Não
- Tipo de contato · SINGLE_OPTIONS · `contact.tipo_de_contato` · `ZwVr2yIacUjiJ1sS70Cw` · opções: Paciente; Aluna; Paciente modelo
- Idade · NUMERICAL · `contact.idade` · `evWdBETPJdorYkmow7Dc`
- Origem · SINGLE_OPTIONS · `contact.origem` · `foc9XxV3Ovkx1772YEjj` · opções: Instagram Dra. Islla; Instagram The Clinic; WhatsApp; Link da bio; Indicação de paciente; Paciente antigo; Campanhas / anúncios; Google; Indicação de alunas / profissionais; Cursos, mentorias e eventos
- Observações de saúde · LARGE_TEXT · `contact.observaes_de_sade` · `hdX9DTls74yVvjSwAMzs`
- Observação · LARGE_TEXT · `contact.observao` · `jgkA4DghlA1AEltlmnuV`
- Procedimento ou curso de interesse · TEXT · `contact.procedimento_ou_curso_de_interesse` · `qnbz2oCgE3xrCZhGWkJL`
- Alguma observação? · LARGE_TEXT · `contact.alguma_observacao` · `zJThyvwCWTrBm9B1QDcF`

### Oportunidade
O valor do orçamento e da venda fica no **valor nativo da oportunidade** (os campos personalizados de valor foram apagados em 10/12).
- Origem · MULTIPLE_OPTIONS · `opportunity.origem` · `SKI7ONneTPCWMI3ZYpun` · opções: Meta ADS; Indicação; Orgânico
- Data do procedimento · DATE · `opportunity.data_do_procedimento` · `iGtOvPQwW7ZPcHDlqEio`
- Consulta paga (R$ 250) · SINGLE_OPTIONS · `opportunity.consulta_paga_r_250` · `jdALdHhiaLZsqd7SyC4O` · opções: Sim; Não; Abatida no procedimento
- Procedimento fechado · TEXT · `opportunity.procedimento_fechado` · `sCVQo3b27wnQVmZIX4KK`
- Motivo de perda · SINGLE_OPTIONS · `opportunity.motivo_de_perda` · `xZY725ZLXwtPgxzu6sll` · opções: Preço / orçamento alto; Indeciso / adiou o procedimento; Sem retorno; Indisponibilidade de agenda; Escolheu outro profissional; Outros

## Calendários
- Avaliação · Dra. Islla · event · 60 min · `nadVACZ3KnF5KzXmLiHl`
