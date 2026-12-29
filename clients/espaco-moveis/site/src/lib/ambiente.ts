/** Com banco configurado, nada de padrão de desenvolvimento: login e segredo têm de vir das variáveis. */
export const temBanco = () => !!(process.env.DATABASE_URL || process.env.POSTGRES_URL);

/** Prévia da Vercel: usa o banco de produção, mas o cache que ela revalida é só o dela. */
export const naPrevia = () => process.env.VERCEL_ENV === 'preview';

/** O painel grava no banco de produção: numa prévia só funciona com liberação explícita (roteiro manual). */
export const painelLiberado = () => !naPrevia() || process.env.PAINEL_NA_PREVIA === '1';

export const naVercel = () => process.env.VERCEL_ENV === 'production' || process.env.VERCEL_ENV === 'preview';

/**
 * Padrões de desenvolvimento (catálogo em memória, login e segredo de teste, cookie sem Secure).
 * Nunca na Vercel. Em um build de produção fora dela (ex.: `next start` em outro servidor),
 * só com CATALOGO_LOCAL=1: sem a flag, a falta de configuração derruba o site em vez de abrir o painel.
 */
export const devLiberado = () => !naVercel() && !temBanco() && (process.env.NODE_ENV !== 'production' || process.env.CATALOGO_LOCAL === '1');
