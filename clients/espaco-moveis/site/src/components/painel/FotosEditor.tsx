'use client';

import { useRef, useState } from 'react';
import { salvarFotos } from '@/app/painel/actions';
import { MAX_FOTOS, enquadrar } from '@/lib/fotos';

type Foto = string;

const LADO_MAX = 1600;

/** Reduz e converte para WebP no navegador, para a foto do celular não pesar no site. */
async function preparar(arquivo: File): Promise<Blob> {
  // Navegadores antigos recusam a opção de orientação (que hoje já é o padrão): tenta sem ela.
  const bitmap = await createImageBitmap(arquivo, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(arquivo));
  const escala = Math.min(1, LADO_MAX / Math.max(bitmap.width, bitmap.height));
  const { w, h, quadroW, quadroH } = enquadrar(bitmap.width * escala, bitmap.height * escala);
  const canvas = document.createElement('canvas');
  canvas.width = quadroW;
  canvas.height = quadroH;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, quadroW, quadroH);
  ctx.drawImage(bitmap, Math.round((quadroW - w) / 2), Math.round((quadroH - h) / 2), w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/webp', 0.84));
  // Safari antigo não gera WebP e devolve PNG: nesse caso manda JPEG.
  if (blob && blob.type === 'image/webp') return blob;
  return (await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.86))) ?? arquivo;
}

export function FotosEditor({ id, iniciais }: { id: string; iniciais: Foto[] }) {
  const [fotos, setFotos] = useState<Foto[]>(iniciais);
  // O que está gravado no banco, até onde esta tela sabe.
  const [base, setBase] = useState<Foto[]>(iniciais);
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [alterado, setAlterado] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  const mudar = (nova: Foto[] | ((antes: Foto[]) => Foto[])) => { setFotos(nova); setAlterado(true); setMsg(null); };
  const mover = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= fotos.length) return;
    const n = [...fotos];
    [n[i], n[j]] = [n[j], n[i]];
    mudar(n);
  };

  async function enviar(lista: FileList | null) {
    if (!lista?.length) return;
    const vagas = MAX_FOTOS - fotos.length;
    if (vagas <= 0) return setMsg({ tipo: 'erro', texto: `Cada móvel pode ter até ${MAX_FOTOS} fotos.` });
    setOcupado(true);
    setMsg(null);
    const novas: Foto[] = [];
    let falha = '';
    for (const arquivo of Array.from(lista).slice(0, vagas)) {
      try {
        const corpo = new FormData();
        // Se o navegador não conseguir reduzir a foto, vai o arquivo original (o servidor confere tipo e tamanho).
        corpo.append('arquivo', await preparar(arquivo).catch(() => arquivo), 'foto');
        const r = await fetch('/api/upload', { method: 'POST', body: corpo });
        const j = (await r.json().catch(() => ({}))) as { url?: string; erro?: string };
        if (!r.ok || !j.url) throw new Error(j.erro || (r.status === 413 ? 'A foto é grande demais.' : 'O envio falhou. Tente de novo.'));
        novas.push(j.url);
      } catch (e) {
        // Erros do navegador (formato que ele não abre, como HEIC fora do iPhone) chegam sem texto útil.
        falha = e instanceof Error && !/^(Failed|The source|Unexpected|NetworkError)/.test(e.message) && e.name === 'Error' ? e.message : 'Não foi possível abrir ou enviar este arquivo. Use JPG ou PNG.';
      }
    }
    // Forma funcional: preserva o que foi removido ou reordenado enquanto as fotos subiam.
    if (novas.length) mudar((antes) => [...antes, ...novas].slice(0, MAX_FOTOS));
    if (falha) setMsg({ tipo: 'erro', texto: `Foto não enviada. ${falha}` });
    setOcupado(false);
    if (entrada.current) entrada.current.value = '';
  }

  async function salvar() {
    setOcupado(true);
    try {
      const r = await salvarFotos(id, fotos, base);
      if (r.ok) { setBase(fotos); setAlterado(false); setMsg({ tipo: 'ok', texto: 'Fotos salvas. O site já foi atualizado.' }); }
      else setMsg({ tipo: 'erro', texto: r.erro || 'Não foi possível salvar.' });
    } catch {
      // Queda de rede ou erro do servidor: as fotos continuam na tela para tentar de novo.
      setMsg({ tipo: 'erro', texto: 'Não foi possível salvar agora. Confira a internet e tente de novo.' });
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="rounded-2xl border border-cinza-claro bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold">Fotos</h2>
          <p className="text-xs text-cinza">A primeira é a capa; a ordem das fotos segue a ordem das cores. Até {MAX_FOTOS} fotos.</p>
        </div>
        <label className={`painel-btn-claro cursor-pointer ${ocupado ? 'pointer-events-none opacity-60' : ''}`}>
          + Adicionar fotos
          <input ref={entrada} type="file" accept="image/*" multiple className="sr-only" disabled={ocupado} onChange={(e) => enviar(e.target.files)} />
        </label>
      </div>

      {fotos.length === 0 && <p className="mt-5 rounded-xl border border-dashed border-cinza-claro p-6 text-center text-sm text-cinza">Este móvel ainda não tem foto.</p>}
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {fotos.map((f, i) => (
          <li key={f} className="flex gap-3 rounded-xl border border-cinza-claro p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f} alt="" className="h-24 w-24 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-cinza">{i === 0 ? 'Capa' : `Foto ${i + 1}`}</p>
              <div className="mt-2 flex gap-2 text-xs font-semibold">
                <button type="button" onClick={() => mover(i, -1)} disabled={ocupado || i === 0} aria-label={`Mover foto ${i + 1} para antes`} className="rounded-md border border-cinza-claro px-2 py-1 disabled:opacity-40">↑</button>
                <button type="button" onClick={() => mover(i, 1)} disabled={ocupado || i === fotos.length - 1} aria-label={`Mover foto ${i + 1} para depois`} className="rounded-md border border-cinza-claro px-2 py-1 disabled:opacity-40">↓</button>
                <button type="button" onClick={() => mudar(fotos.filter((_, n) => n !== i))} disabled={ocupado} className="rounded-md border border-cinza-claro px-2 py-1 text-red-700 disabled:opacity-40">Remover</button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-cinza-claro pt-5">
        <button type="button" onClick={salvar} disabled={ocupado || !alterado} className="painel-btn disabled:opacity-50">{ocupado ? 'Aguarde…' : 'Salvar fotos'}</button>
        {alterado && !msg && <p className="text-sm text-cinza">Há alterações não salvas.</p>}
        {msg && <p role={msg.tipo === 'erro' ? 'alert' : 'status'} className={`text-sm font-semibold ${msg.tipo === 'erro' ? 'text-red-700' : 'text-verde-escuro'}`}>{msg.texto}</p>}
      </div>
    </section>
  );
}
