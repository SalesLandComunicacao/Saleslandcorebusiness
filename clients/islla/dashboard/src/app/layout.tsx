import type { Metadata } from "next";
import { Inter, Marcellus } from "next/font/google";
import "./globals.css";

const corpo = Inter({ variable: "--font-corpo", subsets: ["latin"] });
const marca = Marcellus({ variable: "--font-marca", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Dashboard Comercial · The Clinic | Dra. Islla",
  description: "Dashboard comercial de harmonização orofacial da The Clinic, Dra. Islla Paiva.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${corpo.variable} ${marca.variable} h-full`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
