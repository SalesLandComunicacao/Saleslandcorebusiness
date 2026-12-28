import { SITE, enderecoLinha } from '@/content/site';
import { meta } from '@/lib/seo/meta';
import { Cabecalho } from '@/components/site/Pagina';

export const metadata = meta({
  titulo: 'Política de privacidade',
  descricao: 'Como o site da Ceará Móveis trata os dados de quem navega e faz pedidos pelo WhatsApp.',
  path: '/politica-de-privacidade',
});

export default function Pagina() {
  return (
    <>
      <Cabecalho trilha={[{ nome: 'Política de privacidade', path: '/politica-de-privacidade' }]} titulo="Política de privacidade" />
      <div className="container-x prose-cm max-w-3xl pt-8">
        <h2>O que este site coleta</h2>
        <p>Este site é um catálogo. Ele não tem cadastro, carrinho nem formulário: para navegar, você não informa nenhum dado pessoal.</p>
        <h2>Pedidos pelo WhatsApp</h2>
        <p>Ao tocar em “Pedir pelo WhatsApp”, você é levado ao aplicativo do WhatsApp para conversar com a loja. Os dados que você enviar na conversa (nome, telefone, endereço de entrega) são usados somente para atender, entregar e montar o seu pedido.</p>
        <h2>Serviços de terceiros</h2>
        <p>A página “A loja” exibe um mapa do Google Maps, que pode registrar dados de navegação conforme a política do Google. Os links para WhatsApp, Instagram e Google Maps levam a serviços com políticas próprias.</p>
        <h2>Seus direitos</h2>
        <p>Você pode pedir a consulta, a correção ou a exclusão dos seus dados a qualquer momento, pelo WhatsApp {SITE.whatsappExibicao} ou na loja, na {enderecoLinha()}.</p>
        <p className="text-sm">Atualizada em 28 de dezembro de 2026.</p>
      </div>
    </>
  );
}
