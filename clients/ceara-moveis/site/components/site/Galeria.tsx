'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { Foto } from '@/lib/types';

export function Galeria({ fotos, nome }: { fotos: Foto[]; nome: string }) {
  const [i, setI] = useState(0);
  if (!fotos.length) return <div className="grid aspect-square place-items-center rounded-2xl bg-sand text-muted">Sem foto</div>;
  const atual = fotos[Math.min(i, fotos.length - 1)];
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-white">
        <Image src={atual.url} alt={atual.alt || nome} fill sizes="(max-width: 1024px) 100vw, 560px" className="object-contain" priority unoptimized />
      </div>
      {fotos.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {fotos.map((f, n) => (
            <li key={`${f.url}-${n}`}>
              <button type="button" onClick={() => setI(n)} aria-label={`Ver foto ${n + 1} de ${fotos.length}`} aria-pressed={n === i} className={`relative block aspect-square w-full overflow-hidden rounded-lg border-2 bg-white ${n === i ? 'border-brand' : 'border-line hover:border-ink'}`}>
                <Image src={f.url} alt="" fill sizes="96px" className="object-cover" loading="lazy" unoptimized />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
