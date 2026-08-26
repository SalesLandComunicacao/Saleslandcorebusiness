import { INSTAGRAM, LEGAL } from "@/lib/campanha";

export default function Footer() {
  return (
    <footer className="bg-azul-escuro">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex flex-col items-center gap-8 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
          <div>
            <p className="display-sm text-2xl text-white">
              Antônio Henrique{" "}
              <span className="text-amarelo">{LEGAL.numero}</span>
            </p>
            <p className="ui-cond mt-2 text-[11px] tracking-[0.14em] text-white/50">
              {LEGAL.cargo} · {LEGAL.partido}
            </p>
          </div>

          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-cond text-xs text-white/70 transition-colors hover:text-amarelo"
          >
            @antoniohenrique.oficial
          </a>
        </div>

        {/* Identificação legal da propaganda eleitoral. É também o dado que o
            Meta cruza para aprovar a isenção de responsabilidade da conta. */}
        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="ui-cond text-center text-[11px] leading-relaxed tracking-[0.12em] text-white/65">
            Propaganda eleitoral · {LEGAL.entidade} · CNPJ {LEGAL.cnpj} ·{" "}
            {LEGAL.partido}
          </p>
        </div>
      </div>
    </footer>
  );
}
