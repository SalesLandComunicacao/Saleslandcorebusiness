import Link from "next/link";
import { exigirSessao } from "@/lib/auth/guard";
import { getStore } from "@/lib/store";
import { ListaProdutos } from "@/components/painel/ListaProdutos";

export default async function Painel({ searchParams }: { searchParams: Promise<{ excluido?: string }> }) {
  await exigirSessao();
  const produtos = await getStore().listar({ incluirInativos: true });
  const { excluido } = await searchParams;
  const ativos = produtos.filter((p) => p.ativo).length;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Móveis do site</h1>
          <p className="mt-1 text-sm text-cinza">{produtos.length} cadastrados, {ativos} aparecendo no site.</p>
        </div>
        <Link href="/painel/produtos/novo" className="painel-btn">+ Novo móvel</Link>
      </div>
      {excluido && <p role="status" className="mt-4 rounded-lg bg-white px-4 py-3 text-sm font-semibold">Móvel excluído.</p>}
      <ListaProdutos
        produtos={produtos.map((p) => ({ id: p.id, name: p.name, cat: p.cat, avista: p.avista, ativo: p.ativo, destaque: p.destaque, foto: p.images[0] ?? null }))}
      />
    </>
  );
}
