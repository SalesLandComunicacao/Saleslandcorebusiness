import Link from 'next/link';
import { meta } from '@/lib/seo/meta';
import { Cabecalho } from '@/components/site/Pagina';
import { ChamadaWhatsApp } from '@/components/site/Blocos';

export const metadata = meta({
  titulo: 'Formas de pagamento: 12x sem juros, desconto à vista e pagamento na entrega',
  descricao: 'Na Ceará Móveis você parcela em até 12x sem juros no cartão, tem desconto especial à vista e só paga na hora de receber o móvel em casa, em Fortaleza.',
  path: '/formas-de-pagamento',
});

export default function Pagina() {
  return (
    <>
      <Cabecalho
        trilha={[{ nome: 'Formas de pagamento', path: '/formas-de-pagamento' }]}
        titulo="Formas de pagamento: até 12x sem juros e só na entrega"
        resumo="Você não paga nada antes. O pagamento é feito somente quando o móvel chega na sua casa, e pode ser parcelado em até 12x sem juros no cartão ou à vista, com desconto especial."
      />
      <div className="container-x max-w-3xl">
        <section className="grid gap-4 pt-10 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-xl font-extrabold tracking-tight">Pagamento na entrega</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#3d2f2a]">Você só paga quando o móvel estiver na sua casa, montado e conferido. Não é preciso pagar nada antes.</p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-xl font-extrabold tracking-tight">Até 12x sem juros</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#3d2f2a]">No cartão, sem surpresa no preço. O valor de cada parcela aparece na página de cada móvel.</p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-xl font-extrabold tracking-tight">Desconto à vista</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#3d2f2a]">Quem paga à vista tem desconto especial. Quando o móvel tem preço à vista cadastrado, ele aparece na página; nos demais, pergunte pelo WhatsApp.</p>
          </div>
        </section>
        <section className="prose-cm pt-4">
          <h2>O que conferir antes de pagar</h2>
          <ul>
            <li>Se o móvel entregue é o modelo e a cor que você pediu.</li>
            <li>Se a montagem foi concluída e portas e gavetas abrem e fecham bem.</li>
            <li>Se o valor cobrado é o combinado no WhatsApp.</li>
          </ul>
          <h2>Outras formas de pagamento</h2>
          <p>Para saber sobre outras formas de pagamento e o valor do desconto à vista de cada móvel, pergunte pelo WhatsApp na hora do pedido.</p>
          <p>Veja também como funcionam a <Link href="/entrega-e-montagem" className="font-bold text-brand hover:underline">entrega e a montagem</Link>.</p>
        </section>
        <div className="pt-10"><ChamadaWhatsApp /></div>
      </div>
    </>
  );
}
