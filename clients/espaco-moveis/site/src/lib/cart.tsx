"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCTS, preco, type Product, SITE_URL_HUMANO } from "./products";

export type CartItem = { slug: string; qty: number; variante?: string };

type CartCtx = {
  items: CartItem[];
  aberto: boolean;
  abrir: () => void;
  fechar: () => void;
  adicionar: (slug: string, variante?: string) => void;
  remover: (slug: string, variante?: string) => void;
  alterar: (slug: string, variante: string | undefined, qty: number) => void;
  limpar: () => void;
  total: number;
  quantidade: number;
  mensagem: string;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "espaco-moveis-pedido-v1";

function chave(i: CartItem) {
  return `${i.slug}|${i.variante ?? ""}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [aberto, setAberto] = useState(false);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, carregado]);

  const adicionar = useCallback((slug: string, variante?: string) => {
    setItems((prev) => {
      const k = chave({ slug, qty: 1, variante });
      const found = prev.find((i) => chave(i) === k);
      if (found) return prev.map((i) => (chave(i) === k ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { slug, qty: 1, variante }];
    });
    setAberto(true);
  }, []);

  const remover = useCallback((slug: string, variante?: string) => {
    const k = chave({ slug, qty: 1, variante });
    setItems((prev) => prev.filter((i) => chave(i) !== k));
  }, []);

  const alterar = useCallback((slug: string, variante: string | undefined, qty: number) => {
    const k = chave({ slug, qty: 1, variante });
    setItems((prev) =>
      qty <= 0 ? prev.filter((i) => chave(i) !== k) : prev.map((i) => (chave(i) === k ? { ...i, qty } : i)),
    );
  }, []);

  const limpar = useCallback(() => setItems([]), []);

  const resolvidos = useMemo(
    () =>
      items
        .map((i) => ({ ...i, p: PRODUCTS.find((p) => p.slug === i.slug) as Product | undefined }))
        .filter((i): i is CartItem & { p: Product } => Boolean(i.p)),
    [items],
  );

  const total = resolvidos.reduce((s, i) => s + i.p.avista * i.qty, 0);
  const quantidade = resolvidos.reduce((s, i) => s + i.qty, 0);

  const mensagem = useMemo(() => {
    if (!resolvidos.length) return "";
    const linhas = resolvidos.map((i) => {
      const v = i.variante ? ` (${i.variante})` : "";
      return `• ${i.qty}x ${i.p.name}${v}\n  ${preco(i.p.avista)} à vista ou ${i.p.n}x de ${preco(i.p.parcel)}\n  ${SITE_URL_HUMANO}/produtos/${i.p.slug}`;
    });
    return (
      `Olá, Espaço Móveis! Montei meu pedido pelo site:\n\n` +
      linhas.join("\n\n") +
      `\n\nTotal à vista: ${preco(total)}\n\nQuero combinar a entrega e o pagamento. Pode me atender?`
    );
  }, [resolvidos, total]);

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
