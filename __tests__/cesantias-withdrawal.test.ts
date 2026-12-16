import { describe, expect, it } from "vitest";
import {
  CESANTIAS_WITHDRAWAL_PRESETS,
  simulateCesantiasWithdrawal,
} from "../lib/cesantiasWithdrawalHelpers";
import type { ProfitabilityRatesMap } from "../lib/profitabilityRanking";

describe("Simulador de retiro parcial o total de cesantías", () => {
  it("calcula el ahorro en intereses hipotecarios al usar cesantías en vivienda", () => {
    const res = simulateCesantiasWithdrawal({
      purpose: "vivienda",
      cesantiasBalanceCop: 22_000_000,
      withdrawalAmountCop: 18_000_000,
      fundEaPercent: 7.5,
      alternativeLoanEaPercent: 12.5,
      horizonMonths: 120,
    });

    expect(res).not.toBeNull();
    expect(res!.remainingInFundCop).toBe(4_000_000);
    expect(res!.avoidedLoanInterestCop).toBeGreaterThan(10_000_000);
    expect(res!.netAdvantageVsFundCop).toBeGreaterThan(0);
    expect(res!.monthlyInstallmentAvoidedCop).toBeGreaterThan(200_000);
  });

  it("calcula el beneficio de pagar matrícula educativa frente a crédito al 21% EA", () => {
    const res = simulateCesantiasWithdrawal({
      purpose: "educacion",
      cesantiasBalanceCop: 10_000_000,
      withdrawalAmountCop: 6_500_000,
      fundEaPercent: 7.5,
      alternativeLoanEaPercent: 21.0,
      horizonMonths: 24,
    });

    expect(res).not.toBeNull();
    expect(res!.avoidedLoanInterestCop).toBeGreaterThan(res!.fundProjectedGainCop);
    expect(res!.netAdvantageVsFundCop).toBeGreaterThan(0);
  });

  it("calcula meses de cobertura por desempleo y usa las tasas Sanity en vivo", () => {
    const mockProfitability: Partial<ProfitabilityRatesMap> = {
      lulo: [0.11],
      nu: [0.095],
    };

    const res = simulateCesantiasWithdrawal({
      purpose: "desempleo",
      cesantiasBalanceCop: 10_000_000,
      withdrawalAmountCop: 15_000_000, // excede saldo -> se ajusta al saldo total
      fundEaPercent: 7.0,
      alternativeLoanEaPercent: 0,
      horizonMonths: 12,
      monthlyExpensesCop: 2_500_000,
      profitability: mockProfitability,
    });

    expect(res).not.toBeNull();
    expect(res!.withdrawalAmountCop).toBe(10_000_000);
    expect(res!.remainingInFundCop).toBe(0);
    expect(res!.monthsOfExpensesCovered).toBe(4);
    expect(res!.bestBankName).toBe("Lulo Bank");
    expect(res!.bestBankEaPercent).toBeCloseTo(11, 2);
    expect(res!.remuneratedAccountNetGainCop).toBeGreaterThan(900_000);
  });

  it("retorna null con saldos inválidos y expone 4 presets válidos", () => {
    expect(
      simulateCesantiasWithdrawal({
        purpose: "vivienda",
        cesantiasBalanceCop: 0,
        withdrawalAmountCop: 5_000_000,
        fundEaPercent: 7.5,
        alternativeLoanEaPercent: 12,
        horizonMonths: 60,
      }),
    ).toBeNull();
    expect(CESANTIAS_WITHDRAWAL_PRESETS).toHaveLength(4);
  });
});
