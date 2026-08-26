import Image from "next/image";

const NUMEROS = [
  { valor: "4", rotulo: "mandatos como vereador de Fortaleza" },
  { valor: "2x", rotulo: "presidente da Câmara Municipal" },
  { valor: "67.148", rotulo: "votos em 2022" },
  { valor: "3º", rotulo: "mais votado da Capital" },
];

const NOTICIA =
  "https://www.programadorubao.com.br/deputado-antonio-henrique-fala-sobre-gratidao-ao-receber-titulo-de-cidadao-cearense/";

export default function ProvaSocial() {
  return (
    <section id="trajetoria" className="bg-creme py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <p className="ui-cond text-center text-xs text-azul-claro">
          Uma trajetória que o Ceará reconhece
        </p>
        <h2 className="display mt-4 text-center text-3xl uppercase text-azul-escuro sm:text-4xl lg:text-5xl">
          Não é promessa. É histórico.
        </h2>

        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {NUMEROS.map((n) => (
            <div key={n.rotulo} className="text-center">
              <dt className="display text-4xl text-azul sm:text-5xl">{n.valor}</dt>
              <dd className="mx-auto mt-3 max-w-[16ch] text-sm leading-snug text-azul-escuro/70">
                {n.rotulo}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 grid items-center gap-10 lg:mt-20 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <figure className="relative rounded-3xl bg-azul px-8 py-10 sm:px-12 sm:py-14">
            <span
              aria-hidden="true"
              className="display absolute left-6 top-2 text-7xl leading-none text-amarelo/25 sm:left-9"
            >
              &ldquo;
            </span>
            <blockquote className="display-sm relative text-xl leading-snug text-white sm:text-2xl">
              O único candidato a deputado com mais de uma década como vereador,
              presidente da câmara dos vereadores e com título de cidadão cearense.
            </blockquote>
            <figcaption className="ui-cond mt-7 flex items-center gap-3 text-xs text-amarelo">
              <span aria-hidden="true" className="h-px w-8 bg-amarelo/60" />
              Ciro Gomes
            </figcaption>
          </figure>

          <div>
            <h3 className="display-sm text-2xl text-azul-escuro sm:text-3xl">
              Cidadão Cearense e Cidadão Fortalezense
            </h3>
            <p className="mt-5 text-base leading-relaxed text-azul-escuro/75">
              A Assembleia Legislativa do Ceará concedeu a Antônio Henrique o
              título de Cidadão Cearense. Em 2024, a Câmara Municipal concedeu o
              título de Cidadão Fortalezense, uma das mais importantes honrarias
              do município. Dois reconhecimentos para quem chegou ao Ceará ainda
              menino, fugindo da seca, e escolheu servir ao estado que o acolheu.
            </p>
            <a
              href={NOTICIA}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-cond mt-7 inline-flex items-center gap-2 border-b-2 border-amarelo pb-1 text-xs text-azul transition-colors hover:text-azul-escuro"
            >
              Ler a matéria
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="mt-16 overflow-hidden rounded-3xl lg:mt-20">
          <Image
            src="/fotos/obra-asfalto.webp"
            alt="Antônio Henrique cumprimenta trabalhadores durante a pavimentação de ruas no Aracapé, em Fortaleza."
            width={1600}
            height={1067}
            sizes="(min-width: 1024px) 1152px, 100vw"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
