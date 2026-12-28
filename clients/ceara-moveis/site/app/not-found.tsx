import SiteLayout from './(site)/layout';
import NaoEncontrada from './(site)/not-found';

/** Endereços que não casam com nenhuma rota: mesma página 404 do site, com cabeçalho e rodapé. */
export default function NotFound() {
  return (
    <SiteLayout>
      <NaoEncontrada />
    </SiteLayout>
  );
}
