import Link from "next/link";
import { linkWhats, mensagemGenerica } from "@/lib/products";
import { IconeWhats } from "./CtaWhats";

const Anel = ({ children, verde = false }: { children: React.ReactNode; verde?: boolean }) => (
  <div className={`relative mx-auto flex aspect-square size-24 items-center justify-center rounded-full border-2 ${verde ? "border-verde/60" : "border-laranja/60"} before:absolute before:-inset-3 before:rounded-full before:border before:border-preto/10 after:absolute after:-inset-6 after:rounded-full after:border after:border-preto/5 transition-transform duration-500 group-hover:scale-105`}>
    {children}
  </div>
);

export default function Processo({ compacto = false }: { compacto?: boolean }) {
  const base = "group relative flex flex-col overflow-hidden rounded-3xl border border-preto/10 bg-white text-preto shadow-[0_24px_60px_-30px_rgb(0_0_0/0.6)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_30px_70px_-30px_rgb(255_145_24/0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-laranja";
  const num = (n: number, verde = false) => (
    <span className={`absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold ${verde ? "bg-verde text-verde-texto" : "bg-laranja text-white"}`}>{n}</span>
  );
  return (
    <ol className={`grid gap-3 sm:grid-cols-3 ${compacto ? "" : "lg:gap-4"}`} aria-label="Como funciona em 3 passos">
      {/* 1 — Clique no link */}
      <li className="contents">
        <Link href="/produtos" className={base}>
          {num(1)}
          <div className="px-6 pb-6 pt-14">
            <Anel>
              <svg viewBox="0 0 24 24" className="h-10 w-10 text-laranja transition-transform duration-500 group-hover:-rotate-12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 4l7.07 17 2.51-7.39L21 11.07z" />
              </svg>
              <span className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-laranja/20 opacity-0 transition-opacity duration-500 group-hover:animate-ping group-hover:opacity-100" aria-hidden="true" />
            </Anel>
            <h3 className="mt-6 text-center text-lg font-extrabold">Clique no link</h3>
            <p className="mt-1.5 text-center text-sm text-grafite">Entre no catálogo. Sem cadastro, sem cartão.</p>
          </div>
        </Link>
      </li>
      {/* 2 — Escolha o produto */}
      <li className="contents">
        <Link href="/produtos" className={base}>
          {num(2)}
          <div className="px-6 pb-6 pt-14">
            <Anel>
              <svg viewBox="0 0 24 24" className="h-10 w-10 text-laranja" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 11V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2" />
                <path d="M3 13a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <path d="M5 18v2M19 18v2M7 11v2M17 11v2" />
              </svg>
              <svg viewBox="0 0 24 24" className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-white p-1 text-verde-escuro shadow transition-transform duration-500 group-hover:scale-125" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
            </Anel>
            <h3 className="mt-6 text-center text-lg font-extrabold">Escolha o produto</h3>
            <p className="mt-1.5 text-center text-sm text-grafite">Foto, medidas, preço à vista e em 12x. Adicione quantos quiser.</p>
          </div>
        </Link>
      </li>
      {/* 3 — 2 minutos */}
      <li className="contents">
        <a href={linkWhats(mensagemGenerica())} target="_blank" rel="noopener noreferrer" className={`${base} border-verde/40`}>
          {num(3, true)}
          <div className="px-6 pb-6 pt-14">
            <div className="relative mx-auto flex h-24 w-52 items-center justify-center">
              <svg className="absolute inset-0 h-full w-full text-verde/25 transition-colors duration-500 group-hover:text-verde/45" viewBox="0 0 254 104" fill="none" aria-hidden="true">
                <path d="M112.891 97.7022C140.366 97.0802 171.004 94.6715 201.087 87.5116C210.43 85.2881 219.615 82.6412 228.284 78.2473C232.198 76.3179 235.905 73.9942 239.348 71.3124C241.85 69.2557 243.954 66.7571 245.555 63.9408C249.34 57.3235 248.281 50.5341 242.498 45.6109C239.033 42.7237 235.228 40.2703 231.169 38.3054C219.443 32.7209 207.141 28.4382 194.482 25.534C184.013 23.1927 173.358 21.7755 162.64 21.2989C161.376 21.3512 160.113 21.181 158.908 20.796C158.034 20.399 156.857 19.1682 156.962 18.4535C157.115 17.8927 157.381 17.3689 157.743 16.9139C158.104 16.4588 158.555 16.0821 159.067 15.8066C160.14 15.4683 161.274 15.3733 162.389 15.5286C179.805 15.3566 196.626 18.8373 212.998 24.462C220.978 27.2494 228.798 30.4747 236.423 34.1232C240.476 36.1159 244.202 38.7131 247.474 41.8258C254.342 48.2578 255.745 56.9397 251.841 65.4892C249.793 69.8582 246.736 73.6777 242.921 76.6327C236.224 82.0192 228.522 85.4602 220.502 88.2924C205.017 93.7847 188.964 96.9081 172.738 99.2109C153.442 101.949 133.993 103.478 114.506 103.79C91.1468 104.161 67.9334 102.97 45.1169 97.5831C36.0094 95.5616 27.2626 92.1655 19.1771 87.5116C13.839 84.5746 9.1557 80.5802 5.41318 75.7725C-0.54238 67.7259 -1.13794 59.1763 3.25594 50.2827C5.82447 45.3918 9.29572 41.0315 13.4863 37.4319C24.2989 27.5721 37.0438 20.9681 50.5431 15.7272C68.1451 8.8849 86.4883 5.1395 105.175 2.83669C129.045 0.0992292 153.151 0.134761 177.013 2.94256C197.672 5.23215 218.04 9.01724 237.588 16.3889C240.089 17.3418 242.498 18.5197 244.933 19.6446C246.627 20.4387 247.725 21.6695 246.997 23.615C246.455 25.1105 244.814 25.5605 242.63 24.5811C230.322 18.9961 217.233 16.1904 204.117 13.4376C188.761 10.3438 173.2 8.36665 157.558 7.52174C129.914 5.70776 102.154 8.06792 75.2124 14.5228C60.6177 17.8788 46.5758 23.2977 33.5102 30.6161C26.6595 34.3329 20.4123 39.0673 14.9818 44.658C12.9433 46.8071 11.1336 49.1622 9.58207 51.6855C4.87056 59.5336 5.61172 67.2494 11.9246 73.7608C15.2064 77.0494 18.8775 79.925 22.8564 82.3236C31.6176 87.7101 41.3848 90.5291 51.3902 92.5804C70.6068 96.5773 90.0219 97.7419 112.891 97.7022Z" fill="currentColor" />
              </svg>
              <span className="display relative flex items-baseline gap-1 text-5xl font-extrabold text-preto">
                <IconeWhats className="h-12 w-12 text-verde-escuro" />
              </span>
              <span className="absolute -right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-verde text-verde-texto shadow transition-transform duration-500 group-hover:scale-110" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              </span>
            </div>
            <h3 className="mt-4 text-center text-lg font-extrabold">Orçamento no seu WhatsApp</h3>
            <p className="mt-1.5 text-center text-sm text-grafite">Em poucos minutos, em horário comercial, um vendedor responde com o orçamento.</p>
          </div>
        </a>
      </li>
    </ol>
  );
}
