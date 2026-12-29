import bruto from "@/data/products.json";
import { parcela, type Dims, type Product } from "@/lib/products";

type Bruto = { slug: string; cat: string; name: string; variants: string[]; images: string[]; avista: number; total: number; n: number; dims: Dims; info: string[] };

/** "Os mais pedidos" da página inicial na carga (escolha da Sales Land em 12/10/2026; a loja muda pelo painel). */
const DESTAQUES = new Set([
  "guarda-roupas-roupeiro-maya-3-portas-105",
  "cama-box-casal-cama-box-casal-elegant-superpocket-19",
  "cozinhas-armario-petra-1",
  "sofas-conjunto-plutao-2-e-3-lugares-4",
  "racks-homes-e-paineis-home-nobre-2-2-1",
  "penteadeiras-penteadeira-camarim-glitter-3",
  "home-office-escrivaninha-jb-6055-1",
  "mesa-de-jantar-mesa-fortaleza-c-6-cadeiras-8",
]);

/** Data da extração do catálogo dos PDFs. */
const EXTRAIDO_EM = "2026-10-12T12:00:00.000Z";

/** Os 538 produtos extraídos dos catálogos em PDF. Alimenta o store de memória e a carga inicial do banco. */
export function produtosIniciais(): Product[] {
  return (bruto as Bruto[]).map((b, i) => ({
    id: b.slug,
    slug: b.slug,
    cat: b.cat,
    name: b.name,
    variants: [...b.variants],
    images: b.images.map((f) => `/produtos/${f}`),
    avista: b.avista,
    total: b.total,
    n: b.n,
    parcel: parcela(b.total, b.n),
    dims: { ...b.dims },
    info: [...b.info],
    ativo: true,
    destaque: DESTAQUES.has(b.slug),
    ordem: i + 1,
    atualizadoEm: EXTRAIDO_EM,
  }));
}
