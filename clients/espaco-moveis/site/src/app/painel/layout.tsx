import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Painel | Espaço Móveis" },
  robots: { index: false, follow: false },
};

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-creme">{children}</div>;
}
