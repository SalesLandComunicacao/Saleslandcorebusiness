import { FAQ } from '@/content/faq';
import { meta } from '@/lib/seo/meta';
import { faqLd } from '@/lib/seo/jsonld';
import { Cabecalho } from '@/components/site/Pagina';
import { ChamadaWhatsApp, ListaFaq } from '@/components/site/Blocos';
import { JsonLd } from '@/components/site/JsonLd';

export const metadata = meta({
  titulo: 'Dúvidas frequentes sobre entrega, montagem e pagamento',
  descricao: 'Respostas da Ceará Móveis sobre entrega em Fortaleza, prazo de montagem, pagamento na entrega, parcelamento e como fazer o pedido.',
  path: '/duvidas',
});

export default function Pagina() {
  return (
    <>
      <Cabecalho trilha={[{ nome: 'Dúvidas', path: '/duvidas' }]} titulo="Dúvidas frequentes" resumo="O que os clientes mais perguntam sobre entrega, montagem, pagamento e pedido." />
      <div className="container-x max-w-3xl pt-10">
        <ListaFaq itens={FAQ} />
        <div className="pt-12"><ChamadaWhatsApp titulo="Não achou a sua dúvida?" texto="Chame no WhatsApp e fale direto com a equipe da loja." /></div>
      </div>
      <JsonLd data={faqLd(FAQ)} />
    </>
  );
}
