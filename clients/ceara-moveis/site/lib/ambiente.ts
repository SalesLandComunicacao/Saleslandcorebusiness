export const naVercel = () => process.env.VERCEL_ENV === 'production' || process.env.VERCEL_ENV === 'preview';

/**
 * Padrões de desenvolvimento (catálogo em memória, login e segredo de teste, cookie sem Secure).
 * Nunca na Vercel. Em um build de produção fora dela (ex.: `next start` em outro servidor),
 * só com CATALOGO_LOCAL=1: sem a flag, a falta de configuração derruba o site em vez de abrir o painel.
 */
export const devLiberado = () => !naVercel() && (process.env.NODE_ENV !== 'production' || process.env.CATALOGO_LOCAL === '1');
