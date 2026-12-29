"use client";

import { useActionState } from "react";
import { CATEGORIAS, MAX_DESTAQUES, type Product } from "@/lib/products";
import { LIMITES, MEDIDAS } from "@/lib/produto-form";
import { salvarProduto, type EstadoProduto } from "@/app/painel/actions";

function Campo({ erro, rotulo, ajuda, children }: { erro?: string; rotulo: string; ajuda?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold">
      {rotulo}
      {children}
      {ajuda && !erro && <span className="mt-1 block text-xs font-normal text-cinza">{ajuda}</span>}
      {erro && <span role="alert" className="mt-1 block text-xs font-semibold text-red-700">{erro}</span>}
    </label>
  );
}

const num = (v: number | undefined) => (v == null ? "" : String(v).replace(".", ","));
const ROTULO_MEDIDA: Record<(typeof MEDIDAS)[number], string> = { largura: "Largura", altura: "Altura", profundidade: "Profundidade", comprimento: "Comprimento" };

export function FormProduto({ produto }: { produto?: Product }) {
  const [estado, acao, enviando] = useActionState<EstadoProduto, FormData>(salvarProduto.bind(null, produto?.id ?? null), {});
  const e = estado.erros ?? {};
  // Depois de um envio o React limpa os campos. Com erro, voltam com o que foi digitado; salvo, com o que ficou gravado.
  const d = estado.valores;
  const marcado = (campo: "ativo" | "destaque", padrao: boolean) => (d ? d[campo] === "on" : (produto?.[campo] ?? padrao));
  const inv = (nome: string) => (e[nome] ? { "aria-invalid": true as const } : {});

  return (
    <form key={estado.n ?? 0} action={acao} className="space-y-5 rounded-2xl border border-cinza-claro bg-white p-5 sm:p-6">
      <Campo erro={e.name} rotulo="Nome do móvel">
        <input name="name" defaultValue={d?.name ?? produto?.name ?? ""} maxLength={LIMITES.name} required className="painel-campo mt-1" {...inv("name")} />
      </Campo>
      <Campo erro={e.cat} rotulo="Categoria">
        <select name="cat" defaultValue={d?.cat ?? produto?.cat ?? ""} required className="painel-campo mt-1" {...inv("cat")}>
          <option value="" disabled>Escolha</option>
          {CATEGORIAS.map((c) => (<option key={c} value={c}>{c}</option>))}
        </select>
      </Campo>

      <div className="grid gap-4 sm:grid-cols-3">
        <Campo erro={e.avista} rotulo="Preço à vista (R$)" ajuda="Dinheiro, débito ou Pix.">
          <input name="avista" inputMode="decimal" defaultValue={d?.avista ?? num(produto?.avista)} required placeholder="1.599,00" className="painel-campo mt-1" {...inv("avista")} />
        </Campo>
        <Campo erro={e.total} rotulo="Total no cartão (R$)" ajuda="Vazio: igual ao preço à vista.">
          <input name="total" inputMode="decimal" defaultValue={d?.total ?? num(produto?.total)} className="painel-campo mt-1" {...inv("total")} />
        </Campo>
        <Campo erro={e.n} rotulo="Parcelas" ajuda="O site mostra total ÷ parcelas.">
          <input name="n" inputMode="numeric" defaultValue={d?.n ?? String(produto?.n ?? 12)} className="painel-campo mt-1" {...inv("n")} />
        </Campo>
      </div>

      <Campo erro={e.variants} rotulo="Cores e opções" ajuda="Uma por linha. Ex.: OFF WHITE / PÉ DOURADO">
        <textarea name="variants" defaultValue={d?.variants ?? produto?.variants.join("\n") ?? ""} rows={3} className="painel-campo mt-1" {...inv("variants")} />
      </Campo>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {MEDIDAS.map((m) => (
          <Campo key={m} erro={e[m]} rotulo={ROTULO_MEDIDA[m]}>
            <input name={m} defaultValue={d?.[m] ?? produto?.dims[m] ?? ""} maxLength={LIMITES.medida} placeholder="90 cm" className="painel-campo mt-1" {...inv(m)} />
          </Campo>
        ))}
      </div>

      <Campo erro={e.info} rotulo="Informações" ajuda="Uma por linha: material, portas, gavetas, o que acompanha.">
        <textarea name="info" defaultValue={d?.info ?? produto?.info.join("\n") ?? ""} rows={5} className="painel-campo mt-1" {...inv("info")} />
      </Campo>

      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="ativo" defaultChecked={marcado("ativo", false)} className="h-5 w-5 accent-[#e67a00]" /> Aparece no site</label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="destaque" defaultChecked={marcado("destaque", false)} className="h-5 w-5 accent-[#e67a00]" /> Mais pedidos (página inicial)</label>
      </div>

      {!produto && <p className="text-xs text-cinza">O móvel novo fica fora do site até você marcar &quot;Aparece no site&quot;. Crie, adicione as fotos e depois marque.</p>}
      <p className="text-xs text-cinza">A página inicial mostra os {MAX_DESTAQUES} &quot;mais pedidos&quot; marcados ou editados por último.</p>

      <div className="flex flex-wrap items-center gap-4 border-t border-cinza-claro pt-5">
        <button type="submit" disabled={enviando} className="painel-btn disabled:opacity-60">{enviando ? "Salvando…" : produto ? "Salvar alterações" : "Criar móvel"}</button>
        {estado.ok && !enviando && <p role="status" className="text-sm font-semibold text-verde-escuro">Salvo. O site já foi atualizado.</p>}
        {estado.erros && <p role="alert" className="text-sm font-semibold text-red-700">{e.geral ?? "Confira os campos marcados."}</p>}
      </div>
    </form>
  );
}
