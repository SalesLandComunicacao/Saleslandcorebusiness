import Link from "next/link";
import { exigirSessao } from "@/lib/auth/guard";
import { FormProduto } from "@/components/painel/FormProduto";

export default async function Novo() {
  await exigirSessao();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/painel" className="text-sm font-semibold text-cinza hover:text-preto">← Voltar para a lista</Link>
      <h1 className="mb-1 mt-3 text-2xl font-extrabold">Novo móvel</h1>
      <p className="mb-6 text-sm text-cinza">Depois de criar, você adiciona as fotos.</p>
      <FormProduto />
    </div>
  );
}
