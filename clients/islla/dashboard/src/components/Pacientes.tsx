import { dataBR, inteiro, pct, reais } from "@/lib/format";
import { carteiraDeRenovacao, DIAS_CICLO, dividir } from "@/lib/metrics";
import { podeVer } from "@/lib/permissoes";
import type { CicloRenovacao, DadosDashboard, FaixaRenovacao, Papel } from "@/lib/types";
import { LinhaBarra, Painel, Pendente, td, tdNum, th, thNum, tituloAba, Vazio } from "./ui";

const CICLOS = Object.keys(DIAS_CICLO) as CicloRenovacao[];
const FAIXAS: { chave: FaixaRenovacao; rotulo: string }[] = [
  { chave: "vencido", rotulo: "Vencidos" },
  { chave: "30", rotulo: "Até 30 dias" },
  { chave: "60", rotulo: "31 a 60 dias" },
  { chave: "90", rotulo: "61 a 90 dias" },
];

function Numero({ rotulo, valor, nota }: { rotulo: string; valor: string; nota?: string }) {
  return (
    <div className="rounded-xl border border-line bg-white/60 p-4">
      <p className="text-xs text-muted">{rotulo}</p>
      <p className="num mt-1 text-2xl font-bold">{valor}</p>
      {nota && <p className="mt-0.5 text-[11px] text-muted">{nota}</p>}
    </div>
  );
}

const SEM_CAMPOS = "Depende de campos do card no CRM (procedimento, queixa, data do procedimento), que a API do SalesWork ainda não envia.";

/** Esta aba ignora o filtro de canal: tudo aqui é de todos os canais. */
export function Pacientes({ d, papel }: { d: DadosDashboard; papel: Papel }) {
  const verReceita = podeVer(papel, "receita");
  const falta = (b: DadosDashboard["indisponiveis"][number]) => d.indisponiveis.includes(b);
  const { procedimentos: procs, queixas, primeiraVez: primeira, followup: fu, retencao, pacienteModelo: modelo } = d;
  const maxProc = Math.max(...procs.map((p) => p.procurados), 1);
  const receitaTotal = procs.reduce((s, p) => s + p.receita, 0);

  const carteira = carteiraDeRenovacao(d.carteira, d.dataReferencia);
  const conta = (ciclo: CicloRenovacao, faixa: FaixaRenovacao) => carteira.filter((p) => p.ciclo === ciclo && p.faixa === faixa).length;

  return (
    <div className="space-y-4">
      <h2 className={tituloAba}>Pacientes</h2>

      {retencao && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Numero rotulo="Taxa de renovação no prazo" valor={pct(dividir(retencao.renovaram, retencao.ciclosVencidos))} nota={`${retencao.renovaram} de ${retencao.ciclosVencidos} ciclos vencidos em 12 meses, renovados em até 30 dias`} />
        <Numero rotulo="Pacientes com 2+ procedimentos" valor={pct(dividir(retencao.comDoisOuMais, retencao.pacientesAtivos))} nota={`${retencao.comDoisOuMais} de ${retencao.pacientesAtivos} pacientes`} />
        {verReceita && <Numero rotulo="LTV médio por paciente" valor={reais(retencao.ltvMedio)} nota="Soma dos protocolos do mesmo contato" />}
        <Numero rotulo="Renovações nos próximos 30 dias" valor={inteiro(carteira.filter((p) => p.faixa === "30").length)} nota="Carteira abaixo" />
      </div>}

      <Painel titulo="Carteira de renovação" sub={`Ciclos já vencidos e os que vencem nos próximos 90 dias, contados a partir de hoje (${dataBR(d.dataReferencia)}). Independe do período selecionado.`}>
        {falta("carteira") ? <Pendente>{SEM_CAMPOS} Sem a data e o tipo do procedimento não dá para calcular os ciclos de 120 e 180 dias nem a retenção.</Pendente> : <>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className={th}>Ciclo</th>
                {FAIXAS.map((f) => <th scope="col" key={f.chave} className={thNum}>{f.rotulo}</th>)}
              </tr>
            </thead>
            <tbody>
              {CICLOS.map((c) => (
                <tr key={c} className="border-b border-line/60">
                  <td className={td}>{c}</td>
                  {FAIXAS.map((f) => (
                    <td key={f.chave} className={`${tdNum} ${f.chave === "vencido" && conta(c, f.chave) > 0 ? "font-bold text-neg" : ""}`}>{conta(c, f.chave)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h4 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-[0.06em] text-muted">Quem chamar primeiro</h4>
        <ul className="grid gap-2 md:grid-cols-2">
          {carteira.slice(0, 8).map((p) => (
            <li key={`${p.contatoId}-${p.ciclo}`} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white/60 px-3 py-2 text-sm">
              <span>
                <span className="font-semibold">{p.nome}</span>
                <span className="block text-xs text-muted">{p.procedimento} · feito em {dataBR(p.data)}</span>
              </span>
              <span className={`num shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${p.dias < 0 ? "bg-neg/10 text-neg" : "bg-champagne-light/70 text-espresso"}`}>
                {p.dias < 0 ? `venceu há ${-p.dias} d` : p.dias === 0 ? "vence hoje" : `em ${p.dias} d`}
              </span>
            </li>
          ))}
        </ul>
        {d.fonte === "demo" && <p className="mt-2 text-[11px] text-muted">Nomes fictícios.</p>}
        </>}
      </Painel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Painel titulo="Procedimentos" sub="Mais procurados (interesse do lead) × fechados no período.">
          {falta("procedimentos") ? <Pendente>{SEM_CAMPOS}</Pendente> : <ul className="space-y-3">
            {procs.map((p) => (
              <LinhaBarra
                key={p.nome}
                rotulo={p.nome}
                fracao={p.procurados / maxProc}
                tom="champagne"
                valor={
                  <span className="text-muted">
                    {inteiro(p.procurados)} procuraram · <strong className="text-espresso">{inteiro(p.fechados)} fecharam</strong>
                    {verReceita && receitaTotal > 0 && <> · {pct(p.receita / receitaTotal)} da receita</>}
                  </span>
                }
              />
            ))}
          </ul>}
        </Painel>

        <Painel titulo="Conversão por queixa principal" sub="Fechados ÷ leads de cada queixa.">
          {falta("queixas") ? <Pendente>{SEM_CAMPOS}</Pendente> : <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className={th}>Queixa</th>
                <th scope="col" className={thNum}>Leads</th>
                <th scope="col" className={thNum}>Fecharam</th>
                <th scope="col" className={thNum}>Conv.</th>
              </tr>
            </thead>
            <tbody>
              {[
                ...queixas.map((q) => ({ ...q, destaque: false })),
                ...primeira.map((g) => ({ queixa: g.grupo, leads: g.leads, fechados: g.fechados, destaque: true })),
              ].map((q) => (
                <tr key={q.queixa} className={`border-b border-line/60 ${q.destaque ? "bg-champagne-light/30 font-semibold" : ""}`}>
                  <td className={td}>{q.queixa}</td>
                  <td className={tdNum}>{inteiro(q.leads)}</td>
                  <td className={tdNum}>{inteiro(q.fechados)}</td>
                  <td className={tdNum}>{pct(dividir(q.fechados, q.leads))}</td>
                </tr>
              ))}
            </tbody>
          </table>}
        </Painel>

        <Painel titulo="Recuperação pelo follow-up" sub="Leads que responderam em cada etapa e voltaram para o Atendimento.">
          {fu.every((f) => f.voltaram === 0) ? (
            <Vazio>Nenhum lead recuperado no período.</Vazio>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className={th}>Etapa</th>
                  <th scope="col" className={thNum}>Voltaram</th>
                  <th scope="col" className={thNum}>Fecharam</th>
                  {verReceita && <th scope="col" className={thNum}>Receita</th>}
                </tr>
              </thead>
              <tbody>
                {fu.map((f) => (
                  <tr key={f.etapa} className="border-b border-line/60">
                    <td className={td}>{f.etapa}</td>
                    <td className={tdNum}>{inteiro(f.voltaram)}</td>
                    <td className={tdNum}>{inteiro(f.fecharam)}</td>
                    {verReceita && <td className={tdNum}>{reais(f.receita)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Painel>

        <Painel titulo="Paciente modelo" sub="Público do curso mensal: recebe o valor direto e fica fora do ticket médio.">
          {!modelo ? <Pendente>Depende do campo Tipo de contato, que a API do SalesWork ainda não envia.</Pendente> : <div className="grid gap-3 sm:grid-cols-3">
            <Numero rotulo="Contatos no período" valor={inteiro(modelo.contatos)} />
            <Numero rotulo="Agendados" valor={inteiro(modelo.agendados)} />
            <Numero rotulo="Próximo curso" valor={dataBR(modelo.proximoCurso)} />
          </div>}
        </Painel>
      </div>
    </div>
  );
}
