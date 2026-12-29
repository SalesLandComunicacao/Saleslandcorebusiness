import { NextResponse, type NextRequest } from "next/server";
import { ambientePorSlug, catFromSlug, catSlug } from "@/lib/products";

/**
 * Até 28/12/2026 as categorias e os ambientes eram filtros de /produtos (?cat= e ?ambiente=).
 * Agora cada um tem página própria; os endereços antigos redirecionam (308) sem carregar a query.
 */
export function proxy(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const cat = catFromSlug(q.get("cat") ?? "");
  const ambiente = ambientePorSlug(q.get("ambiente") ?? "");
  const destino = cat ? `/moveis/${catSlug(cat)}` : ambiente ? `/ambientes/${ambiente.slug}` : null;
  if (!destino) return NextResponse.next();
  return NextResponse.redirect(new URL(destino, req.nextUrl.origin), 308);
}

export const config = { matcher: "/produtos" };
