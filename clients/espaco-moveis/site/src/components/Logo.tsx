export default function Logo({ className = "h-11", escuro = false }: { className?: string; escuro?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Espaço Móveis">
      <svg viewBox="0 0 64 64" className="h-full w-auto shrink-0" aria-hidden="true">
        <circle cx="32" cy="32" r="32" fill="#ff9118" />
        <rect x="14" y="16" width="36" height="32" rx="6" fill="#ffffff" />
        <path d="M20 22h10v4h-6v2.5h5.5v4H24V35h6v4H20z" fill="#ff9118" />
        <path d="M44 22H34v4h6v2.5h-5.5v4H40V35h-6v4h10z" fill="#ff9118" />
      </svg>
      <span className="leading-none">
        <span className={`display block text-[1.05rem] font-extrabold tracking-tight ${escuro ? "text-white" : "text-preto"}`}>
          Espaço<span className="text-laranja">Móveis</span>
        </span>
        <span className={`block text-[0.58rem] font-semibold uppercase tracking-[0.22em] ${escuro ? "text-white/70" : "text-cinza"}`}>
          Fortaleza · CE
        </span>
      </span>
    </span>
  );
}
