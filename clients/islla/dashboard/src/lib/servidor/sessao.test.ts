import { describe, expect, it } from "vitest";
import { criarSessao, lerSessao, limparFalhasDeLogin, loginBloqueado, papelDaSenha, registrarFalhaDeLogin, senhasDoAmbiente } from "./sessao";

const S = { admin: "senha-da-dra", equipe: "senha-da-madu", segredo: "segredo-do-servidor" };

describe("senhas", () => {
  it("exige as duas, diferentes e com pelo menos 12 caracteres", () => {
    expect(senhasDoAmbiente({})).toBeNull();
    expect(senhasDoAmbiente({ DASH_SENHA_ADMIN: "senha-da-dra-1" })).toBeNull();
    expect(senhasDoAmbiente({ DASH_SENHA_ADMIN: "senha-da-dra-1", DASH_SENHA_EQUIPE: "senha-da-dra-1" })).toBeNull();
    expect(senhasDoAmbiente({ DASH_SENHA_ADMIN: "senha-da-dra-1", DASH_SENHA_EQUIPE: "curta" })).toBeNull();
    expect(senhasDoAmbiente({ DASH_SENHA_ADMIN: " senha-da-dra-1 ", DASH_SENHA_EQUIPE: "senha-da-madu-1" })).toEqual({ admin: "senha-da-dra-1", equipe: "senha-da-madu-1", segredo: "" });
  });
  it("o segredo da assinatura vem de DASH_SEGREDO_SESSAO ou, na falta, da chave do SalesWork", () => {
    const base = { DASH_SENHA_ADMIN: "senha-da-dra-1", DASH_SENHA_EQUIPE: "senha-da-madu-1" };
    expect(senhasDoAmbiente({ ...base, SALESWORK_CHAVE: "swk_x" })?.segredo).toBe("swk_x");
    expect(senhasDoAmbiente({ ...base, SALESWORK_CHAVE: "swk_x", DASH_SEGREDO_SESSAO: "proprio" })?.segredo).toBe("proprio");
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
    expect(lerSessao(sessao, { ...S, segredo: "outro" }, agora)).toBeNull();
    expect(lerSessao(undefined, S, agora)).toBeNull();
    expect(lerSessao("admin.9999999999.", S, agora)).toBeNull();
  });
});

describe("limite de tentativas de login", () => {
  it("bloqueia depois de 5 falhas e libera quando a janela de 15 minutos passa", () => {
    const t = Date.parse("2026-12-10T12:00:00Z");
    for (let i = 0; i < 4; i++) registrarFalhaDeLogin("1.2.3.4", t);
    expect(loginBloqueado("1.2.3.4", t)).toBe(false);
    registrarFalhaDeLogin("1.2.3.4", t);
    expect(loginBloqueado("1.2.3.4", t + 60_000)).toBe(true);
    expect(loginBloqueado("5.6.7.8", t)).toBe(false);
    expect(loginBloqueado("1.2.3.4", t + 15 * 60_000)).toBe(false);
  });
  it("login certo zera a contagem", () => {
    for (let i = 0; i < 5; i++) registrarFalhaDeLogin("9.9.9.9");
    limparFalhasDeLogin("9.9.9.9");
    expect(loginBloqueado("9.9.9.9")).toBe(false);
  });
});
