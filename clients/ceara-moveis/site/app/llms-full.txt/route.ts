import { listarProdutos } from '@/lib/dados';
import { llmsFullTxt } from '@/lib/seo/llms';

export const revalidate = 3600;

export async function GET() {
  return new Response(llmsFullTxt(await listarProdutos()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
