import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirSessao } from "@/lib/auth/guard";
import { getStore } from "@/lib/store";
import { FormProduto } from "@/components/painel/FormProduto";
import { FotosEditor } from "@/components/painel/FotosEditor";
import { Excluir } from "@/components/painel/Excluir";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ novo?: string }> };

export default async function Editar({ params, searchParams }: Props) {
  await exigirSessao();
  const p = await getStore().porId(decodeURIComponent((await params).id));
  if (!p) notFound();
  const { novo } = await searchParams;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/painel" className="text-sm font-semibold text-cinza hover:text-preto">← Voltar para a lista</Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold">{p.name}</h1>
          {p.ativo && <a href={`/produtos/${p.slug}`} target="_blank" rel="noopener" className="text-sm font-bold text-laranja-escuro hover:underline">Ver no site</a>}
        </div>
      </div>
      {novo && <p role="status" className="rounded-lg bg-white px-4 py-3 text-sm font-semibold">Móvel criado{p.ativo ? "" : ", ainda fora do site"}. Agora adicione as fotos{p.ativo ? "" : " e depois marque “Aparece no site”"}.</p>}
      <FotosEditor id={p.id} iniciais={p.images} />
      <FormProduto produto={p} />
      <div className="flex justify-end"><Excluir id={p.id} nome={p.name} /></div>
    </div>
  );
}
