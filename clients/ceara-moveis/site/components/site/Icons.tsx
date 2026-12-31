type P = { className?: string };
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const IconTruck = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z" /><circle cx="7.5" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></svg>
);
export const IconCard = ({ className }: P) => (
  <svg {...base} className={className}><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18M7 15h4" /></svg>
);
export const IconHand = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.500-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
);
export const IconBox = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.500z" /><path d="M3.500 7.500L12 12l8.500-4.500M12 12v9" /></svg>
);
export const IconTag = ({ className }: P) => (
  <svg {...base} className={className}><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.500" cy="8.500" r="1.400" /></svg>
);
export const IconPin = ({ className }: P) => (
  <svg {...base} className={className}><path d="M12 21s7-6.2 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></svg>
);
export const IconArrow = ({ className }: P) => (
  <svg {...base} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconGlobe = ({ className }: P) => (
  <svg {...base} className={className}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.200 3 14.800 0 18M12 3c-3 3.200-3 14.800 0 18" /></svg>
);
export const IconWhats = ({ className }: P) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm0 18.200a8.200 8.200 0 0 1-4.200-1.150l-.3-.18-3 .78.800-2.900-.200-.300A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.250-.120-1.450-.720-1.680-.800-.220-.080-.390-.120-.550.120-.160.250-.630.800-.770.960-.140.160-.280.180-.530.060a6.700 6.700 0 0 1-3.340-2.920c-.250-.430.250-.400.720-1.340.080-.160.040-.300-.020-.420-.060-.120-.550-1.330-.760-1.820-.200-.480-.400-.410-.550-.420h-.470c-.160 0-.420.060-.650.300-.220.250-.850.830-.850 2.020s.870 2.350 1 2.510c.120.160 1.710 2.610 4.150 3.660 1.540.660 2.150.720 2.920.610.470-.070 1.450-.590 1.650-1.170.200-.570.200-1.060.140-1.170-.060-.100-.220-.160-.470-.280z" />
  </svg>
);
export const Estrelas = ({ nota = 5, className = '' }: { nota?: number; className?: string }) => (
  <span className={`inline-flex gap-0.5 text-sun ${className}`} role="img" aria-label={`${String(nota).replace('.', ',')} de 5 estrelas`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <svg key={i} width="16" height="16" viewBox="0 0 20 20" fill={i <= Math.round(nota) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2" aria-hidden>
        <path d="M10 1.600l2.600 5.300 5.800.800-4.200 4.100 1 5.800L10 14.900l-5.200 2.700 1-5.800L1.600 7.700l5.800-.800z" />
      </svg>
    ))}
  </span>
);
