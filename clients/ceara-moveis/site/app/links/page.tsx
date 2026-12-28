import Image from 'next/image';
import type { Metadata } from 'next';
import { SITE, enderecoLinha } from '@/content/site';
import avaliacoes from '@/content/avaliacoes.json';
import { linkWhatsApp, MSG_BIOLINK } from '@/lib/whatsapp';
import { Estrelas, IconArrow, IconGlobe, IconPin, IconWhats } from '@/components/site/Icons';

export const metadata: Metadata = {
  title: { absolute: 'Ceará Móveis | Links' },
  description: 'WhatsApp, catálogo online e localização da Ceará Móveis, em Fortaleza.',
  robots: { index: false, follow: true },
};

const BOTOES = [
  { href: linkWhatsApp(MSG_BIOLINK), track: 'bio-whatsapp', Icon: IconWhats, titulo: 'WhatsApp', sub: 'Fale com a loja agora', cls: 'bg-zap text-white', externo: true },
  { href: '/?utm_source=instagram&utm_medium=biolink', track: 'bio-site', Icon: IconGlobe, titulo: 'Catálogo online', sub: 'Faça seu pedido em 2 minutos', cls: 'bg-brand text-white', externo: false },
  { href: SITE.maps, track: 'bio-maps', Icon: IconPin, titulo: 'Localização no Maps', sub: `${SITE.endereco.rua}, ${SITE.endereco.bairro}`, cls: 'bg-white text-ink border border-line', externo: true },
];

export default function Biolink() {
  const provas = (avaliacoes as { nome: string; texto: string }[]).filter((a) => a.texto.length <= 170).slice(0, 4);
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pb-12 pt-10">
      <header className="text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center overflow-hidden rounded-full border border-line bg-white shadow-sm">
          <Image src="/img/logo.svg" alt="Ceará Móveis" width={78} height={30} priority unoptimized />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight">{SITE.nome}</h1>
        <p className="mt-1 text-sm text-muted">{SITE.slogan}</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold">
          <Estrelas nota={SITE.google.nota} /> {SITE.google.nota.toFixed(1).replace('.', ',')} no Google · {SITE.google.avaliacoes} avaliações
        </p>
      </header>

      <nav aria-label="Links" className="mt-7 space-y-3">
        {BOTOES.map(({ href, track, Icon, titulo, sub, cls, externo }) => (
          <a key={track} href={href} data-track={track} {...(externo ? { target: '_blank', rel: 'noopener' } : {})} className={`flex min-h-[68px] items-center gap-4 rounded-2xl px-5 py-3 shadow-sm transition active:scale-[0.98] ${cls}`}>
            <Icon className="h-6 w-6 shrink-0" />
            <span className="flex-1">
              <span className="block font-bold leading-tight">{titulo}</span>
              <span className="block text-[13px] opacity-85">{sub}</span>
            </span>
            <IconArrow className="h-4 w-4 shrink-0 opacity-70" />
          </a>
        ))}
      </nav>

      <ul className="mt-6 grid grid-cols-2 gap-2 text-center text-xs font-semibold">
        <li className="rounded-xl bg-sand px-2 py-3">Entrega grátis em Fortaleza</li>
        <li className="rounded-xl bg-sand px-2 py-3">Montagem em até 24h</li>
        <li className="rounded-xl bg-sand px-2 py-3">Pague só na entrega</li>
        <li className="rounded-xl bg-sand px-2 py-3">Até 12x sem juros</li>
      </ul>

      <section className="mt-9">
        <h2 className="text-center text-sm font-bold uppercase tracking-widest text-muted">Quem comprou, recomenda</h2>
        <ul className="mt-4 space-y-3">
          {provas.map((a) => (
            <li key={a.nome} className="rounded-2xl border border-line bg-white p-4">
              <Estrelas />
              <blockquote className="mt-2 text-sm leading-relaxed">“{a.texto}”</blockquote>
              <p className="mt-2 text-xs font-bold">{a.nome} <span className="font-normal text-muted">· avaliação no Google</span></p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-9">
        <h2 className="text-center text-sm font-bold uppercase tracking-widest text-muted">A loja</h2>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-2xl bg-sand">
            <Image src="/img/fachada.webp" alt="Fachada da loja Ceará Móveis" fill sizes="420px" className="object-cover" unoptimized />
          </div>
          {['loja-1', 'loja-2'].map((f) => (
            <div key={f} className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
              <Image src={`/img/${f}.webp`} alt="Móveis em exposição na loja" fill sizes="210px" className="object-cover" loading="lazy" unoptimized />
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted">{enderecoLinha()}</p>
        <p className="text-center text-xs text-muted">{SITE.horario.map((h) => `${h.dias}: ${h.horas}`).join(' · ')}</p>
      </section>
    </main>
  );
}
