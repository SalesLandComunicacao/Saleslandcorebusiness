import Link from 'next/link';
import { SITE } from '@/content/site';
import avaliacoes from '@/content/avaliacoes.json';
import { linkWhatsApp, MSG_GERAL } from '@/lib/whatsapp';
import { Estrelas, IconCard, IconHand, IconTools, IconTruck, IconWhats } from './Icons';
import type { Pergunta } from '@/content/faq';
import { mesAno } from '@/lib/datas';

export function Breadcrumbs({ trilha }: { trilha: { nome: string; path: string }[] }) {
  return (
    <nav aria-label="Você está em" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {trilha.map((t, i) => (
          <li key={t.path} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {i < trilha.length - 1 ? <Link href={t.path} className="hover:text-ink hover:underline">{t.nome}</Link> : <span aria-current="page" className="text-ink">{t.nome}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const BENEFICIOS = [
  { Icon: IconTruck, titulo: 'Entrega grátis', texto: 'Em toda Fortaleza' },
  { Icon: IconTools, titulo: 'Montagem em 24h', texto: 'Grátis, junto com a entrega' },
  { Icon: IconHand, titulo: 'Pague na entrega', texto: 'Só depois de receber' },
  { Icon: IconCard, titulo: '12x sem juros', texto: 'No cartão' },
];

export function Beneficios() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
      {BENEFICIOS.map(({ Icon, titulo, texto }) => (
        <li key={titulo} className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-brand shadow-sm"><Icon className="h-5 w-5" /></span>
          <span>
            <span className="block text-sm font-bold leading-tight">{titulo}</span>
            <span className="block text-xs text-muted">{texto}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

type Avaliacao = { nome: string; texto: string; data: string; estrelas: number };

export function Avaliacoes({ limite = 6 }: { limite?: number }) {
  const lista = (avaliacoes as Avaliacao[]).slice(0, limite);
  return (
    <section aria-labelledby="avaliacoes-titulo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Avaliações</p>
          <h2 id="avaliacoes-titulo" className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">O que os clientes dizem no Google</h2>
        </div>
        <a href={SITE.maps} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3">
          <span className="text-3xl font-extrabold">{SITE.google.nota.toFixed(1).replace('.', ',')}</span>
          <span>
            <Estrelas nota={SITE.google.nota} />
            <span className="block text-xs text-muted">{SITE.google.avaliacoes} avaliações no Google em {SITE.google.data}</span>
          </span>
        </a>
      </div>
      <ul className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {lista.map((a) => (
          <li key={a.nome} className="rounded-2xl border border-line bg-white p-5">
            <Estrelas nota={a.estrelas} />
            <blockquote className="mt-3 text-[15px] leading-relaxed">“{a.texto}”</blockquote>
            <p className="mt-4 text-sm font-bold">{a.nome}</p>
            <p className="text-xs text-muted">Avaliação no Google, {mesAno(a.data)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ListaFaq({ itens }: { itens: Pergunta[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {itens.map((i) => (
        <details key={i.pergunta} className="group px-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
            {i.pergunta}
            <span aria-hidden className="text-xl text-brand transition group-open:rotate-45">+</span>
          </summary>
          <p className="pb-5 leading-relaxed text-[#3d2f2a]">{i.resposta}</p>
        </details>
      ))}
    </div>
  );
}

export function ChamadaWhatsApp({ titulo = 'Achou o seu móvel?', texto = 'Chame no WhatsApp, confirme a cor e o endereço e receba montado em até 24 horas. Você só paga na entrega.' }: { titulo?: string; texto?: string }) {
  return (
    <section className="overflow-hidden rounded-3xl bg-brand px-6 py-10 text-white sm:px-12 sm:py-12">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-xl">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{titulo}</h2>
          <p className="mt-2 text-white/90">{texto}</p>
        </div>
        <a href={linkWhatsApp(MSG_GERAL)} target="_blank" rel="noopener" data-track="cta-whatsapp" className="btn bg-white !text-brand hover:bg-cream">
          <IconWhats className="h-5 w-5" /> Pedir pelo WhatsApp
        </a>
      </div>
    </section>
  );
}

export function BotaoFlutuante() {
  return (
    <a href={linkWhatsApp(MSG_GERAL)} target="_blank" rel="noopener" data-track="flutuante-whatsapp" aria-label="Falar com a Ceará Móveis no WhatsApp" className="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-zap text-white shadow-xl transition hover:scale-105">
      <IconWhats className="h-7 w-7" />
    </a>
  );
}
