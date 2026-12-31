import Link from 'next/link';
import Image from 'next/image';
import { SITE, enderecoLinha } from '@/content/site';
import { CATEGORIAS } from '@/content/categorias';
import { linkWhatsApp, MSG_GERAL } from '@/lib/whatsapp';

export function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Image src="/img/logo-branca.svg" alt="Ceará Móveis" width={202} height={44} unoptimized />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">{SITE.descricao}</p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">Móveis</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {CATEGORIAS.map((c) => (
              <li key={c.slug}><Link href={`/moveis/${c.slug}`} className="hover:text-white">{c.nome}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">Ajuda</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/entrega-e-montagem" className="hover:text-white">Entrega e montagem</Link></li>
            <li><Link href="/formas-de-pagamento" className="hover:text-white">Formas de pagamento</Link></li>
            <li><Link href="/duvidas" className="hover:text-white">Dúvidas frequentes</Link></li>
            <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
            <li><Link href="/loja" className="hover:text-white">A loja</Link></li>
            <li><Link href="/politica-de-privacidade" className="hover:text-white">Política de privacidade</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">Loja</h2>
          <address className="mt-4 space-y-2 text-sm not-italic">
            <p>{enderecoLinha()}</p>
            {SITE.horario.map((h) => (<p key={h.dias}>{h.dias}: {h.horas}</p>))}
            <p><a href={linkWhatsApp(MSG_GERAL)} target="_blank" rel="noopener" data-track="footer-whatsapp" className="font-semibold text-white hover:underline">WhatsApp {SITE.whatsappExibicao}</a></p>
            <p><a href={SITE.instagram} target="_blank" rel="noopener" className="hover:text-white">Instagram {SITE.instagramUser}</a></p>
            <p><a href={SITE.maps} target="_blank" rel="noopener" className="hover:text-white">Ver no Google Maps</a></p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-1 py-5 text-xs text-white/55 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.nome}. Preços e disponibilidade sujeitos a confirmação no WhatsApp.</p>
          <p>Site por Sales Land</p>
        </div>
      </div>
    </footer>
  );
}
