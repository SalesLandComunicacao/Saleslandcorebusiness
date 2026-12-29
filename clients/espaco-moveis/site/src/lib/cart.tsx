"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { preco, type ProdutoResumo, SITE_URL_HUMANO } from "./products";
import { MAX_CONFERIR } from "./cart-limites";

/** O item guarda nome, preço e foto do momento em que entrou no pedido; a loja confirma os valores no atendimento. */
export type CartItem = { slug: string; qty: number; variante?: string; name: string; avista: number; n: number; parcel: number; image: string };

const texto = (v: unknown): v is string => typeof v === "string";
const numero = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** O localStorage é do visitante: só entra o que tem o formato esperado. */
export function itensValidos(bruto: unknown): CartItem[] {
  if (!Array.isArray(bruto)) return [];
  return bruto.filter((i): i is CartItem => {
    if (!i || typeof i !== "object") return false;
    const x = i as Record<string, unknown>;
    return texto(x.slug) && texto(x.name) && texto(x.image) && numero(x.avista) && numero(x.parcel) && numero(x.n) && numero(x.qty) && x.qty > 0 && (x.variante === undefined || texto(x.variante));
  });
}

type CartCtx = {
  items: CartItem[];
  aberto: boolean;
  abrir: () => void;
  fechar: () => void;
  adicionar: (p: ProdutoResumo, variante?: string) => void;
  remover: (slug: string, variante?: string) => void;
  alterar: (slug: string, variante: string | undefined, qty: number) => void;
  limpar: () => void;
  total: number;
  quantidade: number;
  mensagem: string;
};

/** Atualiza os itens conferidos com o catálogo atual e remove os que não estão mais no site. */
export function conferir(itens: CartItem[], conferidos: string[], atuais: ProdutoResumo[]): CartItem[] {
  const mapa = new Map(atuais.map((p) => [p.slug, p]));
  return itens.flatMap((i) => {
    if (!conferidos.includes(i.slug)) return [i];
    const p = mapa.get(i.slug);
    return p ? [{ ...i, name: p.name, avista: p.avista, n: p.n, parcel: p.parcel, image: p.image }] : [];
  });
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = "espaco-moveis-pedido-v2";

function chave(i: Pick<CartItem, "slug" | "variante">) {
  return `${i.slug}|${i.variante ?? ""}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [aberto, setAberto] = useState(false);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // Lido depois da hidratação: o servidor não conhece o pedido guardado no aparelho.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setItems(itensValidos(JSON.parse(raw)));
    } catch {}
    setCarregado(true);
  }, []);

  const itensRef = useRef(items);
  useEffect(() => {
    itensRef.current = items;
  }, [items]);

  // Ao abrir o pedido, confere com o catálogo de agora: sai o que a loja tirou do site e entram preço e foto atuais.
  useEffect(() => {
    if (!aberto) return;
    let vivo = true;
    const slugs = [...new Set(itensRef.current.map((i) => i.slug))].slice(0, MAX_CONFERIR);
    if (slugs.length) {
      fetch(`/api/pedido?slugs=${slugs.join(",")}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j: { produtos: ProdutoResumo[] }) => {
          if (vivo) setItems((agora) => conferir(agora, slugs, j.produtos));
        })
        .catch(() => {}); // sem rede: o pedido segue como está
    }
    return () => {
      vivo = false;
    };
  }, [aberto]);

  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, carregado]);

  const adicionar = useCallback((p: ProdutoResumo, variante?: string) => {
    setItems((prev) => {
      const novo = { slug: p.slug, variante, name: p.name, avista: p.avista, n: p.n, parcel: p.parcel, image: p.image };
      const k = chave(novo);
      const found = prev.find((i) => chave(i) === k);
      // Quem já estava no pedido fica com o preço e a foto de agora.
      if (found) return prev.map((i) => (chave(i) === k ? { ...novo, qty: i.qty + 1 } : i));
      return [...prev, { ...novo, qty: 1 }];
    });
    setAberto(true);
  }, []);

  const remover = useCallback((slug: string, variante?: string) => {
    const k = chave({ slug, variante });
    setItems((prev) => prev.filter((i) => chave(i) !== k));
  }, []);

  const alterar = useCallback((slug: string, variante: string | undefined, qty: number) => {
    const k = chave({ slug, variante });
    setItems((prev) =>
      qty <= 0 ? prev.filter((i) => chave(i) !== k) : prev.map((i) => (chave(i) === k ? { ...i, qty } : i)),
    );
  }, []);

  const limpar = useCallback(() => setItems([]), []);

  const total = items.reduce((s, i) => s + i.avista * i.qty, 0);
  const quantidade = items.reduce((s, i) => s + i.qty, 0);

  const mensagem = useMemo(() => {
    if (!items.length) return "";
    const linhas = items.map((i) => {
      const v = i.variante ? ` (${i.variante})` : "";
      return `• ${i.qty}x ${i.name}${v}\n  ${preco(i.avista)} à vista ou ${i.n}x de ${preco(i.parcel)}\n  ${SITE_URL_HUMANO}/produtos/${i.slug}`;
    });
    return (
      `Olá, Espaço Móveis! Montei meu pedido pelo site:\n\n` +
      linhas.join("\n\n") +
      `\n\nTotal à vista: ${preco(total)}\n\nQuero combinar a entrega e o pagamento. Pode me atender?`
    );
  }, [items, total]);

  const value: CartCtx = {
    items,
    aberto,
    abrir: () => setAberto(true),
    fechar: () => setAberto(false),
    adicionar,
    remover,
    alterar,
    limpar,
    total,
    quantidade,
    mensagem,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart fora do CartProvider");
  return c;
}
