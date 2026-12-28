import { SITE } from '@/content/site';
import { meta } from '@/lib/seo/meta';
import { Cabecalho } from '@/components/site/Pagina';

export const metadata = meta({
  titulo: 'Termos de uso',
  descricao: 'Condições de uso do catálogo online da Ceará Móveis: preços, disponibilidade, imagens e pedidos.',
  path: '/termos-de-uso',
});

export default function Pagina() {
  return (
    <>
      <Cabecalho trilha={[{ nome: 'Termos de uso', path: '/termos-de-uso' }]} titulo="Termos de uso" />
      <div className="container-x prose-cm max-w-3xl pt-8">
        <h2>Catálogo e preços</h2>
        <p>Os preços, medidas e condições exibidos neste site são informados pela {SITE.nome} e podem mudar sem aviso. O valor e a disponibilidade de cada móvel são confirmados no WhatsApp no momento do pedido.</p>
        <h2>Pedidos</h2>
        <p>O pedido é feito e confirmado pelo WhatsApp {SITE.whatsappExibicao}. O site não processa pagamentos.</p>
        <h2>Imagens</h2>
        <p>As fotos ilustram os produtos. As cores podem variar conforme a tela do aparelho; confirme cor e acabamento no WhatsApp.</p>
        <h2>Entrega</h2>
        <p>A entrega grátis vale para Fortaleza. Prazos e outras localidades são combinados no atendimento.</p>
        <p className="text-sm">Atualizados em 28 de dezembro de 2026.</p>
      </div>
    </>
  );
}
