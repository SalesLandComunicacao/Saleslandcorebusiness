import { describe, expect, it } from "vitest";
import { diaLocal, hojeEmFortaleza, intervaloAnterior, intervaloBR, intervaloDoPeriodo } from "./periodos";

const HOJE = "2026-12-09";

describe("intervaloDoPeriodo", () => {
  it("períodos corridos terminam hoje e contam o próprio dia", () => {
    expect(intervaloDoPeriodo("hoje", HOJE)).toEqual({ inicio: HOJE, fim: HOJE, dias: 1 });
    expect(intervaloDoPeriodo("30d", HOJE)).toEqual({ inicio: "2026-11-10", fim: HOJE, dias: 30 });
    expect(intervaloDoPeriodo("90d", HOJE)).toEqual({ inicio: "2026-09-11", fim: HOJE, dias: 90 });
  });
  it("este mês e mês passado seguem o calendário", () => {
    expect(intervaloDoPeriodo("mes", HOJE)).toEqual({ inicio: "2026-12-01", fim: HOJE, dias: 9 });
    expect(intervaloDoPeriodo("mesPassado", HOJE)).toEqual({ inicio: "2026-11-01", fim: "2026-11-30", dias: 30 });
    expect(intervaloDoPeriodo("mesPassado", "2027-01-15")).toEqual({ inicio: "2026-12-01", fim: "2026-12-31", dias: 31 });
  });
});

describe("intervaloAnterior", () => {
  it("corridos: os N dias imediatamente anteriores", () => {
    expect(intervaloAnterior("7d", intervaloDoPeriodo("7d", HOJE))).toEqual({ inicio: "2026-11-26", fim: "2026-12-02", dias: 7 });
  });
  it("este mês: os mesmos dias do mês anterior, sem passar do fim dele", () => {
    expect(intervaloAnterior("mes", intervaloDoPeriodo("mes", HOJE))).toEqual({ inicio: "2026-11-01", fim: "2026-11-09", dias: 9 });
    expect(intervaloAnterior("mes", intervaloDoPeriodo("mes", "2026-03-31"))).toEqual({ inicio: "2026-02-01", fim: "2026-02-28", dias: 28 });
  });
  it("mês passado: o mês anterior a ele, inteiro", () => {
    expect(intervaloAnterior("mesPassado", intervaloDoPeriodo("mesPassado", HOJE))).toEqual({ inicio: "2026-10-01", fim: "2026-10-31", dias: 31 });
  });
});

describe("datas locais", () => {
  it("vira o dia às 03:00 UTC", () => {
    expect(diaLocal("2026-11-05T02:59:00.000Z")).toBe("2026-11-04");
    expect(diaLocal("2026-11-05T03:00:00.000Z")).toBe("2026-11-05");
    expect(hojeEmFortaleza(new Date("2026-12-10T01:00:00Z"))).toBe("2026-12-09");
  });
  it("formata o intervalo", () => {
    expect(intervaloBR({ inicio: HOJE, fim: HOJE })).toBe("09/12/2026");
    expect(intervaloBR({ inicio: "2026-11-10", fim: HOJE })).toBe("10/11/2026 até 09/12/2026");
  });
});
