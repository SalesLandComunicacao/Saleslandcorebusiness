/** Dados estruturados. `<` é escapado para o conteúdo (nomes editados no painel) não fechar a tag. */
export default function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
