import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, verifySession } from './session';
import { painelLiberado } from '@/lib/ambiente';

export async function sessao(): Promise<{ u: string } | null> {
  // Vale para páginas, ações e upload: sessão nenhuma serve numa prévia sem liberação.
  if (!painelLiberado()) return null;
  return verifySession((await cookies()).get(COOKIE)?.value);
}

/** Use no topo de toda página e de toda ação do painel. */
export async function exigirSessao(): Promise<{ u: string }> {
  const s = await sessao();
  if (!s) redirect('/painel/login');
  return s;
}
