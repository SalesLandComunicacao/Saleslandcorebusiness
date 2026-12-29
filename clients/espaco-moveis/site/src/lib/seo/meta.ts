import type { Metadata } from "next";

const OG_PADRAO = { url: "/opengraph.jpg", width: 1200, height: 630 };

/**
 * Open Graph e Twitter de uma página. O `openGraph` da página substitui inteiro o do layout,
 * então imagem, nome do site, tipo e idioma precisam ser repetidos aqui.
 */
export function og(titulo: string, description: string, caminho: string, imagem?: string): Pick<Metadata, "openGraph" | "twitter"> {
  const title = `${titulo} | Espaço Móveis`;
  const images = [imagem ? { url: imagem } : OG_PADRAO];
  return {
    openGraph: { title, description, url: caminho, type: "website", locale: "pt_BR", siteName: "Espaço Móveis", images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}
