import { SITE, abs } from '@/content/site';
import { categoriaPorSlug } from '@/content/categorias';
import { materialSimples, precoVigente } from '@/lib/preco';
import type { Produto } from '@/lib/types';

type Ld = Record<string, unknown>;
const CTX = 'https://schema.org';
export const LOJA_ID = `${SITE.url}/#loja`;

export function lojaLd(): Ld {
  return {
    '@context': CTX,
    '@type': 'FurnitureStore',
    '@id': LOJA_ID,
    name: SITE.nomeCompleto,
    alternateName: SITE.nome,
    description: SITE.descricao,
    url: SITE.url,
    image: abs('/img/fachada.webp'),
    logo: abs('/img/logo.png'),
    telephone: `+${SITE.whatsapp}`,
    currenciesAccepted: 'BRL',
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${SITE.endereco.rua} - ${SITE.endereco.bairro}`,
      addressLocality: SITE.endereco.cidade,
      addressRegion: SITE.endereco.uf,
      postalCode: SITE.endereco.cep,
      addressCountry: 'BR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    hasMap: SITE.maps,
    areaServed: { '@type': 'City', name: 'Fortaleza' },
    openingHoursSpecification: SITE.horario.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.schema,
      opens: h.abre,
      closes: h.fecha,
    })),
    sameAs: [SITE.instagram],
  };
}

export function siteLd(): Ld {
  return { '@context': CTX, '@type': 'WebSite', '@id': `${SITE.url}/#site`, name: SITE.nome, url: SITE.url, inLanguage: 'pt-BR', publisher: { '@id': LOJA_ID } };
}

const medida = (v: number | null) => (v == null ? undefined : { '@type': 'QuantitativeValue', value: v, unitCode: 'CMT' });

export function produtoLd(p: Produto): Ld {
  const cat = categoriaPorSlug(p.categoria);
  const url = abs(`/movel/${p.slug}`);
  return {
    '@context': CTX,
    '@type': 'Product',
    '@id': `${url}#produto`,
    name: p.nome,
    url,
    ...(p.descricao ? { description: p.descricao } : {}),
    ...(cat ? { category: cat.nome } : {}),
    ...(p.fotos.length ? { image: p.fotos.map((f) => abs(f.url)) } : {}),
    ...(materialSimples(p.material) ? { material: materialSimples(p.material) } : {}),
    height: medida(p.altura_cm),
    width: medida(p.largura_cm),
    depth: medida(p.profundidade_cm),
    offers: {
      '@type': 'Offer',
      url,
      price: precoVigente(p).toFixed(2),
      priceCurrency: 'BRL',
      availability: `${CTX}/${p.ativo ? 'InStock' : 'OutOfStock'}`,
      itemCondition: `${CTX}/NewCondition`,
      seller: { '@id': LOJA_ID },
      areaServed: { '@type': 'City', name: 'Fortaleza' },
    },
  };
}

export function breadcrumbLd(trilha: { nome: string; path: string }[]): Ld {
  return {
    '@context': CTX,
    '@type': 'BreadcrumbList',
    itemListElement: trilha.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.nome, item: abs(t.path) })),
  };
}

export function faqLd(itens: { pergunta: string; resposta: string }[]): Ld {
  return {
    '@context': CTX,
    '@type': 'FAQPage',
    mainEntity: itens.map((i) => ({ '@type': 'Question', name: i.pergunta, acceptedAnswer: { '@type': 'Answer', text: i.resposta } })),
  };
}

export function listaLd(nome: string, produtos: Produto[]): Ld {
  return {
    '@context': CTX,
    '@type': 'ItemList',
    name: nome,
    numberOfItems: produtos.length,
    itemListElement: produtos.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/movel/${p.slug}`), name: p.nome })),
  };
}

export function artigoLd(a: { titulo: string; resumo: string; slug: string; data: string; imagem: string }): Ld {
  const url = abs(`/blog/${a.slug}`);
  return {
    '@context': CTX,
    '@type': 'BlogPosting',
    headline: a.titulo,
    description: a.resumo,
    url,
    mainEntityOfPage: url,
    image: abs(a.imagem),
    datePublished: a.data,
    dateModified: a.data,
    inLanguage: 'pt-BR',
    author: { '@id': LOJA_ID },
    publisher: { '@id': LOJA_ID },
  };
}

/** Serializa para <script type="application/ld+json"> sem permitir fechar a tag. */
export const ldJson = (ld: Ld | Ld[]) => JSON.stringify(ld).replace(/</g, '\\u003c');
