import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { BotaoFlutuante } from '@/components/site/Blocos';
import { JsonLd } from '@/components/site/JsonLd';
import { lojaLd, siteLd } from '@/lib/seo/jsonld';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">{children}</main>
      <Footer />
      <BotaoFlutuante />
      <JsonLd data={[lojaLd(), siteLd()]} />
    </>
  );
}
