import type { Store } from "./types";
import { createMemoryStore } from "./memory";
import { createPostgresStore } from "./postgres";
import { devLiberado } from "@/lib/ambiente";

const g = globalThis as unknown as { __emStore?: Store };

/** Banco Neon quando DATABASE_URL existe; memória só em desenvolvimento e testes (ver lib/ambiente). */
export function getStore(): Store {
  if (g.__emStore) return g.__emStore;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    g.__emStore = createPostgresStore(url);
  } else if (!devLiberado()) {
    throw new Error("Banco não configurado: defina DATABASE_URL (Neon). Para rodar um build local com o catálogo em memória, use CATALOGO_LOCAL=1.");
  } else {
    g.__emStore = createMemoryStore();
  }
  return g.__emStore;
}
