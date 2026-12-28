import { listarProdutos } from '@/lib/dados';
import { llmsTxt } from '@/lib/seo/llms';

export const revalidate = 3600;

export async function GET() {
  return new Response(llmsTxt(await listarProdutos()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
