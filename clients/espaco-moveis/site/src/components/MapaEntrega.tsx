const CIDADES = ["Fortaleza", "Caucaia", "Maracanaú", "Eusébio", "Aquiraz", "Pacatuba", "Maranguape", "Horizonte", "Itaitinga"];

export default function MapaEntrega() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-cinza-claro bg-creme">
      <iframe
        title="Mapa da Região Metropolitana de Fortaleza, área de entrega da Espaço Móveis"
        src="https://www.google.com/maps?q=Regi%C3%A3o+Metropolitana+de+Fortaleza,+CE&z=10&hl=pt-BR&output=embed"
        className="h-[26rem] w-full sm:h-[30rem]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-2xl bg-preto/90 p-4 text-white backdrop-blur sm:inset-x-auto sm:left-4 sm:bottom-4 sm:max-w-sm">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-laranja">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></svg>
          Entregamos em toda esta região
        </p>
        <p className="mt-1.5 text-sm font-extrabold">Fortaleza e Região Metropolitana</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {CIDADES.map((c) => (
            <li key={c} className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">{c}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
