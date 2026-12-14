// Marca d'água de fundo: traço fino, baixa opacidade, nunca captura clique.

const traco = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Seringa() {
  return (
    <svg viewBox="0 0 120 320" {...traco}>
      <path d="M60 4v40M44 44h32M48 44v150a12 12 0 0 0 24 0V44M40 204h40M60 204v70M60 274l-3 40h6z" />
      <path d="M48 70h10M48 92h14M48 114h10M48 136h14M48 158h10M48 180h14" />
      <path d="M36 4h48" />
    </svg>
  );
}

function Ampola() {
  return (
    <svg viewBox="0 0 120 180" {...traco}>
      <path d="M40 8h40v18H40zM46 26v14c-14 6-20 16-20 30v86a12 12 0 0 0 12 12h44a12 12 0 0 0 12-12V70c0-14-6-24-20-30V26" />
      <path d="M26 92h68M26 138h68M44 110h32M44 122h22" />
    </svg>
  );
}

function Rosto() {
  return (
    <svg viewBox="0 0 260 340" {...traco}>
      <path d="M130 12c-58 0-96 44-96 110 0 40 8 70 22 100 14 32 38 64 74 64s60-32 74-64c14-30 22-60 22-100 0-66-38-110-96-110z" />
      <path d="M72 128c12-10 30-10 42 0M146 128c12-10 30-10 42 0M68 108c14-10 34-12 48-4M144 104c14-8 34-6 48 4" />
      <path d="M130 132v52c0 8-10 10-14 14M118 204c8 4 16 4 24 0M100 236c20 10 40 10 60 0M106 236c16-6 32-6 48 0" />
      <path strokeDasharray="3 6" d="M130 12v274M38 150h184M52 208h156M60 76h140M92 40l-30 220M168 40l30 220" />
    </svg>
  );
}

function Molecula() {
  return (
    <svg viewBox="0 0 160 160" {...traco}>
      <circle cx="80" cy="80" r="14" />
      <circle cx="28" cy="40" r="10" />
      <circle cx="132" cy="36" r="10" />
      <circle cx="36" cy="130" r="10" />
      <circle cx="128" cy="126" r="10" />
      <path d="M68 72 36 46M92 72l32-30M70 90l-28 32M90 90l30 30" />
    </svg>
  );
}

function Ramo() {
  return (
    <svg viewBox="0 0 220 260" {...traco}>
      <path d="M20 250C60 180 120 110 200 20" />
      <path d="M62 190c-26-4-40-20-44-44 26 2 42 16 44 44zM100 142c-28-2-44-18-50-42 28 0 44 16 50 42zM140 96c-26 0-44-14-52-38 28-2 46 12 52 38zM82 168c6-26 24-40 50-40-4 26-22 40-50 40zM122 120c6-26 24-40 50-40-4 26-22 40-50 40zM164 72c4-22 18-36 40-40-2 24-16 38-40 40z" />
    </svg>
  );
}

export function Watermarks() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden text-champagne opacity-[0.3]">
      <div className="absolute -left-4 top-[34%] w-24 -rotate-[24deg] md:w-28"><Seringa /></div>
      <div className="absolute left-[9%] top-[66%] w-20 rotate-[14deg]"><Ampola /></div>
      <div className="absolute left-[5%] top-[52%] w-24"><Molecula /></div>
      <div className="absolute right-[26%] top-[30%] hidden w-64 xl:block"><Rosto /></div>
      <div className="absolute -right-10 top-[12%] w-56 rotate-[8deg]"><Ramo /></div>
      <div className="absolute -right-6 bottom-[4%] w-48 -rotate-[150deg]"><Ramo /></div>
      <div className="absolute bottom-[6%] left-[38%] w-24"><Molecula /></div>
    </div>
  );
}
