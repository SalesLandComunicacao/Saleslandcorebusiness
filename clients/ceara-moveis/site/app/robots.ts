import type { MetadataRoute } from 'next';
import { SITE } from '@/content/site';
import { indexavel } from '@/lib/seo/meta';

const IAS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'bingbot'];
const privado = ['/painel', '/api/'];

export default function robots(): MetadataRoute.Robots {
  if (!indexavel()) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: privado },
      { userAgent: IAS, allow: '/', disallow: privado },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
