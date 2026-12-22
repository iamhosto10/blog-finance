import { describe, expect, it } from "vitest";
import {
  calculateFinancialIndependence,
  FINANCIAL_INDEPENDENCE_PRESETS,
} from "../lib/financialIndependenceHelpers";

describe("Calculadora de Libertad Financiera (Regla del 4% + IPC + TRM)", () => {
  it("calcula Número FIRE exacto en COP y USD con SWR y arrastre tributario", () => {
    const result = calculateFinancialIndependence({
      monthlyExpensesCop: 4_000_000,
      includePensionOffsetCop: 0,
      currentSavingsCop: 100_000_000,
      monthlyContributionCop: 1_500_000,
      expectedNominalReturnEaPercent: 10.5,
      annualColombiaInflationPercent: 5.0,
      annualTrmDevaluationPercent: 2.5,
      safeWithdrawalRatePercent: 4.0,
      exitTaxDragPercent: 0,
      trmCop: 4_000,
      savingsAccountEaPercent: 9.5,
    });

    // 4M * 12 = 48M / 0.04 = 1.200M COP; en USD a 4.000 = 300.000 USD
    expect(result.annualExpensesTodayCop).toBe(48_000_000);
    expect(result.effectiveSwrPercent).toBe(4);
    expect(result.fireNumberTodayCop).toBe(1_200_000_000);
    expect(result.fireNumberTodayUsd).toBe(300_000);
    expect(result.yearsToFire).not.toBeNull();
    expect(result.yearsToFire!).toBeGreaterThan(10);
    expect(result.yearsToFire!).toBeLessThan(35);
    expect(result.swrSensitivity).toHaveLength(3);
  });

  it("reduce el capital FIRE objetivo cuando se incluye pensión parcial y aumenta al sumar arrastre fiscal", () => {
    const base = calculateFinancialIndependence({
      monthlyExpensesCop: 8_000_000,
      includePensionOffsetCop: 0,
      currentSavingsCop: 80_000_000,
      monthlyContributionCop: 2_000_000,
      expectedNominalReturnEaPercent: 10.0,
      annualColombiaInflationPercent: 5.0,
      annualTrmDevaluationPercent: 2.5,
      safeWithdrawalRatePercent: 4.0,
      exitTaxDragPercent: 0,
      trmCop: 4_150,
    });

    const withPension = calculateFinancialIndependence({
      monthlyExpensesCop: 8_000_000,
      includePensionOffsetCop: 2_500_000,
      currentSavingsCop: 80_000_000,
      monthlyContributionCop: 2_000_000,
      expectedNominalReturnEaPercent: 10.0,
      annualColombiaInflationPercent: 5.0,
      annualTrmDevaluationPercent: 2.5,
      safeWithdrawalRatePercent: 4.0,
      exitTaxDragPercent: 10,
      trmCop: 4_150,
    });

    expect(withPension.netMonthlyExpensesToCoverCop).toBe(5_500_000);
    expect(withPension.effectiveSwrPercent).toBe(3.6);
    expect(withPension.fireNumberTodayCop).toBeLessThan(base.fireNumberTodayCop);
    expect(withPension.yearsToFire!).toBeLessThan(base.yearsToFire!);
  });

  it("proyecta todos los presets con retorno real positivo frente a cuenta EA", () => {
    for (const preset of FINANCIAL_INDEPENDENCE_PRESETS) {
      const res = calculateFinancialIndependence({
        monthlyExpensesCop: preset.monthlyExpensesCop,
        includePensionOffsetCop: preset.includePensionOffsetCop,
        currentSavingsCop: preset.currentSavingsCop,
        monthlyContributionCop: preset.monthlyContributionCop,
        expectedNominalReturnEaPercent: preset.expectedNominalReturnEaPercent,
        annualColombiaInflationPercent: preset.annualColombiaInflationPercent,
        annualTrmDevaluationPercent: preset.annualTrmDevaluationPercent,
        safeWithdrawalRatePercent: preset.safeWithdrawalRatePercent,
        exitTaxDragPercent: preset.exitTaxDragPercent,
        trmCop: 4_150,
        savingsAccountEaPercent: 9.5,
      });

      expect(res.realAnnualReturnPercent).toBeGreaterThan(
        res.savingsAccountRealReturnPercent,
      );
      expect(res.yearlySeries.length).toBeGreaterThanOrEqual(15);
    }
  });
});
