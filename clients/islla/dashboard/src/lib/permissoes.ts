import type { Papel } from "./types";

export type Recurso = "receita" | "pipeline" | "roas" | "cplq" | "campanhas" | "abaFinanceiro";

/**
 * Visibilidade por perfil. Hoje todo recurso listado é exclusivo do admin.
 * Isto decide o que a tela mostra. O corte dos dados em si é feito no servidor, em `recorte.ts`:
 * o perfil Atendimento nem recebe os valores.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function podeVer(papel: Papel, _recurso: Recurso): boolean {
  return papel === "admin";
}
