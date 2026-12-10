import { describe, expect, it } from "vitest";
import { criarSessao, lerSessao, papelDaSenha, senhasDoAmbiente } from "./sessao";

const S = { admin: "senha-da-dra", equipe: "senha-da-madu" };

describe("senhas", () => {
  it("exige as duas, e diferentes", () => {
    expect(senhasDoAmbiente({})).toBeNull();
    expect(senhasDoAmbiente({ DASH_SENHA_ADMIN: "a" })).toBeNull();
    expect(senhasDoAmbiente({ DASH_SENHA_ADMIN: "a", DASH_SENHA_EQUIPE: "a" })).toBeNull();
    expect(senhasDoAmbiente({ DASH_SENHA_ADMIN: " a ", DASH_SENHA_EQUIPE: "b" })).toEqual({ admin: "a", equipe: "b" });
  });
  it("cada senha abre um perfil", () => {
    expect(papelDaSenha("senha-da-dra", S)).toBe("admin");
    expect(papelDaSenha("senha-da-madu", S)).toBe("atendimento");
    expect(papelDaSenha("outra", S)).toBeNull();
  });
});

describe("sessão", () => {
  const agora = Date.parse("2026-12-10T12:00:00Z");
  it("volta o perfil enquanto vale", () => {
    expect(lerSessao(criarSessao("atendimento", S, agora), S, agora + 1000)).toBe("atendimento");
  });
  it("recusa sessão vencida, adulterada ou assinada com outras senhas", () => {
    const sessao = criarSessao("atendimento", S, agora);
    expect(lerSessao(sessao, S, agora + 8 * 24 * 3600 * 1000)).toBeNull();
    expect(lerSessao(sessao.replace("atendimento", "admin"), S, agora)).toBeNull();
    expect(lerSessao(sessao, { ...S, admin: "trocada" }, agora)).toBeNull();
    expect(lerSessao(undefined, S, agora)).toBeNull();
    expect(lerSessao("admin.9999999999.", S, agora)).toBeNull();
  });
});
