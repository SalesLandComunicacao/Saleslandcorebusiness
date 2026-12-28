import type { Store } from '@/lib/store/types';

export const JANELA_MIN = 15;
export const MAX_FALHAS = 5;

/**
 * Grava a tentativa como falha ANTES de contar e de conferir a senha: em uma rajada paralela,
 * a k-ésima gravação já enxerga k falhas, então no máximo MAX_FALHAS senhas são testadas por janela.
 */
export async function tentarLogin(store: Store, ipHash: string, conferir: () => boolean): Promise<'ok' | 'incorreto' | 'bloqueado'> {
  await store.recordLoginAttempt(ipHash, false);
  if ((await store.countRecentFailures(ipHash, JANELA_MIN)) > MAX_FALHAS) return 'bloqueado';
  if (!conferir()) return 'incorreto';
  // Entrou: as falhas deste IP (inclusive a gravada acima) deixam de contar.
  await store.limparFalhas(ipHash);
  await store.recordLoginAttempt(ipHash, true);
  return 'ok';
}
