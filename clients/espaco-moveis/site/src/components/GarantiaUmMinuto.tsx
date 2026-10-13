import CtaWhats from "./CtaWhats";

/* Faixa de chamada final: orçamento pelo WhatsApp em poucos minutos, em horário comercial. */
export default function GarantiaUmMinuto() {
  return (
    <section id="orcamento" className="relative overflow-hidden bg-laranja text-preto">
      <div className="grain absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center sm:px-6 md:py-20">
        <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">Orçamento no seu WhatsApp em poucos minutos.</h2>
        <p className="mt-3 max-w-xl text-[1.02rem] leading-relaxed text-preto/85">
          Mande o móvel que você quer e um vendedor responde com valores, cores e prazo de entrega. Atendimento todos os dias, das 8h às 20h.
        </p>
        <CtaWhats texto="Pedir orçamento no WhatsApp" tamanho="lg" className="mt-6" mensagem="Olá, Espaço Móveis! Vim pelo site e quero um orçamento." />
      </div>
    </section>
  );
}
