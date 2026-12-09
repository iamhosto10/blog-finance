import { describe, expect, it } from "vitest";
import {
  calculateSavingsGoalPlan,
  INFLATION_IPC_PRESETS_CO,
  SAVINGS_CALCULATOR_PRESETS,
  SAVINGS_GOAL_PRESETS,
} from "../lib/savingsGoalPlanner";

describe("Planificador inverso de meta de ahorro e inflación IPC", () => {
  it("calcula aporte mensual mayor cuando se ajusta la meta por inflación (IPC)", () => {
    const withInflation = calculateSavingsGoalPlan({
      targetAmountCop: 30_000_000,
      initialCapitalCop: 3_000_000,
      months: 24,
      annualYieldEaPercent: 10,
      annualInflationPercent: 5.2,
      adjustTargetForInflation: true,
    });
    const withoutInflation = calculateSavingsGoalPlan({
      targetAmountCop: 30_000_000,
      initialCapitalCop: 3_000_000,
      months: 24,
      annualYieldEaPercent: 10,
      annualInflationPercent: 5.2,
      adjustTargetForInflation: false,
    });

    expect(withInflation).not.toBeNull();
    expect(withoutInflation).not.toBeNull();
    expect(withInflation!.inflationAdjustedTargetCop).toBeGreaterThan(30_000_000);
    expect(withInflation!.inflationErosionCop).toBeGreaterThan(2_500_000);
    expect(withInflation!.requiredMonthlyDepositCop).toBeGreaterThan(
      withoutInflation!.requiredMonthlyDepositCop,
    );
    expect(withInflation!.requiredBiweeklyDepositCop).toBe(
      Math.ceil(withInflation!.requiredMonthlyDepositCop / 2),
    );
    expect(withInflation!.realAnnualReturnPercent).toBeGreaterThan(4);
    expect(withInflation!.projectedNominalBalanceCop).toBeGreaterThanOrEqual(
      withInflation!.inflationAdjustedTargetCop,
    );
  });

  it("maneja correctamente tasa 0% EA y metas ya cubiertas por capital inicial", () => {
    const zeroRate = calculateSavingsGoalPlan({
      targetAmountCop: 12_000_000,
      initialCapitalCop: 0,
      months: 12,
      annualYieldEaPercent: 0,
      annualInflationPercent: 0,
      adjustTargetForInflation: true,
    });
    expect(zeroRate).not.toBeNull();
    expect(zeroRate!.requiredMonthlyDepositCop).toBe(1_000_000);
    expect(zeroRate!.projectedInterestEarnedCop).toBe(0);

    const alreadyCovered = calculateSavingsGoalPlan({
      targetAmountCop: 10_000_000,
      initialCapitalCop: 15_000_000,
      months: 12,
      annualYieldEaPercent: 10,
      annualInflationPercent: 5,
      adjustTargetForInflation: true,
    });
    expect(alreadyCovered).not.toBeNull();
    expect(alreadyCovered!.goalAlreadyCoveredByInitial).toBe(true);
    expect(alreadyCovered!.requiredMonthlyDepositCop).toBe(0);
  });

  it("retorna null para entradas inválidas y expone presets consistentes", () => {
    expect(
      calculateSavingsGoalPlan({
        targetAmountCop: 0,
        initialCapitalCop: 0,
        months: 12,
        annualYieldEaPercent: 10,
        annualInflationPercent: 5,
      }),
    ).toBeNull();

    expect(SAVINGS_GOAL_PRESETS.length).toBeGreaterThanOrEqual(4);
    expect(SAVINGS_CALCULATOR_PRESETS.length).toBeGreaterThanOrEqual(3);
    expect(INFLATION_IPC_PRESETS_CO).toEqual([4.0, 5.2, 6.5]);
  });
});
