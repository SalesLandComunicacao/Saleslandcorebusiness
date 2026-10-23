import type { Metadata } from "next";
import { DM_Sans, Poppins } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { SITE_URL } from "@/lib/products";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import Flutuantes from "@/components/Flutuantes";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const dm = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
  display: "swap",
});

const TITULO = "Espaço Móveis | Móveis em Fortaleza com entrega e pagamento só na entrega";
const DESCRICAO =
  "Mobiliário para toda casa com preço de fábrica em Fortaleza: guarda-roupas, camas box, cozinhas, racks e sofás. Escolha no site, peça pelo WhatsApp e pague somente quando o móvel chegar na sua casa.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITULO, template: "%s | Espaço Móveis" },
  description: DESCRICAO,
  keywords: ["Espaço Móveis", "móveis Fortaleza", "guarda-roupa barato", "cama box Fortaleza", "cozinha completa", "loja de móveis online", "pague na entrega"],
  openGraph: {
    title: TITULO,
    description: DESCRICAO,
    type: "website",
    locale: "pt_BR",
    siteName: "Espaço Móveis",
    images: [{ url: "/opengraph.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRICAO, images: ["/opengraph.jpg"] },
  robots: { index: true, follow: true },
  other: { "facebook-domain-verification": "86hwlom8rq1vonme0i0r004989ovfe" },
  icons: { icon: "/brand/logo-180.png", apple: "/brand/logo-180.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${poppins.variable} ${dm.variable} h-full`}>
      <body className="min-h-full antialiased">
        <CartProvider>
          <Header />
          {children}
          <Footer />
          <CartDrawer />
          <Flutuantes />
        </CartProvider>
      </body>
    </html>
  );
}
