import Link from 'next/link';
import { meta } from '@/lib/seo/meta';
import { Cabecalho } from '@/components/site/Pagina';
import { ChamadaWhatsApp } from '@/components/site/Blocos';

export const metadata = meta({
  titulo: 'Entrega e montagem de móveis em até 24h em Fortaleza',
  descricao: 'A Ceará Móveis entrega grátis em toda Fortaleza e monta o móvel em até 24 horas. Veja como funciona, do pedido à montagem.',
  path: '/entrega-e-montagem',
});

const PASSOS = [
  ['Escolha o móvel', 'Veja medidas, material e preço no catálogo do site.'],
  ['Peça pelo WhatsApp', 'A mensagem já vai com o nome e o valor do móvel. A equipe confirma a cor e a disponibilidade.'],
  ['Combine o endereço', 'Informe o endereço e o melhor horário para receber.'],
  ['Receba montado', 'A entrega e a montagem são grátis e saem em até 24 horas: o móvel chega e já é montado, sem esperar o montador em outro dia.'],
  ['Pague na entrega', 'O pagamento é feito somente quando o móvel está na sua casa, montado e conferido.'],
];

export default function Pagina() {
  return (
    <>
      <Cabecalho
        trilha={[{ nome: 'Entrega e montagem', path: '/entrega-e-montagem' }]}
        titulo="Entrega e montagem de móveis em até 24 horas em Fortaleza"
        resumo="Os móveis são de pronta entrega. A entrega é grátis em toda Fortaleza e a montagem, também grátis, sai em até 24 horas. Você só paga quando recebe."
      />
      <div className="container-x max-w-3xl">
        <section className="pt-10">
          <h2 className="text-2xl font-extrabold tracking-tight">Como funciona, passo a passo</h2>
          <ol className="mt-5 space-y-3">
            {PASSOS.map(([t, d], i) => (
              <li key={t} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand font-extrabold text-white">{i + 1}</span>
                <div><h3 className="font-bold">{t}</h3><p className="mt-1 text-[15px] text-[#3d2f2a]">{d}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <section className="prose-cm pt-4">
          <h2>Onde a Ceará Móveis entrega</h2>
          <p>A entrega grátis vale para toda Fortaleza. Para cidades vizinhas, consulte a disponibilidade pelo WhatsApp antes de fechar o pedido.</p>
          <h2>Antes de receber</h2>
          <ul>
            <li>Meça o espaço onde o móvel vai ficar e compare com as medidas da página do produto.</li>
            <li>Confira a passagem por portas, corredores e escadas.</li>
            <li>Deixe o local livre para a equipe montar.</li>
          </ul>
          <p>Ficou com dúvida sobre pagamento? Veja as <Link href="/formas-de-pagamento" className="font-bold text-brand hover:underline">formas de pagamento</Link>.</p>
        </section>
        <div className="pt-10"><ChamadaWhatsApp /></div>
      </div>
    </>
  );
}
