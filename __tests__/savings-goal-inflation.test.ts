import { describe, expect, it } from "vitest";
import {
  calculateMonthlySavingsForGoal,
  SAVINGS_CALCULATOR_SCENARIOS,
  SAVINGS_GOAL_PRESETS,
} from "../lib/savingsGoalAndInflation";
import { CALCULATOR_FAQS } from "../lib/calculatorFaqs";

describe("Planificador inverso de meta de ahorro e inflación (IPC)", () => {
  it("calcula correctamente el aporte mensual necesario para una meta con tasa EA e inflación", () => {
    const res = calculateMonthlySavingsForGoal({
      goalAmountCop: 12_000_000,
      initialAmountCop: 2_000_000,
      years: 2,
      annualEaPercent: 9.5,
      inflationPercent: 5.0,
    });

    expect(res.months).toBe(24);
    expect(res.goalAlreadyCoveredByInitial).toBe(false);
    expect(res.requiredMonthlyDepositCop).toBeGreaterThan(350_000);
    expect(res.requiredMonthlyDepositCop).toBeLessThan(410_000);
    expect(res.totalContributionsCop + res.totalInterestCop).toBe(12_000_000);
    // Tasa real Fisher: (1.095 / 1.05 - 1) = 4.29%
    expect(res.realAnnualRatePercent).toBeCloseTo(4.29, 1);
    expect(res.realGoalInTodayCop).toBeLessThan(12_000_000);
    expect(res.inflationAdjustedGoalCop).toBeGreaterThan(12_000_000);
    expect(res.requiredMonthlyDepositRealCop).toBeGreaterThan(
      res.requiredMonthlyDepositCop,
    );
  });

  it("detecta cuando el capital inicial ya cubre la meta en el plazo dado", () => {
    const res = calculateMonthlySavingsForGoal({
      goalAmountCop: 10_000_000,
      initialAmountCop: 9_500_000,
      years: 3,
      annualEaPercent: 10,
      inflationPercent: 5,
    });

    expect(res.goalAlreadyCoveredByInitial).toBe(true);
    expect(res.requiredMonthlyDepositCop).toBe(0);
  });

  it("reporta tasa real negativa cuando la tasa EA es inferior al IPC", () => {
    const res = calculateMonthlySavingsForGoal({
      goalAmountCop: 20_000_000,
      initialAmountCop: 0,
      years: 3,
      annualEaPercent: 3.0,
      inflationPercent: 6.5,
    });

    expect(res.realAnnualRatePercent).toBeLessThan(0);
    expect(res.requiredMonthlyDepositCop).toBeGreaterThan(500_000);
  });

  it("maneja tasa 0% sin divisiones por cero", () => {
    const res = calculateMonthlySavingsForGoal({
      goalAmountCop: 12_000_000,
      initialAmountCop: 0,
      years: 1,
      annualEaPercent: 0,
      inflationPercent: 5,
    });

    expect(res.requiredMonthlyDepositCop).toBe(1_000_000);
    expect(res.totalInterestCop).toBe(0);
  });

  it("expone presets consistentes y FAQs actualizadas para ahorro e inversión", () => {
    expect(SAVINGS_GOAL_PRESETS.length).toBeGreaterThanOrEqual(4);
    expect(SAVINGS_CALCULATOR_SCENARIOS.length).toBeGreaterThanOrEqual(3);
    expect(CALCULATOR_FAQS["calculadora-de-ahorro"].length).toBe(4);
    expect(CALCULATOR_FAQS["simulador-de-inversion"].length).toBe(4);
  });
});
