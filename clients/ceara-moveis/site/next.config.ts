import type { NextConfig } from 'next';
import path from 'node:path';

const root = path.resolve(__dirname);

const nextConfig: NextConfig = {
  turbopack: { root },
  outputFileTracingRoot: root,
  poweredByHeader: false,
  async headers() {
    const longCache = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }];
    const seguranca = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      // Sem script-src: o Next injeta scripts em linha. O mapa da página /loja vem do Google.
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-src https://www.google.com" },
    ];
    return [
      { source: '/:path*', headers: seguranca },
      { source: '/produtos/:path*', headers: longCache },
      { source: '/img/:path*', headers: longCache },
      { source: '/painel/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/links', headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }] },
    ];
  },
};

export default nextConfig;
