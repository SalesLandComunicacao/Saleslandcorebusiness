import Image from "next/image";

type Marco = {
  ano: string;
  titulo: string;
  texto: string;
  foto?: { src: string; alt: string };
};

const MARCOS: Marco[] = [
  {
    ano: "1971",
    titulo: "Martins, sertão do Rio Grande do Norte",
    texto:
      "Nasce Antônio Henrique da Silva, filho dos agricultores Henrique Venâncio da Silva e Luzia Maria da Conceição.",
  },
  {
    ano: "Aos 11",
    titulo: "A seca empurra a família para Fortaleza",
    texto:
      "Sem chuva no sertão, a família migra para a capital e se estabelece no Parque São José. É ali que ele se forma como gente.",
  },
  {
    ano: "Juventude",
    titulo: "O primeiro trabalho",
    texto:
      "Vende verduras e ajuda numa padaria para somar no sustento de casa, sem largar os estudos. Um projeto social ligado à antiga Febemce abre a primeira oportunidade formal: empacotador, caixa e auxiliar de contabilidade num supermercado.",
    foto: {
      src: "/fotos/retrato.webp",
      alt: "Retrato de Antônio Henrique, de camisa azul, em uma rua de bairro de Fortaleza.",
    },
  },
  {
    ano: "1997",
    titulo: "Dez anos no Desafio Jovem do Ceará",
    texto:
      "Assume a diretoria financeira da instituição de recuperação de dependentes químicos. Foi ali, ao longo de uma década, que o compromisso com as comunidades mais vulneráveis virou missão de vida.",
  },
  {
    ano: "2000 e 2004",
    titulo: "As duas primeiras disputas",
    texto:
      "Concorre a vereador e não se elege. Continua o trabalho na comunidade, do mesmo jeito, sem mandato.",
  },
  {
    ano: "2008",
    titulo: "Eleito vereador de Fortaleza",
    texto:
      "A primeira vitória nas urnas. Vieram mais quatro mandatos consecutivos, com a defesa das demandas da periferia como marca do trabalho.",
    foto: {
      src: "/fotos/visita-casa.webp",
      alt: "Antônio Henrique conversa com uma moradora dentro de casa, durante visita a uma família.",
    },
  },
  {
    ano: "2017",
    titulo: "Secretaria Regional III",
    texto:
      "Assume a gestão dos serviços urbanos de 17 bairros de Fortaleza. Do outro lado do balcão, aprende a resolver.",
  },
  {
    ano: "2018",
    titulo: "Presidente da Câmara Municipal de Fortaleza",
    texto:
      "Eleito e depois reconduzido por unanimidade. À frente do Legislativo, realizou o primeiro concurso público da Câmara, criou a Central da Cidadania e liderou iniciativas de proteção a crianças e adolescentes e de prevenção ao uso de drogas. Foi apontado como o vereador mais influente de Fortaleza em diferentes edições do Anuário do Ceará.",
    foto: {
      src: "/fotos/abraco-crianca.webp",
      alt: "Antônio Henrique abraça uma criança durante um evento comunitário.",
    },
  },
  {
    ano: "2022",
    titulo: "Deputado Estadual, com 67.148 votos",
    texto:
      "Terceiro mais votado da Capital. Na Assembleia Legislativa, trabalha pelo fortalecimento da família, pela inclusão social e pela qualidade de vida do povo cearense, com a mesma proximidade das comunidades de sempre.",
    foto: {
      src: "/fotos/bandeira-erguida.webp",
      alt: "Antônio Henrique ergue a bandeira do Ceará no meio de uma rua de comunidade.",
    },
  },
  {
    ano: "2024",
    titulo: "Cidadão Fortalezense",
    texto:
      "Recebe uma das mais importantes honrarias concedidas pelo município, somada ao título de Cidadão Cearense concedido pela Assembleia Legislativa.",
  },
  {
    ano: "Hoje",
    titulo: "Fé, família e serviço",
    texto:
      "Casado com Edileusa Bandeira e pai de Esdras Henrique. Cristão evangélico e presbítero da Primeira Igreja Presbiteriana Renovada de Fortaleza, pauta a vida pública pelos valores da fé, da família e do serviço ao próximo.",
    foto: {
      src: "/fotos/familia.webp",
      alt: "Antônio Henrique ao lado da esposa Edileusa Bandeira e do filho Esdras Henrique, no gabinete.",
    },
  },
];

export default function Historia() {
  return (
    <section id="historia" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <p className="ui-cond text-xs text-azul-claro">Conheça a minha história</p>
        <h2 className="display mt-4 text-3xl uppercase text-azul-escuro sm:text-4xl lg:text-5xl">
          De Martins ao Parque São José
        </h2>
        <p className="mt-6 text-base leading-relaxed text-azul-escuro/70 sm:text-lg">
          A vida que me trouxe até aqui, em ordem de acontecimento.
        </p>
      </div>

      <ol className="mx-auto mt-16 max-w-3xl px-6">
        {MARCOS.map((m, i) => (
          <li key={m.ano + m.titulo} className="relative pb-12 pl-8 sm:pl-12">
            {i < MARCOS.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-[5px] top-3 h-full w-0.5 bg-azul/15 sm:left-[7px]"
              />
            )}
            <span
              aria-hidden="true"
              className="absolute left-0 top-2 h-3 w-3 rounded-full bg-amarelo ring-4 ring-amarelo/20 sm:h-4 sm:w-4"
            />

            <p className="ui-cond text-xs text-azul">{m.ano}</p>
            <h3 className="display-sm mt-2 text-xl text-azul-escuro sm:text-2xl">
              {m.titulo}
            </h3>
            <p className="mt-3 leading-relaxed text-azul-escuro/75">{m.texto}</p>

            {m.foto && (
              <div className="mt-6 overflow-hidden rounded-2xl">
                <Image
                  src={m.foto.src}
                  alt={m.foto.alt}
                  width={1600}
                  height={1067}
                  sizes="(min-width: 768px) 640px, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
