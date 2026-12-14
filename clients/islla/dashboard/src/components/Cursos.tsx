import { inteiro, pct, reais } from "@/lib/format";
import { dividir } from "@/lib/metrics";
import { podeVer } from "@/lib/permissoes";
import type { DadosDashboard, Papel } from "@/lib/types";
import { LinhaBarra, Painel, td, tdNum, th, thNum, tituloAba, Vazio } from "./ui";

export function Cursos({ d, papel }: { d: DadosDashboard; papel: Papel }) {
  const verReceita = podeVer(papel, "receita");
  const { funil, porCurso, origens, cicloMedioDias } = d.cursos;
  const topo = funil[0]?.qtd ?? 0;
  const semDetalhe = d.indisponiveis.includes("cursosPorCurso");
  const maxOrigem = Math.max(...origens.map((o) => o.leads), 1);

  return (
    <div className="space-y-4">
      <h2 className={tituloAba}>Cursos</h2>
      <p className="max-w-3xl text-sm text-muted">Alunas e profissionais entram no pipeline Cursos, separado dos pacientes. O ciclo é mais longo: a decisão costuma levar semanas.</p>

      {topo === 0 ? (
        <Vazio>Nenhum contato de curso no período.</Vazio>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <Painel titulo="Funil do pipeline Cursos" sub="Percentual sobre o total de interessadas.">
            <ul className="space-y-3">
              {funil.map((e) => (
                <LinhaBarra
                  key={e.etapa}
                  rotulo={e.etapa}
                  fracao={e.qtd / topo}
                  valor={<><strong>{inteiro(e.qtd)}</strong> <span className="text-muted">({pct(dividir(e.qtd, topo))})</span></>}
                />
              ))}
            </ul>
          </Painel>

          <Painel titulo="Matrículas por curso">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className={th}>Curso</th>
                  <th scope="col" className={thNum}>Matrículas</th>
                  {verReceita && <th scope="col" className={thNum}>Receita</th>}
                </tr>
              </thead>
              <tbody>
                {porCurso.map((c) => (
                  <tr key={c.curso} className="border-b border-line/60">
                    <th scope="row" className={`${td} text-left font-normal`}>{c.curso}</th>
                    <td className={tdNum}>{inteiro(c.matriculas)}</td>
                    {verReceita && <td className={tdNum}>{reais(c.receita)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-sm">
              Ciclo médio até a matrícula: <strong className="num">{cicloMedioDias === null ? "sem matrícula no período" : `${cicloMedioDias} dias`}</strong>
            </p>
            <p className="mt-1 text-[11px] text-muted">
              {semDetalhe ? "A divisão por curso depende de um campo do card, que a API do SalesWork ainda não envia: por enquanto aparece o total." : "Etapas e valores dos cursos são provisórios, até a clínica confirmar."}
            </p>
          </Painel>

          <Painel titulo="Leads de curso por origem" className="xl:col-span-2">
            <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
              {origens.map((o) => (
                <LinhaBarra key={o.origem} rotulo={o.origem} fracao={o.leads / maxOrigem} tom="champagne" valor={<strong>{inteiro(o.leads)}</strong>} />
              ))}
            </ul>
          </Painel>
        </div>
      )}
    </div>
  );
}
