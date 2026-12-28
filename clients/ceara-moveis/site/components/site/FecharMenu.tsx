'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** O cabeçalho fica no layout e não remonta entre páginas: fecha o menu do celular ao navegar ou tocar em um link dele. */
export function FecharMenu() {
  const caminho = usePathname();
  useEffect(() => {
    document.querySelectorAll<HTMLDetailsElement>('details[data-menu][open]').forEach((d) => { d.open = false; });
  }, [caminho]);
  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      const menu = (e.target as Element | null)?.closest('a')?.closest<HTMLDetailsElement>('details[data-menu]');
      if (menu) menu.open = false;
    };
    document.addEventListener('click', aoClicar);
    return () => document.removeEventListener('click', aoClicar);
  }, []);
  return null;
}
