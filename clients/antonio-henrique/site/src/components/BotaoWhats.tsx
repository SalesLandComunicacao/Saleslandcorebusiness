import { WHATSAPP_GRUPO } from "@/lib/campanha";

function IconeWhats({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.57-.48-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.28.17-1.41-.07-.13-.27-.2-.57-.35Z" />
      <path d="M12.04 2C6.6 2 2.18 6.42 2.18 11.86c0 1.74.46 3.44 1.32 4.94L2 22l5.34-1.4a9.83 9.83 0 0 0 4.7 1.2h.01c5.43 0 9.85-4.42 9.85-9.86 0-2.63-1.02-5.11-2.88-6.97A9.79 9.79 0 0 0 12.04 2Zm0 17.96h-.01a8.2 8.2 0 0 1-4.17-1.14l-.3-.18-3.1.81.83-3.02-.2-.31a8.15 8.15 0 0 1-1.25-4.36c0-4.52 3.68-8.2 8.2-8.2a8.14 8.14 0 0 1 5.8 2.4 8.14 8.14 0 0 1 2.4 5.8c0 4.53-3.68 8.2-8.2 8.2Z" />
    </svg>
  );
}

export default function BotaoWhats({
  children,
  tom = "verde",
  className = "",
}: {
  children: React.ReactNode;
  tom?: "verde" | "amarelo" | "azul";
  className?: string;
}) {
  const cores = {
    verde: "bg-verde text-white hover:bg-verde-hover",
    amarelo: "bg-amarelo text-azul-escuro hover:bg-amarelo-escuro",
    azul: "bg-azul text-white hover:bg-azul-escuro",
  }[tom];

  // O pulso carrega a própria sombra; uma classe shadow-* aqui a anularia.
  const pulso = tom === "verde" ? "cta-pulsante" : "shadow-lg hover:shadow-xl";

  return (
    <a
      href={WHATSAPP_GRUPO}
      target="_blank"
      rel="noopener noreferrer"
      className={`ui-cond inline-flex items-center justify-center gap-3 rounded-full px-7 py-4 text-sm sm:text-base transition-colors duration-200 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-amarelo ${cores} ${pulso} ${className}`}
    >
      <IconeWhats className="h-5 w-5 shrink-0" />
      {children}
    </a>
  );
}
