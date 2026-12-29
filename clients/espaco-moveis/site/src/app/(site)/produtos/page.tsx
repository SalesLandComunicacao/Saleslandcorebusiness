import type { Metadata } from "next";
import Catalogo from "@/components/Catalogo";
import { NaoAchou } from "@/components/NaoAchou";
import GarantiaUmMinuto from "@/components/GarantiaUmMinuto";
import JsonLd from "@/components/JsonLd";
import { listarProdutos } from "@/lib/dados";
import { contar } from "@/lib/catalogo";
import { resumo } from "@/lib/products";
import { ldTrilha } from "@/lib/seo/jsonld";
import { og } from "@/lib/seo/meta";

const DESCRICAO = "Móveis para quarto, sala, cozinha, home office e infantil com preço à vista e em até 12x. Entrega em Fortaleza e pagamento só na entrega.";

export const metadata: Metadata = {
  title: "Catálogo de móveis em Fortaleza",
  description: DESCRICAO,
  alternates: { canonical: "/produtos" },
  ...og("Catálogo de móveis em Fortaleza", DESCRICAO, "/produtos"),
};

export default async function ProdutosPage() {
  const produtos = await listarProdutos();
  return (
    <main>
      <JsonLd data={ldTrilha([{ nome: "Início", caminho: "/" }, { nome: "Catálogo", caminho: "/produtos" }])} />
      <Catalogo produtos={produtos.map(resumo)} titulo="Catálogo de móveis" contagens={contar(produtos)} />
      <NaoAchou />
      <GarantiaUmMinuto />
    </main>
  );
}
