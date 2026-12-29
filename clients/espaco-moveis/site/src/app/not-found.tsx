import SiteLayout from "./(site)/layout";
import NotFound from "./(site)/not-found";

/** Endereço que não existe em nenhuma parte do site: mesma página de erro, com cabeçalho e rodapé. */
export default function NaoEncontrada() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
