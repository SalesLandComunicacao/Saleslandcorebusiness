import Image from "next/image";
import BotaoWhats from "./BotaoWhats";
import { CTA_PRINCIPAL } from "@/lib/campanha";

/* Cor amostrada da borda inferior do layout oficial. A faixa da coligação
   termina mais clara que o azul da seção, então a transição é feita por
   gradiente para não deixar emenda visível. */
const BORDA_BANNER = "#195996";

export default function Hero() {
  return (
    <section className="relative bg-azul">
      {/* object-contain sobre o mesmo azul do arquivo: a arte se ajusta a
          qualquer tela sem cortar slogan, número ou coligação. */}
      <div className="relative mx-auto w-full max-w-[1920px]">
        <Image
          src="/fotos/hero-layout.webp"
          alt="Propaganda eleitoral. Antônio Henrique, deputado estadual, 45111. O nosso trabalho é servir ao Ceará."
          width={1920}
          height={1080}
          priority
          sizes="100vw"
          className="h-auto w-full object-contain"
        />
      </div>

      <div
        aria-hidden="true"
        className="h-10 w-full sm:h-16"
        style={{
          backgroundImage: `linear-gradient(to bottom, ${BORDA_BANNER}, var(--azul))`,
        }}
      />

      <div className="mx-auto max-w-3xl px-6 pb-14 text-center sm:pb-20">
        <h1 className="display text-[1.75rem] uppercase text-white sm:text-5xl lg:text-6xl">
          Antônio Henrique.
          <span className="mt-1.5 block text-amarelo sm:mt-2">
            Trabalho que a gente vê.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-white/85 sm:mt-6 sm:max-w-xl sm:text-lg">
          Vim do sertão do Rio Grande do Norte, cresci no Parque São José e faço
          política do jeito que aprendi na comunidade: perto das pessoas.
        </p>

        <div className="mt-7 sm:mt-9">
          <BotaoWhats className="w-full sm:w-auto">{CTA_PRINCIPAL}</BotaoWhats>
          <p className="ui-cond mx-auto mt-4 max-w-xs text-[11px] leading-relaxed tracking-[0.14em] text-white/60 sm:max-w-none">
            Grupo oficial da campanha · Notícias, agenda e projetos em primeira mão
          </p>
        </div>
      </div>
    </section>
  );
}
