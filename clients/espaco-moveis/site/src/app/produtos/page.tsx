import { Suspense } from "react";
import type { Metadata } from "next";
import Catalogo from "@/components/Catalogo";
import CtaWhats from "@/components/CtaWhats";
import GarantiaUmMinuto from "@/components/GarantiaUmMinuto";

export const metadata: Metadata = {
  title: "Catálogo de móveis",
  description:
    "Móveis para quarto, sala, cozinha, home office e infantil com preço à vista e em até 12x. Entrega em Fortaleza e pagamento só na entrega.",
};

export default function ProdutosPage() {
  return (
    <main>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-cinza">Carregando catálogo…</div>}>
        <Catalogo />
      </Suspense>
      <section className="bg-creme py-14">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Não achou o modelo? Manda a foto que a gente encontra.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-grafite">Trabalhamos com mais de 20 fabricantes. Se viu um móvel em outro lugar, mande no WhatsApp e nós cotamos o mesmo modelo em poucos minutos, em horário comercial.</p>
          <CtaWhats texto="Pedir cotação no WhatsApp" mensagem="Olá, Espaço Móveis! Não achei um modelo no site. Posso mandar a foto para vocês cotarem?" tamanho="lg" className="mt-6" />
        </div>
      </section>
      <GarantiaUmMinuto />
    </main>
  );
}
