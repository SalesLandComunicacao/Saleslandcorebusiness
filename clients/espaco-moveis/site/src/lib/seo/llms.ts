import { AMBIENTES, INSTAGRAM, SITE_URL, WHATSAPP_HUMANO, catSlug, preco, type Product } from "@/lib/products";

/** Resumo do site para assistentes de I.A, gerado do catálogo. Só fatos publicados no site. */
export function llmsTxt(produtos: Product[], faq: { q: string; a: string }[]): string {
  const linhas: string[] = [
    "# Espaço Móveis",
    "",
    "> Loja de móveis online de Fortaleza, CE. O cliente escolhe no site, envia o pedido pelo WhatsApp e paga somente na entrega. Entrega em Fortaleza e Região Metropolitana.",
    "",
    `- WhatsApp: ${WHATSAPP_HUMANO}`,
    "- Atendimento: todos os dias, das 8h às 20h",
    "- Escritório de vendas e depósito no bairro Serrinha, Fortaleza (sem showroom aberto ao público)",
    `- Instagram: ${INSTAGRAM}`,
    `- Catálogo completo: ${SITE_URL}/produtos (${produtos.length} móveis)`,
    "",
  ];
  for (const a of AMBIENTES) {
    const cats = a.categorias.map((c) => ({ c, ps: produtos.filter((p) => p.cat === c) })).filter((x) => x.ps.length);
    if (!cats.length) continue;
    linhas.push(`## ${a.nome}`, "");
    for (const { c, ps } of cats) {
      const menor = Math.min(...ps.map((p) => p.avista));
      linhas.push(`- [${c}](${SITE_URL}/moveis/${catSlug(c)}): ${ps.length} ${ps.length === 1 ? "modelo" : "modelos"}, a partir de ${preco(menor).replace(/\u00a0/g, " ")} à vista`);
    }
    linhas.push("");
  }
  linhas.push("## Perguntas frequentes", "");
  for (const f of faq) linhas.push(`### ${f.q}`, "", f.a, "");
  return linhas.join("\n");
}
