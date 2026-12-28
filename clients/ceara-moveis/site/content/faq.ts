import { SITE, enderecoLinha } from '@/content/site';

export type Pergunta = { pergunta: string; resposta: string };

/** Respostas escritas só com o que a loja publica (Instagram e ficha do Google). */
export const FAQ: Pergunta[] = [
  {
    pergunta: 'A Ceará Móveis entrega em toda Fortaleza?',
    resposta: 'Sim. A entrega é grátis em toda Fortaleza. Para cidades vizinhas, consulte a disponibilidade pelo WhatsApp antes de fechar o pedido.',
  },
  {
    pergunta: 'Em quanto tempo o móvel chega e é montado?',
    resposta: 'A entrega e a montagem são feitas em até 24 horas depois do pedido confirmado. A montagem é grátis e feita na sua casa.',
  },
  {
    pergunta: 'Como funciona o pagamento na entrega?',
    resposta: 'Você escolhe o móvel, recebe em casa e paga somente na hora da entrega. Não é preciso pagar antes.',
  },
  {
    pergunta: 'Posso parcelar?',
    resposta: 'Sim, em até 12x sem juros no cartão. O valor da parcela aparece na página de cada móvel.',
  },
  {
    pergunta: 'Como faço o pedido pelo site?',
    resposta: 'Abra a página do móvel e toque em "Pedir pelo WhatsApp". A mensagem já vai com o nome e o preço do móvel; a equipe confirma a cor, o endereço e o horário da entrega.',
  },
  {
    pergunta: 'Os móveis têm outras cores?',
    resposta: 'Vários modelos têm mais de uma cor, como mostram as fotos de cada página. Confirme pelo WhatsApp quais cores estão disponíveis no dia.',
  },
  {
    pergunta: 'Onde fica a loja?',
    resposta: `A loja fica na ${enderecoLinha()}. Funciona de segunda a sexta, das 8h às 18h, e aos sábados, das 8h às 14h.`,
  },
  {
    pergunta: 'Posso ver o móvel antes de comprar?',
    resposta: `Sim. Os móveis ficam expostos na loja do ${SITE.endereco.bairro}. Se preferir, peça fotos e vídeos pelo WhatsApp ${SITE.whatsappExibicao}.`,
  },
];
