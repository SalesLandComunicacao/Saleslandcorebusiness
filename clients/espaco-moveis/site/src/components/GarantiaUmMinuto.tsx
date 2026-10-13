import CtaWhats from "./CtaWhats";

export default function GarantiaUmMinuto() {
  return (
    <section id="um-minuto" className="relative overflow-hidden bg-laranja text-preto">
      <div className="grain absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 md:grid-cols-[auto_1fr_auto] md:py-20">
        <div className="display text-[5.5rem] font-extrabold leading-none tracking-tighter sm:text-[7rem]">
          1<span className="text-[2.2rem] sm:text-[3rem]">min</span>
        </div>
        <div>
          <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">Chamou, a gente responde em até 1 minuto.</h2>
          <p className="mt-3 max-w-xl text-[1.02rem] leading-relaxed text-preto/85">
            Mande sua demanda no WhatsApp, das 8h às 20h, e um vendedor responde em até um minuto. Se demorar mais do que isso, você pode desistir da compra sem explicação. É o nosso compromisso.
          </p>
        </div>
        <CtaWhats texto="Testar agora no WhatsApp" tamanho="lg" mensagem="Olá, Espaço Móveis! Vim pelo site testar o atendimento em 1 minuto. Quero ver um móvel." />
      </div>
    </section>
  );
}
