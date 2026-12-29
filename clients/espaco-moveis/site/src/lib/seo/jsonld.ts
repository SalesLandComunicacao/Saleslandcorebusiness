import { INSTAGRAM, SITE_URL, WHATSAPP, imagem, type Product } from "@/lib/products";

const abs = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u}`);
const LOJA_ID = `${SITE_URL}/#loja`;

/** A loja como entidade. Só o que o site publica: sem rua (não há showroom) e sem nota de avaliação. */
export function ldLoja() {
  return {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    "@id": LOJA_ID,
    name: "Espaço Móveis",
    slogan: "Mobiliário para toda casa",
    description: "Loja de móveis online de Fortaleza. Pedido pelo WhatsApp, entrega em Fortaleza e Região Metropolitana e pagamento só na entrega.",
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-180.png`,
    image: `${SITE_URL}/opengraph.jpg`,
    telephone: `+${WHATSAPP}`,
    address: { "@type": "PostalAddress", addressLocality: "Fortaleza", addressRegion: "CE", addressCountry: "BR" },
    areaServed: [{ "@type": "City", name: "Fortaleza" }, { "@type": "AdministrativeArea", name: "Região Metropolitana de Fortaleza" }],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "08:00",
      closes: "20:00",
    },
    paymentAccepted: "Dinheiro, Pix, cartão de débito, cartão de crédito",
    currenciesAccepted: "BRL",
    sameAs: [INSTAGRAM],
  };
}

export function ldSite() {
  return { "@context": "https://schema.org", "@type": "WebSite", name: "Espaço Móveis", url: SITE_URL, inLanguage: "pt-BR", publisher: { "@id": LOJA_ID } };
}

export function ldFaq(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function ldProduto(p: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    ...(p.images.length ? { image: p.images.map(abs) } : {}),
    ...(p.info.length ? { description: p.info.join(". ") } : {}),
    category: p.cat,
    sku: p.slug,
    ...(p.variants.length ? { color: p.variants.join(", ") } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "BRL",
      price: p.avista.toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url: `${SITE_URL}/produtos/${p.slug}`,
      seller: { "@type": "Organization", "@id": LOJA_ID, name: "Espaço Móveis" },
    },
  };
}

export function ldTrilha(itens: { nome: string; caminho: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: itens.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.nome, item: `${SITE_URL}${i.caminho}` })),
  };
}

export function ldLista(nome: string, produtos: Pick<Product, "name" | "slug" | "images">[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: nome,
    numberOfItems: produtos.length,
    itemListElement: produtos.map((p, n) => ({ "@type": "ListItem", position: n + 1, name: p.name, url: `${SITE_URL}/produtos/${p.slug}`, ...(p.images.length ? { image: abs(imagem(p)) } : {}) })),
  };
}
