import { INSTAGRAM, LEGAL, CONTATO } from "@/lib/campanha";

/* Uma única string, e não JSX interpolado: o React emitiria cada trecho como
   nó de texto separado (`CNPJ <!-- -->68.462...`), e um crawler que procure a
   string contígua não acharia o CNPJ. É esse dado que o Meta cruza. */
const IDENTIFICACAO = `Propaganda eleitoral · ${LEGAL.entidade} · CNPJ ${LEGAL.cnpj} · ${LEGAL.partido}`;


export default function Footer() {
  return (
    <footer className="bg-azul-escuro">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-2 sm:gap-8">
          <div>
            <p className="display-sm text-2xl text-white">
              Antônio Henrique{" "}
              <span className="text-amarelo">{LEGAL.numero}</span>
            </p>
            <p className="ui-cond mt-2 text-[11px] tracking-[0.14em] text-white/50">
              {LEGAL.cargo} · {LEGAL.partido}
            </p>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-cond mt-5 inline-block text-xs text-white/70 transition-colors hover:text-amarelo"
            >
              @antoniohenrique.oficial
            </a>
          </div>

          {/* Endereço, telefone e e-mail da entidade — exigidos pelo Meta na
              verificação, além de servirem ao eleitor. */}
          <address className="not-italic sm:text-right">
            <p className="ui-cond text-[11px] tracking-[0.14em] text-amarelo">
              Contato
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              {CONTATO.endereco}
              <br />
              {CONTATO.cidade}
            </p>
            <p className="mt-3 text-sm leading-relaxed">
              <a
                href={`tel:${CONTATO.telefoneLink}`}
                className="text-white/75 transition-colors hover:text-amarelo"
              >
                {CONTATO.telefone}
              </a>
            </p>
            <p className="mt-1 text-sm leading-relaxed">
              <a
                href={`mailto:${CONTATO.email}`}
                className="break-all text-white/75 transition-colors hover:text-amarelo"
              >
                {CONTATO.email}
              </a>
            </p>
          </address>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="ui-cond text-center text-[11px] leading-relaxed tracking-[0.12em] text-white/65">
            {IDENTIFICACAO}
          </p>
        </div>
      </div>
    </footer>
  );
}
