import Image from 'next/image';
import { SITE, enderecoLinha } from '@/content/site';
import { meta } from '@/lib/seo/meta';
import { Cabecalho } from '@/components/site/Pagina';
import { Avaliacoes, Beneficios, ChamadaWhatsApp } from '@/components/site/Blocos';
import { linkWhatsApp, MSG_GERAL } from '@/lib/whatsapp';
import { IconPin, IconWhats } from '@/components/site/Icons';

export const metadata = meta({
  titulo: 'Loja de móveis no Jangurussu, Fortaleza',
  descricao: `Conheça a Ceará Móveis: ${SITE.numeros.anos} anos de loja no Jangurussu, em Fortaleza. Endereço, horário, como chegar e avaliações de clientes no Google.`,
  path: '/loja',
});

export default function PaginaLoja() {
  return (
    <>
      <Cabecalho
        trilha={[{ nome: 'A loja', path: '/loja' }]}
        titulo="Loja de móveis no Jangurussu, em Fortaleza"
        resumo={`A Ceará Móveis tem ${SITE.numeros.anos} anos de história e mais de ${SITE.numeros.clientes} clientes atendidos. Fica na ${enderecoLinha()}.`}
      />
      <div className="container-x">
        <section className="grid gap-8 pt-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
            <Image src="/img/fachada.webp" alt="Fachada da loja Ceará Móveis, no Jangurussu, em Fortaleza" fill sizes="(max-width: 1024px) 100vw, 580px" className="object-cover object-[50%_40%]" priority unoptimized />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Venha ver os móveis de perto</h2>
            <p className="mt-3 leading-relaxed text-[#3d2f2a]">
              Na loja você vê roupeiros, cozinhas, camas box, sofás, mesas e painéis montados, confere o acabamento e tira as medidas com a ajuda da equipe. Se preferir, faça o pedido pelo WhatsApp e receba em casa: a entrega é grátis em toda Fortaleza e a montagem sai em até 24 horas.
            </p>
            <dl className="mt-6 space-y-4">
              <div>
                <dt className="text-xs font-bold uppercase tracking-widest text-muted">Endereço</dt>
                <dd className="mt-1 flex items-start gap-2 font-semibold"><IconPin className="mt-0.5 h-5 w-5 shrink-0 text-brand" /> {enderecoLinha()}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-widest text-muted">Horário</dt>
                {SITE.horario.map((h) => (<dd key={h.dias} className="mt-1">{h.dias}: {h.horas}</dd>))}
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-widest text-muted">WhatsApp</dt>
                <dd className="mt-1">{SITE.whatsappExibicao}</dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={SITE.maps} target="_blank" rel="noopener" data-track="loja-maps" className="btn btn-ink">Como chegar</a>
              <a href={linkWhatsApp(MSG_GERAL)} target="_blank" rel="noopener" data-track="loja-whatsapp" className="btn btn-zap"><IconWhats className="h-5 w-5" /> Chamar no WhatsApp</a>
            </div>
          </div>
        </section>

        <section className="pt-12">
          <h2 className="text-2xl font-extrabold tracking-tight">Por dentro da loja</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {['loja-1', 'loja-2', 'loja-3'].map((f) => (
              <div key={f} className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
                <Image src={`/img/${f}.webp`} alt="Móveis em exposição na loja Ceará Móveis" fill sizes="(max-width: 640px) 100vw, 380px" className="object-cover" loading="lazy" unoptimized />
              </div>
            ))}
          </div>
        </section>

        <section className="pt-12">
          <h2 className="text-2xl font-extrabold tracking-tight">Como chegar</h2>
          <div className="mt-5 overflow-hidden rounded-2xl border border-line">
            <iframe src={SITE.mapsEmbed} title="Mapa com a localização da Ceará Móveis" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[360px] w-full" />
          </div>
        </section>

        <div className="mt-12 rounded-2xl border border-line bg-sand p-6"><Beneficios /></div>
        <div className="pt-14"><Avaliacoes limite={12} /></div>
        <div className="pt-14"><ChamadaWhatsApp titulo="Quer tirar uma dúvida antes de vir?" texto="Chame no WhatsApp. A equipe confirma se o móvel está disponível e em quais cores." /></div>
      </div>
    </>
  );
}
