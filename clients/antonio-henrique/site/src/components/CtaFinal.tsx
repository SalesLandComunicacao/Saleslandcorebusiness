import Image from "next/image";
import BotaoWhats from "./BotaoWhats";
import { CTA_PRINCIPAL } from "@/lib/campanha";

export default function CtaFinal() {
  return (
    <section className="relative isolate overflow-hidden bg-azul">
      <Image
        src="/fotos/abraco-senhora.webp"
        alt=""
        aria-hidden="true"
        width={1600}
        height={1065}
        sizes="100vw"
        className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-azul/70 via-azul/80 to-azul-escuro/95"
      />

      <div className="mx-auto max-w-3xl px-6 py-20 text-center sm:py-28">
        <h2 className="display text-3xl uppercase text-white sm:text-4xl lg:text-5xl">
          O nosso trabalho é servir ao Ceará
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
          Entre no grupo e acompanhe a campanha de dentro: a agenda, os
          projetos e as conquistas de cada comunidade.
        </p>
        <div className="mt-9">
          <BotaoWhats className="w-full sm:w-auto">{CTA_PRINCIPAL}</BotaoWhats>
        </div>
      </div>
    </section>
  );
}
