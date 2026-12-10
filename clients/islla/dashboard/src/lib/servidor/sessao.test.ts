import { describe, expect, it } from "vitest";
import { criarSessao, lerSessao, loginCerto, papelDaSenha, senhasDoAmbiente, senhasInformadas, tentarLogin } from "./sessao";

const S = { admin: "senha-da-dra", equipe: "senha-da-madu", segredo: "segredo-do-servidor" };

describe("senhas", () => {
  const base = { DASH_SENHA_ADMIN: "senha-da-dra-1", DASH_SENHA_EQUIPE: "senha-da-madu-1" };
  it("exige as duas, diferentes e com pelo menos 12 caracteres", () => {
    const comSegredo = (e: Record<string, string>) => senhasDoAmbiente({ ...e, DASH_SEGREDO_SESSAO: "s" });
    expect(comSegredo({})).toBeNull();
    expect(comSegredo({ DASH_SENHA_ADMIN: "senha-da-dra-1" })).toBeNull();
    expect(comSegredo({ DASH_SENHA_ADMIN: "senha-da-dra-1", DASH_SENHA_EQUIPE: "senha-da-dra-1" })).toBeNull();
    expect(comSegredo({ DASH_SENHA_ADMIN: "senha-da-dra-1", DASH_SENHA_EQUIPE: "curta" })).toBeNull();
    expect(comSegredo({ DASH_SENHA_ADMIN: " senha-da-dra-1 ", DASH_SENHA_EQUIPE: "senha-da-madu-1" })).toEqual({ admin: "senha-da-dra-1", equipe: "senha-da-madu-1", segredo: "s" });
  });
  it("exige um segredo para assinar a sessão: o próprio ou a chave do SalesWork", () => {
    expect(senhasDoAmbiente(base)).toBeNull();
    expect(senhasDoAmbiente({ ...base, SALESWORK_CHAVE: "swk_x" })?.segredo).toBe("swk_x");
    expect(senhasDoAmbiente({ ...base, SALESWORK_CHAVE: "swk_x", DASH_SEGREDO_SESSAO: "proprio" })?.segredo).toBe("proprio");
  });
  it("sabe quando alguém tentou configurar senhas", () => {
    expect(senhasInformadas({})).toBe(false);
    expect(senhasInformadas({ DASH_SENHA_EQUIPE: "x" })).toBe(true);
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
  const t = Date.parse("2026-12-10T12:00:00Z");
  it("libera 5 tentativas e bloqueia a 6ª; outra origem não é afetada", () => {
    for (let i = 0; i < 5; i++) expect(tentarLogin("1.2.3.4", t)).toBe(true);
    expect(tentarLogin("1.2.3.4", t + 1000)).toBe(false);
    expect(tentarLogin("5.6.7.8", t)).toBe(true);
  });
  it("o bloqueio dura 15 minutos a partir da última tentativa", () => {
    for (let i = 0; i < 6; i++) tentarLogin("2.2.2.2", t);
    expect(tentarLogin("2.2.2.2", t + 14 * 60_000)).toBe(false);
    expect(tentarLogin("2.2.2.2", t + 14 * 60_000 + 15 * 60_000)).toBe(true);
  });
  it("login certo devolve a tentativa, mas não apaga os erros anteriores", () => {
    for (let i = 0; i < 4; i++) tentarLogin("3.3.3.3", t);
    for (let i = 0; i < 10; i++) {
      expect(tentarLogin("3.3.3.3", t)).toBe(true);
      loginCerto("3.3.3.3");
    }
    tentarLogin("3.3.3.3", t);
    expect(tentarLogin("3.3.3.3", t)).toBe(false);
  });
});
