'use client';

import { useRef, useState } from 'react';
import { salvarFotos } from '@/app/painel/actions';
import { MAX_ALT, MAX_FOTOS } from '@/lib/fotos';
import type { Foto } from '@/lib/types';

const LADO_MAX = 1600;

/** Reduz e converte para WebP no navegador, para a foto do celular não pesar no site. */
async function preparar(arquivo: File): Promise<Blob> {
  const bitmap = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  const escala = Math.min(1, LADO_MAX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/webp', 0.84));
  // Safari antigo não gera WebP e devolve PNG: nesse caso manda JPEG.
  if (blob && blob.type === 'image/webp') return blob;
  return (await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.86))) ?? arquivo;
}

export function FotosEditor({ id, iniciais, nome }: { id: string; iniciais: Foto[]; nome: string }) {
  const [fotos, setFotos] = useState<Foto[]>(iniciais);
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
        corpo.append('arquivo', await preparar(arquivo), 'foto');
        const r = await fetch('/api/upload', { method: 'POST', body: corpo });
        const j = (await r.json().catch(() => ({}))) as { url?: string; erro?: string };
        if (!r.ok || !j.url) throw new Error(j.erro || (r.status === 413 ? 'A foto é grande demais.' : 'O envio falhou. Tente de novo.'));
        novas.push({ url: j.url, alt: nome });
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
    const r = await salvarFotos(id, fotos);
    setOcupado(false);
    if (r.ok) { setAlterado(false); setMsg({ tipo: 'ok', texto: 'Fotos salvas. O site já foi atualizado.' }); }
    else setMsg({ tipo: 'erro', texto: r.erro || 'Não foi possível salvar.' });
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">Fotos</h2>
          <p className="text-xs text-muted">A primeira é a capa. Até {MAX_FOTOS} fotos.</p>
        </div>
        <label className={`btn btn-ghost cursor-pointer ${ocupado ? 'pointer-events-none opacity-60' : ''}`}>
          + Adicionar fotos
          <input ref={entrada} type="file" accept="image/*" multiple className="sr-only" disabled={ocupado} onChange={(e) => enviar(e.target.files)} />
        </label>
      </div>

      {fotos.length === 0 && <p className="mt-5 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">Este móvel ainda não tem foto.</p>}
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {fotos.map((f, i) => (
          <li key={f.url} className="flex gap-3 rounded-xl border border-line p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.url} alt="" className="h-24 w-24 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-muted">{i === 0 ? 'Capa' : `Foto ${i + 1}`}</p>
              <input
                value={f.alt ?? ''}
                maxLength={MAX_ALT}
                onChange={(e) => mudar(fotos.map((x, n) => (n === i ? { ...x, alt: e.target.value } : x)))}
                placeholder="Descrição da foto"
                aria-label={`Descrição da foto ${i + 1}`}
                className="campo mt-1 !min-h-9 !py-1 !text-sm"
              />
              <div className="mt-2 flex gap-2 text-xs font-semibold">
                <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Mover foto ${i + 1} para antes`} className="rounded-md border border-line px-2 py-1 disabled:opacity-40">↑</button>
                <button type="button" onClick={() => mover(i, 1)} disabled={i === fotos.length - 1} aria-label={`Mover foto ${i + 1} para depois`} className="rounded-md border border-line px-2 py-1 disabled:opacity-40">↓</button>
                <button type="button" onClick={() => mudar(fotos.filter((_, n) => n !== i))} className="rounded-md border border-line px-2 py-1 text-brand-dark">Remover</button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-line pt-5">
        <button type="button" onClick={salvar} disabled={ocupado || !alterado} className="btn btn-brand disabled:opacity-50">{ocupado ? 'Aguarde…' : 'Salvar fotos'}</button>
        {alterado && !msg && <p className="text-sm text-muted">Há alterações não salvas.</p>}
        {msg && <p role={msg.tipo === 'erro' ? 'alert' : 'status'} className={`text-sm font-semibold ${msg.tipo === 'erro' ? 'text-brand-dark' : 'text-zap'}`}>{msg.texto}</p>}
      </div>
    </section>
  );
}
