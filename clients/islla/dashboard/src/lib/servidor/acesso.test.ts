import { describe, expect, it } from "vitest";
import { acessoAberto } from "./acesso";

describe("acessoAberto", () => {
  it("só liga com o valor exato \"sim\"", () => {
    expect(acessoAberto({})).toBe(false);
    expect(acessoAberto({ DASH_ACESSO_ABERTO: "" })).toBe(false);
    expect(acessoAberto({ DASH_ACESSO_ABERTO: "1" })).toBe(false);
    expect(acessoAberto({ DASH_ACESSO_ABERTO: "nao" })).toBe(false);
    expect(acessoAberto({ DASH_ACESSO_ABERTO: " Sim " })).toBe(true);
  });
});
