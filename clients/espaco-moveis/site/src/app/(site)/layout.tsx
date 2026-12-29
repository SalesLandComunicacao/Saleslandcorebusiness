import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import Flutuantes from "@/components/Flutuantes";

/** Rede de segurança: mesmo sem salvamento no painel, cada página é regerada do banco no máximo de hora em hora. */
export const revalidate = 3600;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <Header />
      {children}
      <Footer />
      <CartDrawer />
      <Flutuantes />
    </CartProvider>
  );
}
