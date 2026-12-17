import { describe, expect, it } from "vitest";
import {
  calculateBudget503020,
  GMF_EXEMPT_CAP_2026_COP,
} from "../lib/budget503020Helpers";

describe("Calculadora de Presupuesto Quincenal 50/30/20 y Cajitas", () => {
  it("convierte quincena a flujo mensual 50/30/20 y reparte cajitas con deuda cara", () => {
    const res = calculateBudget503020({
      netIncomeCop: 2_000_000,
      payFrequency: "quincenal",
      ruleId: "50_30_20",
      actualNeedsMonthlyCop: 2_050_000,
      actualWantsMonthlyCop: 1_100_000,
      actualDebtPaymentMonthlyCop: 350_000,
      hasHighInterestDebt: true,
      accountEaPercent: 9.5,
    });

    expect(res).not.toBeNull();
    expect(res!.monthlyIncomeCop).toBe(4_000_000);
    expect(res!.biweeklyIncomeCop).toBe(2_000_000);
    expect(res!.needs.monthlyTargetCop).toBe(2_000_000);
    expect(res!.needs.withinTarget).toBe(false);
    expect(res!.wants.monthlyTargetCop).toBe(1_200_000);
    expect(res!.wants.withinTarget).toBe(true);
    expect(res!.savingsAndDebt.monthlyTargetCop).toBe(800_000);
    expect(res!.savingsAndDebt.biweeklyTargetCop).toBe(400_000);
    expect(res!.cajitasAllocation.debtExtraMonthlyCop).toBe(400_000);
    expect(res!.exceedsGmfExemptCap).toBe(false);
    expect(res!.projected12MonthsBalanceCop).toBeGreaterThan(
      res!.projected12MonthsContributionsCop,
    );
  });

  it("detecta cuando el ingreso mensual supera el tope exento 4x1000 (350 UVT) y normaliza regla personalizada", () => {
    const res = calculateBudget503020({
      netIncomeCop: 10_000_000,
      payFrequency: "quincenal",
      ruleId: "personalizado",
      customNeedsPct: 45,
      customWantsPct: 25,
      customSavingsPct: 30,
      actualNeedsMonthlyCop: 8_500_000,
      actualWantsMonthlyCop: 4_000_000,
      actualDebtPaymentMonthlyCop: 0,
      hasHighInterestDebt: false,
      accountEaPercent: 10.0,
    });

    expect(res).not.toBeNull();
    expect(res!.monthlyIncomeCop).toBe(20_000_000);
    expect(res!.monthlyIncomeCop).toBeGreaterThan(GMF_EXEMPT_CAP_2026_COP);
    expect(res!.exceedsGmfExemptCap).toBe(true);
    expect(res!.rulePct).toEqual({ needs: 45, wants: 25, savings: 30 });
    expect(res!.cajitasAllocation.debtExtraMonthlyCop).toBe(0);
    expect(res!.savingsAndDebt.monthlyTargetCop).toBe(6_000_000);
  });

  it("devuelve null cuando el ingreso neto es cero o negativo", () => {
    expect(
      calculateBudget503020({
        netIncomeCop: 0,
        payFrequency: "mensual",
        ruleId: "50_30_20",
        actualNeedsMonthlyCop: 0,
        actualWantsMonthlyCop: 0,
        actualDebtPaymentMonthlyCop: 0,
        hasHighInterestDebt: false,
      }),
    ).toBeNull();
  });
});
