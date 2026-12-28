import Link from 'next/link';
import { exigirSessao } from '@/lib/auth/guard';
import { getStore } from '@/lib/store';
import { ListaProdutos } from '@/components/painel/ListaProdutos';

export default async function Painel({ searchParams }: { searchParams: Promise<{ excluido?: string }> }) {
  await exigirSessao();
  const produtos = await getStore().listar({ incluirInativos: true });
  const { excluido } = await searchParams;
  const ativos = produtos.filter((p) => p.ativo).length;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Móveis do site</h1>
          <p className="mt-1 text-sm text-muted">{produtos.length} cadastrados, {ativos} aparecendo no site.</p>
        </div>
        <Link href="/painel/produtos/novo" className="btn btn-brand">+ Novo móvel</Link>
      </div>
      {excluido && <p role="status" className="mt-4 rounded-lg bg-white px-4 py-3 text-sm font-semibold">Móvel excluído.</p>}
      <ListaProdutos
        produtos={produtos.map((p) => ({ id: p.id, slug: p.slug, nome: p.nome, categoria: p.categoria, preco: p.preco, preco_oferta: p.preco_oferta, ativo: p.ativo, destaque: p.destaque, foto: p.fotos[0]?.url ?? null }))}
      />
    </>
  );
}
