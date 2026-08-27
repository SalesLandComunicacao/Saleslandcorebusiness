import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const TITULO = "Antônio Henrique 45111 | Deputado Estadual pelo Ceará";
const DESCRICAO =
  "Antônio Henrique, deputado estadual pelo Ceará. Quatro mandatos como vereador de Fortaleza, duas vezes presidente da Câmara Municipal, terceiro mais votado da Capital em 2022. Trabalho que a gente vê.";

export const metadata: Metadata = {
  metadataBase: new URL("https://antoniohenrique45111.com.br"),
  title: TITULO,
  description: DESCRICAO,
  keywords: [
    "Antônio Henrique",
    "45111",
    "deputado estadual",
    "Ceará",
    "Fortaleza",
    "PSDB",
    "eleições 2026",
  ],
  authors: [{ name: "Antônio Henrique" }],
  openGraph: {
    title: TITULO,
    description: DESCRICAO,
    type: "website",
    locale: "pt_BR",
    siteName: "Antônio Henrique 45111",
    images: [{ url: "/fotos/hero-layout.webp", width: 1920, height: 1080 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRICAO,
    images: ["/fotos/hero-layout.webp"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
