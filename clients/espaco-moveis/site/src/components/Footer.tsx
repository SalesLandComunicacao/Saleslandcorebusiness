import Link from "next/link";
import Logo from "./Logo";
import { INSTAGRAM, WHATSAPP_HUMANO, linkWhats, mensagemGenerica, AMBIENTES } from "@/lib/products";

export default function Footer() {
  return (
    <footer className="bg-preto text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo escuro className="h-20" />
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/70">
            Loja de móveis online em Fortaleza. Você escolhe no site, fecha pelo WhatsApp e paga somente quando o móvel chega na sua casa.
          </p>
          <p className="mt-5 text-sm text-white/70">
            Escritório de vendas e depósito no bairro Serrinha, pertinho do Aeroporto de Fortaleza. Sem showroom aberto ao público.
          </p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Ambientes</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {AMBIENTES.map((a) => (
              <li key={a.slug}>
                <Link href={`/produtos?ambiente=${a.slug}`} className="text-white/85 hover:text-laranja">
                  {a.nome}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-laranja">Atendimento</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <a href={linkWhats(mensagemGenerica())} target="_blank" rel="noopener noreferrer" className="text-white/85 hover:text-laranja">
                WhatsApp {WHATSAPP_HUMANO}
              </a>
            </li>
            <li>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="text-white/85 hover:text-laranja">
                @espacomoveisloja
              </a>
            </li>
            <li className="text-white/60">Todos os dias, das 8h às 20h</li>
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-white/50">
            Preços do catálogo vigente, sujeitos a alteração sem aviso. Cores e disponibilidade confirmadas no atendimento.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-white/50 sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} Espaço Móveis · Fortaleza, CE</span>
          <span>Site por Sales Land</span>
        </div>
      </div>
    </footer>
  );
}
