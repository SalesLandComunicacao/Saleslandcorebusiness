'use client';

import { useActionState } from 'react';
import { CATEGORIAS } from '@/content/categorias';
import { LIMITES } from '@/lib/produto-form';
import { salvarProduto, type EstadoProduto } from '@/app/painel/actions';
import type { Produto } from '@/lib/types';

function Campo({ erro, rotulo, ajuda, children }: { erro?: string; rotulo: string; ajuda?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold">
      {rotulo}
      {children}
      {ajuda && !erro && <span className="mt-1 block text-xs font-normal text-muted">{ajuda}</span>}
      {erro && <span role="alert" className="mt-1 block text-xs font-semibold text-brand-dark">{erro}</span>}
    </label>
  );
}

const num = (v: number | null | undefined) => (v == null ? '' : String(v).replace('.', ','));

export function FormProduto({ produto }: { produto?: Produto }) {
  const [estado, acao, enviando] = useActionState<EstadoProduto, FormData>(salvarProduto.bind(null, produto?.id ?? null), {});
  const e = estado.erros ?? {};
  // Depois de um envio o React limpa os campos. Com erro, voltam com o que foi digitado; salvo, com o que ficou gravado.
  const d = estado.valores;
  const v = (campo: 'nome' | 'categoria' | 'descricao' | 'material' | 'observacao') => d?.[campo] ?? produto?.[campo] ?? '';
  const n = (campo: 'preco' | 'parcela_12x' | 'preco_oferta' | 'altura_cm' | 'largura_cm' | 'profundidade_cm') => d?.[campo] ?? num(produto?.[campo]);
  const marcado = (campo: 'ativo' | 'destaque', padrao: boolean) => (d ? d[campo] === 'on' : (produto?.[campo] ?? padrao));

  const inv = (nome: string) => (e[nome] ? { 'aria-invalid': true as const } : {});

  return (
    <form key={estado.n ?? 0} action={acao} className="space-y-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <Campo erro={e.nome} rotulo="Nome do móvel">
        <input name="nome" defaultValue={v('nome')} maxLength={LIMITES.nome} required className="campo mt-1" {...inv('nome')} />
      </Campo>
      <Campo erro={e.categoria} rotulo="Categoria">
        <select name="categoria" defaultValue={v('categoria')} required className="campo mt-1" {...inv('categoria')}>
          <option value="" disabled>Escolha</option>
          {CATEGORIAS.map((c) => (<option key={c.slug} value={c.slug}>{c.nome}</option>))}
        </select>
      </Campo>

      <div className="grid gap-4 sm:grid-cols-3">
        <Campo erro={e.preco} rotulo="Preço (R$)" ajuda="É o valor parcelado em 12x.">
          <input name="preco" inputMode="decimal" defaultValue={n('preco')} required placeholder="1.599,00" className="campo mt-1" {...inv('preco')} />
        </Campo>
        <Campo erro={e.parcela_12x} rotulo="Parcela em 12x (R$)" ajuda="Vazio: o site calcula preço ÷ 12.">
          <input name="parcela_12x" inputMode="decimal" defaultValue={n('parcela_12x')} className="campo mt-1" {...inv('parcela_12x')} />
        </Campo>
        <Campo erro={e.preco_oferta} rotulo="Preço à vista (R$)" ajuda="Opcional. Menor que o preço normal.">
          <input name="preco_oferta" inputMode="decimal" defaultValue={n('preco_oferta')} className="campo mt-1" {...inv('preco_oferta')} />
        </Campo>
      </div>

      <Campo erro={e.descricao} rotulo="Descrição" ajuda="Conte para que serve, o que cabe, o diferencial.">
        <textarea name="descricao" defaultValue={v('descricao')} rows={5} maxLength={LIMITES.descricao} className="campo mt-1" {...inv('descricao')} />
      </Campo>

      <div className="grid gap-4 sm:grid-cols-3">
        <Campo erro={e.altura_cm} rotulo="Altura (cm)"><input name="altura_cm" inputMode="decimal" defaultValue={n('altura_cm')} className="campo mt-1" {...inv('altura_cm')} /></Campo>
        <Campo erro={e.largura_cm} rotulo="Largura (cm)"><input name="largura_cm" inputMode="decimal" defaultValue={n('largura_cm')} className="campo mt-1" {...inv('largura_cm')} /></Campo>
        <Campo erro={e.profundidade_cm} rotulo="Profundidade (cm)"><input name="profundidade_cm" inputMode="decimal" defaultValue={n('profundidade_cm')} className="campo mt-1" {...inv('profundidade_cm')} /></Campo>
      </div>

      <Campo erro={e.material} rotulo="Material">
        <textarea name="material" defaultValue={v('material')} rows={2} maxLength={LIMITES.material} className="campo mt-1" {...inv('material')} />
      </Campo>
      <Campo erro={e.observacao} rotulo="Observação" ajuda="Ex.: acompanha colchão, cores disponíveis.">
        <input name="observacao" defaultValue={v('observacao')} maxLength={LIMITES.observacao} className="campo mt-1" {...inv('observacao')} />
      </Campo>

      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="ativo" defaultChecked={marcado('ativo', true)} className="h-5 w-5 accent-[#d7141a]" /> Aparece no site</label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="destaque" defaultChecked={marcado('destaque', false)} className="h-5 w-5 accent-[#d7141a]" /> Destaque na página inicial</label>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
        <button type="submit" disabled={enviando} className="btn btn-brand disabled:opacity-60">{enviando ? 'Salvando…' : produto ? 'Salvar alterações' : 'Criar móvel'}</button>
        {estado.ok && !enviando && <p role="status" className="text-sm font-semibold text-zap">Salvo. O site já foi atualizado.</p>}
        {estado.erros && <p role="alert" className="text-sm font-semibold text-brand-dark">Confira os campos marcados.</p>}
      </div>
    </form>
  );
}
