/* Recriação vetorial da logo oficial: bola laranja, monograma "E" + "E" espelhado, ESPAÇO em bold e MÓVEIS espaçado. */
export function Marca({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1024 1024" className={`shrink-0 ${className}`} aria-hidden="true">
      <circle cx="512" cy="512" r="406" fill="#ff8c1c" />
      <g fill="#ffffff">
        <path d="M358 225h143v58H420v48h68v46h-68v50h81v58H358z" />
        <path d="M666 225H523v58h81v48h-68v46h68v50h-81v58h143z" />
      </g>
      <text x="512" y="612" textAnchor="middle" fill="#ffffff" fontFamily="var(--font-poppins), Arial Black, Arial, sans-serif" fontWeight="800" fontSize="118" letterSpacing="-2">ESPAÇO</text>
      <text x="512" y="702" textAnchor="middle" fill="#ffffff" fontFamily="var(--font-poppins), Arial, sans-serif" fontWeight="500" fontSize="62" letterSpacing="14">MÓVEIS</text>
    </svg>
  );
}

export default function Logo({ className = "h-14", escuro = false }: { className?: string; escuro?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3.5 ${className}`} aria-label="Espaço Móveis">
      <Marca className="h-full w-auto" />
      <span className="inline-grid leading-none">
        <span className={`display block w-max text-[1.7rem] font-extrabold tracking-tight sm:text-[2rem] ${escuro ? "text-white" : "text-preto"}`}>
          Espaço<span className="text-laranja">Móveis</span>
        </span>
        <span className={`mt-2 block text-[0.66rem] font-semibold uppercase tracking-[0.17em] [text-align-last:justify] sm:text-[0.74rem] ${escuro ? "text-white/70" : "text-cinza"}`}>
          Mobiliário para toda casa
        </span>
      </span>
    </span>
  );
}
