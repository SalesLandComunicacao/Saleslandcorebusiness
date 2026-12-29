import { listarProdutos } from "@/lib/dados";
import { llmsTxt } from "@/lib/seo/llms";
import { FAQ } from "@/content/faq";

// Gerado junto com o site e regerado quando a loja salva algo no painel.
export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  return new Response(llmsTxt(await listarProdutos(), FAQ), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
