export type Ambiente = { slug: string; nome: string; titulo: string; intro: string };
export type Categoria = {
  slug: string;
  nome: string; // igual ao campo "categoria" do catálogo
  singular: string;
  ambiente: string;
  titulo: string;
  intro: string;
};

export const AMBIENTES: Ambiente[] = [
  {
    slug: 'quarto',
    nome: 'Quarto',
    titulo: 'Móveis para quarto em Fortaleza',
    intro: 'Roupeiros de solteiro, casal e infantil, camas box de todos os tamanhos e cômodas, com entrega e montagem em até 24 horas em Fortaleza.',
  },
  {
    slug: 'cozinha',
    nome: 'Cozinha',
    titulo: 'Móveis para cozinha em Fortaleza',
    intro: 'Armários de cozinha, cozinhas compactas e modulares, mesas e conjuntos com cadeiras, em até 12x sem juros.',
  },
  {
    slug: 'sala',
    nome: 'Sala',
    titulo: 'Móveis para sala em Fortaleza',
    intro: 'Sofá retrátil e reclinável, painéis, bancadas e homes para TV de 50 a 90 polegadas.',
  },
  {
    slug: 'escritorio-e-organizacao',
    nome: 'Escritório e organização',
    titulo: 'Escrivaninhas, multiuso e penteadeiras em Fortaleza',
    intro: 'Móveis para estudar, trabalhar e organizar a casa: escrivaninha com gaveta e fechadura, armário multiuso e penteadeira com LED.',
  },
];

export const CATEGORIAS: Categoria[] = [
  { slug: 'roupeiros', nome: 'Roupeiros', singular: 'Roupeiro', ambiente: 'quarto', titulo: 'Roupeiros e guarda-roupas em Fortaleza', intro: 'Guarda-roupas de solteiro, casal e infantil, de 3 a 8 portas, com e sem espelho.' },
  { slug: 'camas-box', nome: 'Camas box', singular: 'Cama box', ambiente: 'quarto', titulo: 'Camas box em Fortaleza', intro: 'Camas box de solteiro, solteirão, casal, queen e king, com molas ensacadas, das marcas Topázio, Ortobom e Ortonobre.' },
  { slug: 'comodas', nome: 'Cômodas', singular: 'Cômoda', ambiente: 'quarto', titulo: 'Cômodas em Fortaleza', intro: 'Cômodas de 5 a 8 gavetas, com sapateira e com fechadura.' },
  { slug: 'armarios-de-cozinha', nome: 'Armários de cozinha', singular: 'Armário de cozinha', ambiente: 'cozinha', titulo: 'Armários de cozinha em Fortaleza', intro: 'Armários de cozinha de 90 cm a 2,20 m de largura, em MDP, MDF e aço Itatiaia.' },
  { slug: 'cozinhas', nome: 'Cozinhas', singular: 'Cozinha', ambiente: 'cozinha', titulo: 'Cozinhas compactas e modulares em Fortaleza', intro: 'Cozinhas compactas e modulares, de 1,80 m a 2,60 m, com opções em aço e com vidro e LED.' },
  { slug: 'mesas-e-cadeiras', nome: 'Mesas e cadeiras', singular: 'Mesa', ambiente: 'cozinha', titulo: 'Mesas com cadeiras em Fortaleza', intro: 'Conjuntos de mesa com 4 e 6 cadeiras: tampo de granito, MDF e madeira maciça.' },
  { slug: 'sofas', nome: 'Sofás', singular: 'Sofá', ambiente: 'sala', titulo: 'Sofás em Fortaleza', intro: 'Sofá retrátil e reclinável para a sala da família.' },
  { slug: 'paineis-para-tv', nome: 'Painéis para TV', singular: 'Painel para TV', ambiente: 'sala', titulo: 'Painéis para TV em Fortaleza', intro: 'Painéis para TVs de 50 a 90 polegadas, com e sem LED.' },
  { slug: 'bancadas-para-tv', nome: 'Bancadas para TV', singular: 'Bancada para TV', ambiente: 'sala', titulo: 'Bancadas e racks para TV em Fortaleza', intro: 'Bancadas para TVs de 55 a 75 polegadas, com rodízios, LED e pés de ferro.' },
  { slug: 'homes-para-tv', nome: 'Homes para TV', singular: 'Home para TV', ambiente: 'sala', titulo: 'Homes para TV em Fortaleza', intro: 'Homes completos, com painel e bancada, para TVs de 55 a 75 polegadas.' },
  { slug: 'multiuso-escrivaninhas-e-penteadeiras', nome: 'Multiuso, escrivaninhas e penteadeiras', singular: 'Móvel', ambiente: 'escritorio-e-organizacao', titulo: 'Multiuso, escrivaninhas e penteadeiras em Fortaleza', intro: 'Armário multiuso de 2 portas, escrivaninha com gaveta e fechadura e penteadeira com espelho e LED.' },
];

export const categoriaPorSlug = (slug: string) => CATEGORIAS.find((c) => c.slug === slug);
export const categoriaPorNome = (nome: string) => CATEGORIAS.find((c) => c.nome === nome);
export const ambientePorSlug = (slug: string) => AMBIENTES.find((a) => a.slug === slug);
export const categoriasDoAmbiente = (slug: string) => CATEGORIAS.filter((c) => c.ambiente === slug);
