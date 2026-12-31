/**
 * Fonte única dos dados da marca. Site, biolink e dados estruturados leem daqui.
 * Origem de cada dado está anotada; o que a loja ainda não confirmou está em PENDENTE.
 */
export const SITE = {
  nome: 'Ceará Móveis',
  nomeCompleto: 'Loja Ceará Móveis',
  dominio: 'lojacearamoveis.com.br',
  url: 'https://lojacearamoveis.com.br',
  slogan: 'Seu móvel chegando até você',
  descricao:
    'Loja de móveis no Jangurussu, em Fortaleza: roupeiros, cozinhas, camas box, sofás, mesas e painéis para TV a pronta entrega, em até 12x sem juros, com entrega e montagem grátis em até 24 horas.',
  // Definido pelo Ives em 28/12/2026 (mesmo número do Instagram, da ficha do Google e do letreiro da fachada).
  whatsapp: '5585987861851',
  whatsappExibicao: '(85) 98786-1851',
  instagram: 'https://www.instagram.com/lojacearamoveis/',
  instagramUser: '@lojacearamoveis',
  // Endereço como a loja publica nas artes e legendas do Instagram (30/10/2026).
  // O número 1920 aparece na foto da fachada enviada em 30/12/2026.
  // PENDENTE: confirmar o CEP com a loja (a ficha do Google mostra "R. Valparaíso", sem número).
  endereco: {
    rua: 'Av. Val Paraíso, 1920',
    bairro: 'Jangurussu',
    cidade: 'Fortaleza',
    uf: 'CE',
    cep: '60870-440', // CEP da ficha do Google
  },
  geo: { lat: -3.8462689, lng: -38.5187439 }, // ficha do Google
  // Link do Maps enviado pelo Ives em 28/12/2026 (ficha "Loja Ceará Móveis").
  maps: 'https://www.google.com/maps/search/?api=1&query=Loja%20Cear%C3%A1%20M%C3%B3veis&query_place_id=ChIJqTZoBDdQxwcRnKWoQ92qykQ',
  mapsEmbed: 'https://www.google.com/maps?q=-3.8462689,-38.5187439&z=16&output=embed',
  // Horário da ficha do Google em 14/12/2026. PENDENTE: confirmar.
  horario: [
    { dias: 'Segunda a sexta', horas: '8h às 18h', schema: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], abre: '08:00', fecha: '18:00' },
    { dias: 'Sábado', horas: '8h às 14h', schema: ['Saturday'], abre: '08:00', fecha: '14:00' },
  ],
  // Nota e total da ficha do Google em 14/12/2026.
  google: { nota: 4.8, avaliacoes: 67, data: '14/12/2026' },
  // Diferenciais enviados pela loja em 30/12/2026 (texto "Diferenciais Ceará Móveis").
  // `curto` é o rótulo das faixas e etiquetas; `texto` explica o diferencial.
  diferenciais: [
    { id: 'entrega', titulo: 'Entrega e montagem grátis em até 24h', curto: 'Entrega e montagem grátis', sub: 'Em até 24 horas', texto: 'Comprou, chegou, montou. Sem esperar o montador em outro dia.' },
    { id: 'pronta-entrega', titulo: 'Pronta entrega', curto: 'Pronta entrega', sub: 'Sem encomenda e sem espera', texto: 'O móvel que você escolheu já está na loja, sem encomenda e sem espera.' },
    { id: 'pagamento', titulo: 'Pague só na entrega', curto: 'Pague só na entrega', sub: 'Móvel montado e conferido', texto: 'Você só paga quando o móvel estiver na sua casa, montado e conferido. Sem risco.' },
    { id: 'parcelas', titulo: 'Até 12x sem juros no cartão', curto: 'Até 12x sem juros', sub: 'No cartão', texto: 'Parcela que cabe no bolso, sem surpresa no preço.' },
    { id: 'a-vista', titulo: 'Desconto especial à vista', curto: 'Desconto à vista', sub: 'Para economizar mais', texto: 'Para quem quer economizar ainda mais.' },
  ],
  assinatura: 'Você escolhe, a gente entrega, monta e facilita.',
  historia: 'Há 26 anos levando conforto, praticidade e felicidade para dentro do seu lar.',
  // Entrega grátis em toda Fortaleza: bio do Instagram e post de 02/12/2026.
  entregaArea: 'Entrega grátis em toda Fortaleza',
  // Anos: texto de diferenciais de 30/12/2026. Clientes: bio do Instagram.
  numeros: { anos: 26, clientes: '22 mil' },
} as const;

export const abs = (path: string) => (path.startsWith('http') ? path : `${SITE.url}${path.startsWith('/') ? '' : '/'}${path}`);
export const enderecoLinha = () =>
  `${SITE.endereco.rua}, ${SITE.endereco.bairro}, ${SITE.endereco.cidade} - ${SITE.endereco.uf}`;
