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
    resposta: 'A entrega e a montagem são grátis e feitas em até 24 horas depois do pedido confirmado. O móvel chega e já é montado na sua casa, sem esperar o montador em outro dia.',
  },
  {
    pergunta: 'Os móveis são de pronta entrega?',
    resposta: 'Sim. A loja trabalha com pronta entrega: o móvel que você escolhe já está na loja, sem encomenda e sem espera. A equipe confirma a cor pelo WhatsApp na hora do pedido.',
  },
  {
    pergunta: 'Como funciona o pagamento na entrega?',
    resposta: 'Você escolhe o móvel, recebe em casa e só paga quando ele estiver montado e conferido. Não é preciso pagar antes.',
  },
  {
    pergunta: 'Posso parcelar?',
    resposta: 'Sim, em até 12x sem juros no cartão. O valor da parcela aparece na página de cada móvel.',
  },
  {
    pergunta: 'Tem desconto para pagamento à vista?',
    resposta: 'Sim, a loja dá desconto especial à vista. Quando o móvel tem preço à vista cadastrado, ele aparece na página; nos demais, pergunte o valor pelo WhatsApp.',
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
