import Image from "next/image";
import BotaoWhats from "./BotaoWhats";
import { CTA_PRINCIPAL } from "@/lib/campanha";

const BENEFICIOS = [
  "A agenda de visitas nos bairros, antes de a gente sair para a rua",
  "Os projetos que estão andando na Assembleia, explicados sem juridiquês",
  "As conquistas que chegam em cada comunidade",
  "Como somar com a campanha aí na sua rua",
];

export default function Whatsapp() {
  return (
    <section id="grupo" className="bg-azul-escuro py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="ui-cond text-xs text-amarelo">Grupo oficial da campanha</p>
          <h2 className="display mt-4 text-3xl uppercase text-white sm:text-4xl lg:text-5xl">
            Aqui tudo chega primeiro
          </h2>
          <p className="mt-6 text-base leading-relaxed text-white/80 sm:text-lg">
            O grupo no WhatsApp é onde a campanha conversa com quem caminha
            junto. Nada de spam: só o que importa para acompanhar o mandato e a
            campanha de perto.
          </p>

          <ul className="mt-8 space-y-4">
            {BENEFICIOS.map((b) => (
              <li key={b} className="flex gap-3 text-white/85">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amarelo"
                />
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <BotaoWhats className="w-full sm:w-auto">{CTA_PRINCIPAL}</BotaoWhats>
            <p className="ui-cond mt-4 text-[11px] tracking-[0.14em] text-white/50">
              Você pode sair do grupo quando quiser
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl">
          <Image
            src="/fotos/porta-a-porta.webp"
            alt="Antônio Henrique conversa com moradoras na porta de casa, durante visita a uma comunidade de Fortaleza."
            width={1600}
            height={1067}
            sizes="(min-width: 1024px) 576px, 100vw"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
