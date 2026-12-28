export type Secao = { titulo: string; paragrafos?: string[]; lista?: string[] };
export type Artigo = {
  slug: string;
  titulo: string;
  resumo: string;
  data: string; // AAAA-MM-DD
  imagem: string;
  imagemAlt: string;
  /** Post do Instagram da loja que deu origem ao artigo. */
  origem: { url: string; data: string };
  produtos: string[]; // slugs relacionados
  secoes: Secao[];
};

/**
 * Artigos escritos a partir de posts do @lojacearamoveis. Medidas, materiais e preços
 * vêm do catálogo da loja (15/12/2026); as condições, das legendas do Instagram.
 */
export const ARTIGOS: Artigo[] = [
  {
    slug: 'comprar-moveis-e-pagar-so-na-entrega-em-fortaleza',
    titulo: 'Comprar móveis e pagar só na entrega em Fortaleza: como funciona',
    resumo: 'Na Ceará Móveis você escolhe o móvel, recebe em casa, montado, e só paga na hora da entrega. Veja o passo a passo e o que conferir antes de pagar.',
    data: '2026-12-28',
    imagem: '/img/fachada.webp',
    imagemAlt: 'Fachada da loja Ceará Móveis, no Jangurussu, em Fortaleza',
    origem: { url: 'https://www.instagram.com/p/Dgcg9xThSv-/', data: '2026-12-02' },
    produtos: ['roupeiro-florida-8-portas-4-gavetas-c-espelho', 'armario-pilar', 'cama-box-casal-vigor-topazio'],
    secoes: [
      {
        titulo: 'O que é o pagamento na entrega',
        paragrafos: [
          'Comprar móvel pela internet costuma travar em uma dúvida: e se eu pagar e o móvel não chegar? Na Ceará Móveis essa dúvida não existe. Você escolhe o móvel, recebe em casa e paga somente no ato da entrega. Não é preciso pagar nada antes.',
        ],
      },
      {
        titulo: 'Passo a passo do pedido',
        lista: [
          'Escolha o móvel no catálogo do site e confira medidas, material e preço.',
          'Toque em "Pedir pelo WhatsApp". A mensagem já vai com o nome e o valor do móvel.',
          'Confirme com a equipe a cor, o endereço e o melhor horário.',
          'Receba o móvel em casa. A entrega e a montagem são feitas em até 24 horas.',
          'Confira o móvel montado e pague na hora.',
        ],
      },
      {
        titulo: 'As vantagens para quem compra',
        lista: [
          'Segurança: você só paga depois de ver o móvel na sua casa.',
          'Entrega grátis em toda Fortaleza.',
          'Entrega e montagem grátis, em até 24 horas.',
          'Parcelamento em até 12x sem juros no cartão.',
        ],
      },
      {
        titulo: 'O que conferir antes de pagar',
        paragrafos: [
          'Com o montador ainda na sua casa, abra as portas e gavetas, veja se o móvel está firme e nivelado e confira se a cor é a que você pediu. Nas avaliações da loja no Google, clientes contam que o próprio montador pede para o cliente verificar se está tudo certo antes de ir embora.',
        ],
      },
    ],
  },
  {
    slug: 'guarda-roupa-4-portas-para-quarto-de-solteiro',
    titulo: 'Guarda-roupa de 4 portas para quarto de solteiro: por que ele resolve',
    resumo: 'Compacto por fora e espaçoso por dentro: veja as vantagens do roupeiro de 4 portas e três modelos com medidas e preços para comparar.',
    data: '2026-12-28',
    imagem: '/produtos/64.webp',
    imagemAlt: 'Roupeiro Moderna de 4 portas e 2 gavetas',
    origem: { url: 'https://www.instagram.com/p/Df15WGRsKoa/', data: '2026-11-17' },
    produtos: ['roupeiro-moderna-4-portas-2-gavetas', 'roupeiro-estrela-premium-c-espelho', 'roupeiro-veneza-4-portas-3-gavetas'],
    secoes: [
      {
        titulo: 'Cabe em quarto pequeno',
        paragrafos: [
          'Os modelos de 4 portas do catálogo têm cerca de 1 metro de largura e de 40 a 42 cm de profundidade. Ocupam pouca parede e deixam espaço para a cama e a circulação, que é o que mais falta em quarto de solteiro.',
        ],
      },
      {
        titulo: 'Vantagens do roupeiro de 4 portas',
        lista: [
          'Compacto: cabe em uma parede de pouco mais de 1 metro.',
          'Gavetas no próprio móvel, o que dispensa uma cômoda em muitos quartos.',
          'Preço de entrada: a partir de R$ 749,00 ou 12x de R$ 62,41 sem juros.',
        ],
      },
      {
        titulo: 'Três modelos para comparar',
        lista: [
          'Roupeiro Estrela Premium com espelho: 180 cm de altura, 100 cm de largura e 40 cm de profundidade, em MDP. R$ 749,00.',
          'Roupeiro Moderna 4 portas e 2 gavetas: 187 × 100 × 42 cm, em MDP. R$ 790,00.',
          'Roupeiro Veneza 4 portas e 3 gavetas: 235 × 140 × 55 cm, em MDF. R$ 1.699,00. É o maior dos três, para quem tem pé-direito e parede sobrando.',
        ],
      },
      {
        titulo: 'Como medir o espaço',
        paragrafos: [
          'Meça a largura da parede e a altura até o teto e compare com as medidas do modelo. Deixe pelo menos 50 cm livres na frente do roupeiro para abrir as portas, e confira se o móvel passa pela porta do quarto: como a montagem é feita na sua casa, ele chega desmontado.',
        ],
      },
    ],
  },
  {
    slug: 'roupeiro-florida-8-portas-vantagens',
    titulo: 'Roupeiro Florida de 8 portas: o guarda-roupa de casal mais completo da loja',
    resumo: 'São 8 portas, 4 gavetas e espelho em 2,03 m de largura. Veja para quem o Roupeiro Florida vale a pena e como ele se compara aos outros de casal.',
    data: '2026-12-28',
    imagem: '/produtos/29.webp',
    imagemAlt: 'Roupeiro Florida de 8 portas e 4 gavetas com espelho',
    origem: { url: 'https://www.instagram.com/p/DfIGrmqMtcX/', data: '2026-10-30' },
    produtos: ['roupeiro-florida-8-portas-4-gavetas-c-espelho', 'roupeiro-recife-6-portas-2-gavetas', 'roupeiro-londres-6-portas-e-6-gavetas-c-espelho-e-fechaduras'],
    secoes: [
      {
        titulo: 'O que ele tem',
        lista: [
          '8 portas e 4 gavetas.',
          'Espelho no próprio roupeiro.',
          '203 cm de altura, 203 cm de largura e 47 cm de profundidade.',
          'Estrutura em MDP.',
          'Mais de uma cor, como mostram as fotos; confirme as disponíveis no WhatsApp.',
          'R$ 1.999,00 ou 12x de R$ 166,58 sem juros.',
        ],
      },
      {
        titulo: 'Vantagens para o casal',
        paragrafos: [
          'Com 2,03 m de largura, o Florida dá para dividir em dois lados, um para cada pessoa, com as gavetas no meio. O espelho no próprio roupeiro dispensa um espelho de parede e ajuda o quarto a parecer maior.',
          'As 4 gavetas são boas para roupa íntima, meias e roupa de cama, que são as peças que mais bagunçam prateleira.',
        ],
      },
      {
        titulo: 'Florida, Recife ou Londres?',
        lista: [
          'Recife 6 portas e 2 gavetas: 205 × 180 × 47 cm, R$ 1.499,00. O meio-termo para quarto de casal menor.',
          'Florida 8 portas e 4 gavetas com espelho: 203 × 203 × 47 cm, R$ 1.999,00. O mais completo em divisões.',
          'Londres 6 portas e 6 gavetas com espelho e fechaduras: 220 × 200 × 47 cm, R$ 2.099,00. Para quem quer mais gavetas e tranca.',
        ],
      },
      {
        titulo: 'Antes de pedir',
        paragrafos: [
          'Confira se a parede tem pelo menos 2,10 m livres e se o teto passa de 2,03 m. A entrega e a montagem saem em até 24 horas depois do pedido, e você só paga na entrega.',
        ],
      },
    ],
  },
  {
    slug: 'armario-de-cozinha-pilar-cozinha-organizada',
    titulo: 'Armário de cozinha Pilar: espaço para organizar a cozinha inteira',
    resumo: 'Com 2,20 m de largura e 2,00 m de altura, o Armário Pilar guarda louças, panelas e mantimentos em um móvel só. Veja as vantagens e as alternativas compactas.',
    data: '2026-12-28',
    imagem: '/produtos/18.webp',
    imagemAlt: 'Armário de cozinha Pilar',
    origem: { url: 'https://www.instagram.com/p/DfzRanUMfRi/', data: '2026-11-16' },
    produtos: ['armario-pilar', 'armario-catar', 'cozinha-manu'],
    secoes: [
      {
        titulo: 'As medidas do Armário Pilar',
        lista: [
          '2,00 m de altura.',
          '2,20 m de largura.',
          '38 cm de profundidade.',
          'Estrutura em MDP.',
          'R$ 1.599,00 ou 12x de R$ 133,25 sem juros.',
        ],
      },
      {
        titulo: 'Por que um armário grande ajuda',
        paragrafos: [
          'Cozinha bagunçada quase sempre é falta de lugar para guardar. Em 2,20 m de largura, o Pilar concentra em um móvel só o que estaria espalhado pela cozinha: louças, panelas, mantimentos e os eletrodomésticos do dia a dia.',
          'Os 38 cm de profundidade deixam o móvel raso, o que mantém a passagem livre mesmo em cozinha estreita.',
        ],
      },
      {
        titulo: 'E se a cozinha for pequena?',
        paragrafos: ['Para quem não tem 2,20 m de parede, há modelos menores com a mesma ideia:'],
        lista: [
          'Armário Izis: 90 cm de largura, R$ 749,00.',
          'Armário Livia: 110 cm de largura, R$ 799,00.',
          'Cozinha Manu, compacta: 180 cm de largura e 36 cm de profundidade, R$ 849,00.',
          'Armário Catar: 200 cm de largura, R$ 1.549,00.',
        ],
      },
      {
        titulo: 'Como escolher',
        paragrafos: [
          'Meça a parede descontando a geladeira e o fogão. Veja onde ficam as tomadas, para o micro-ondas e os outros eletros ficarem perto de uma, e a posição da janela. Na dúvida, mande as medidas pelo WhatsApp que a equipe indica o modelo que cabe.',
        ],
      },
    ],
  },
  {
    slug: 'sofa-retratil-e-reclinavel-vantagens',
    titulo: 'Sofá retrátil e reclinável: vale a pena para a sala da família?',
    resumo: 'O assento abre para esticar as pernas e o encosto reclina. Veja as vantagens desse tipo de sofá e a ficha completa do Estofado Jessica Cemara.',
    data: '2026-12-28',
    imagem: '/produtos/44.webp',
    imagemAlt: 'Estofado Jessica Cemara, sofá retrátil e reclinável',
    origem: { url: 'https://www.instagram.com/p/De_4H-8MXkd/', data: '2026-10-27' },
    produtos: ['estofado-jessica-cemara', 'home-titan-2-0-tv-75', 'painel-nobre-tv-90'],
    secoes: [
      {
        titulo: 'O que muda em um sofá retrátil e reclinável',
        paragrafos: [
          'No sofá retrátil, o assento desliza para a frente e vira um apoio para as pernas. No reclinável, o encosto deita. Com os dois juntos, o sofá vira quase uma cama para ver filme, e volta ao tamanho normal quando chega visita.',
        ],
      },
      {
        titulo: 'Vantagens',
        lista: [
          'Conforto para a família inteira assistir junto, sem disputar o lugar de esticar as pernas.',
          'Ocupa menos espaço que um sofá com chaise fixa: fechado, tem 92 cm de profundidade.',
          'Serve de cama de apoio para uma soneca ou uma visita.',
        ],
      },
      {
        titulo: 'A ficha do Estofado Jessica Cemara',
        lista: [
          '194 cm de largura e 95 cm de altura.',
          '92 cm de profundidade fechado e 125 cm aberto.',
          'Estrutura em madeira de eucalipto 100% reflorestada.',
          'Assentos com espuma D28, molas Bonnel e cinta elástica.',
          'Encosto em fibra.',
          'R$ 2.449,00 ou 12x de R$ 204,08 sem juros.',
        ],
      },
      {
        titulo: 'Como saber se cabe na sua sala',
        paragrafos: [
          'Meça a parede (o sofá tem 1,94 m) e a distância até o painel ou a mesa de centro: aberto, ele avança até 1,25 m. Deixe uma passagem de pelo menos 60 cm na frente. As fotos mostram três cores; confirme no WhatsApp quais estão disponíveis.',
        ],
      },
    ],
  },
];

export const artigoPorSlug = (slug: string) => ARTIGOS.find((a) => a.slug === slug);
