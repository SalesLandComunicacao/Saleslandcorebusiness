import type { Papel } from "./types";

export type Recurso = "receita" | "pipeline" | "roas" | "cplq" | "campanhas" | "abaFinanceiro";

/**
 * Visibilidade por perfil. Hoje todo recurso listado é exclusivo do admin.
 * ATENÇÃO: isto só esconde elementos na tela. No Saleswork a API não pode enviar
 * estes campos ao perfil Atendimento: o filtro tem de ser feito no servidor.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function podeVer(papel: Papel, _recurso: Recurso): boolean {
  return papel === "admin";
}
