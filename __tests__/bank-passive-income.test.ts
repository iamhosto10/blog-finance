import { describe, expect, it } from "vitest";
import {
  calculateRequiredCapitalForMonthlyIncome,
  resolveSelectedAnnualRate,
} from "../lib/bankPassiveIncomeGoal";
import { buildBankPageCopy } from "../lib/profitabilityCopy";

describe("Simulador inverso de meta mensual para cuentas remuneradas", () => {
  it("retorna null para entradas inválidas o tasas no positivas", () => {
    expect(
      calculateRequiredCapitalForMonthlyIncome({
        monthlyNetGoalCop: 0,
        annualRateDecimal: 0.093,
      }),
    ).toBeNull();
    expect(
      calculateRequiredCapitalForMonthlyIncome({
        monthlyNetGoalCop: 500_000,
        annualRateDecimal: 0,
      }),
    ).toBeNull();
    expect(
      calculateRequiredCapitalForMonthlyIncome({
        monthlyNetGoalCop: -100_000,
        annualRateDecimal: 0.1,
      }),
    ).toBeNull();
  });

  it("no aplica retención en la fuente cuando el rendimiento mensual está bajo el tope UVT diario", () => {
    const res = calculateRequiredCapitalForMonthlyIncome({
      monthlyNetGoalCop: 60_000,
      annualRateDecimal: 0.1,
    });

    expect(res).not.toBeNull();
    expect(res!.retentionApplied).toBe(false);
    expect(res!.monthlyRetentionCop).toBe(0);
    expect(res!.monthlyGrossInterestCop).toBeGreaterThanOrEqual(59_900);
    expect(res!.monthlyGrossInterestCop).toBeLessThanOrEqual(60_100);
  });

  it("aplica retención del 7% y calcula capital, 4x1000 y días de recuperación cuando supera el tope UVT", () => {
    const res = calculateRequiredCapitalForMonthlyIncome({
      monthlyNetGoalCop: 500_000,
      annualRateDecimal: 0.093,
    });

    expect(res).not.toBeNull();
    expect(res!.retentionApplied).toBe(true);
    expect(res!.monthlyRetentionCop).toBeGreaterThan(35_000);
    expect(res!.monthlyGrossInterestCop).toBeGreaterThan(530_000);
    // Con 9.3% EA y retención del 7%, para ganar $500k netos/mes se requieren ~72M COP
    expect(res!.requiredCapitalCop).toBeGreaterThan(68_000_000);
    expect(res!.requiredCapitalCop).toBeLessThan(78_000_000);
    expect(res!.gmf4x1000EntryCop).toBe(
      Math.round(res!.requiredCapitalCop * 0.004),
    );
    expect(res!.daysToRecoverGmf).toBeGreaterThan(10);
  });

  it("resuelve la tasa activa según índice o máximo válido", () => {
    expect(resolveSelectedAnnualRate(undefined, 0)).toBeNull();
    expect(resolveSelectedAnnualRate([], 0)).toBeNull();
    expect(resolveSelectedAnnualRate([0.075, 0.0925], 1)).toBe(0.0925);
    expect(resolveSelectedAnnualRate([0.075, 0.0925], 5)).toBe(0.0925);
  });

  it("incluye la FAQ dinámica de meta de $500.000/mes en buildBankPageCopy", () => {
    const copy = buildBankPageCopy("lulo", [0.075, 0.0925]);
    const passiveFaq = copy.faq.find((item) =>
      item.title.includes("$500.000 netos al mes"),
    );

    expect(copy.faq).toHaveLength(6);
    expect(passiveFaq).toBeDefined();
    expect(passiveFaq!.description).toContain("9.25% EA");
  });
});
