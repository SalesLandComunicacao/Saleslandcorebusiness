import { Breadcrumbs } from './Blocos';
import { JsonLd } from './JsonLd';
import { breadcrumbLd } from '@/lib/seo/jsonld';

type Trilha = { nome: string; path: string }[];

/** Cabeçalho padrão das páginas internas: trilha, H1 e resumo que responde direto. */
export function Cabecalho({ trilha, titulo, resumo, eyebrow }: { trilha: Trilha; titulo: string; resumo?: string; eyebrow?: string }) {
  const completa = [{ nome: 'Início', path: '/' }, ...trilha];
  return (
    <div className="border-b border-line bg-sand">
      <div className="container-x py-8 sm:py-10">
        <Breadcrumbs trilha={completa} />
        {eyebrow && <p className="eyebrow mt-5">{eyebrow}</p>}
        <h1 className={`${eyebrow ? 'mt-2' : 'mt-5'} max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl`}>{titulo}</h1>
        {resumo && <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-[#3d2f2a]">{resumo}</p>}
      </div>
      <JsonLd data={breadcrumbLd(completa)} />
    </div>
  );
}
