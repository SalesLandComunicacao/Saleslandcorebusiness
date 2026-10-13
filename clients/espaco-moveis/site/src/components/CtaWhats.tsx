import { linkWhats, mensagemGenerica } from "@/lib/products";

const Icone = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2m0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.54-3.7 8.24-8.23 8.24m4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28" />
  </svg>
);

type Props = {
  texto?: string;
  mensagem?: string;
  href?: string;
  tamanho?: "sm" | "md" | "lg";
  className?: string;
  pulsar?: boolean;
  bloco?: boolean;
};

export default function CtaWhats({ texto = "Pedir pelo WhatsApp", mensagem, href, tamanho = "md", className = "", pulsar = true, bloco = false }: Props) {
  const link = href ?? linkWhats(mensagem ?? mensagemGenerica());
  const tam =
    tamanho === "lg"
      ? "px-7 py-4 text-base sm:text-lg gap-3"
      : tamanho === "sm"
        ? "px-4 py-2.5 text-sm gap-2"
        : "px-6 py-3.5 text-[0.95rem] gap-2.5";
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className={`${pulsar ? "cta-pulse" : ""} ${bloco ? "flex w-full" : "inline-flex"} items-center justify-center rounded-full bg-verde font-bold text-verde-texto transition-transform duration-200 hover:scale-[1.03] hover:bg-[#2ee472] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde-escuro ${tam} ${className}`}
    >
      <Icone className={tamanho === "lg" ? "h-6 w-6" : "h-5 w-5"} />
      <span>{texto}</span>
    </a>
  );
}

export { Icone as IconeWhats };
