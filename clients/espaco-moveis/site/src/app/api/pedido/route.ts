import { getStore } from "@/lib/store";
import { resumo } from "@/lib/products";
import { MAX_CONFERIR } from "@/lib/cart-limites";

const SLUG = /^[a-z0-9-]{1,160}$/;

/** Situação atual dos móveis de um pedido guardado no navegador: só os que continuam no site. */
export async function GET(req: Request) {
  const slugs = [...new Set((new URL(req.url).searchParams.get("slugs") ?? "").split(","))].filter((s) => SLUG.test(s)).slice(0, MAX_CONFERIR);
  const produtos = slugs.length ? await getStore().porSlugs(slugs) : [];
  return Response.json({ produtos: produtos.map(resumo) }, { headers: { "Cache-Control": "no-store" } });
}
