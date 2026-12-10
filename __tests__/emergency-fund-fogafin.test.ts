import { describe, expect, it } from "vitest";
import {
  calculateEmergencyFundPlan,
  FOGAFIN_COVERAGE_LIMIT_COP,
} from "../lib/emergencyFundFogafin";

describe("Simulador de Fondo de Emergencia y Cobertura Fogafín ($50M)", () => {
  const sampleRates = {
    pibank: [0.11],
    global66: [0.11],
    bold: [0.095],
    nu: [0.093],
    lulo: [0.075, 0.0925],
    rappi: [0.09],
    popular: [0.09],
  };

  it("concentra en 1 entidad cuando la meta no supera $50.000.000 COP", () => {
    const plan = calculateEmergencyFundPlan({
      monthlyEssentialExpensesCop: 4_000_000,
      targetMonths: 6,
      currentSavingsCop: 6_000_000,
      monthlyContributionCop: 1_500_000,
      profitability: sampleRates,
    });

    expect(plan).not.toBeNull();
    expect(plan!.targetFundCop).toBe(24_000_000);
    expect(plan!.gapCop).toBe(18_000_000);
    expect(plan!.progressPercent).toBe(25);
    expect(plan!.exceedsSingleFogafinLimit).toBe(false);
    expect(plan!.recommendedEntitiesCount).toBe(1);
    expect(plan!.allocations).toHaveLength(1);
    expect(plan!.allocations[0].allocatedCop).toBe(24_000_000);
    expect(plan!.allocations[0].isExempt4x1000Candidate).toBe(true);
    expect(plan!.fogafinProtectedPercent).toBe(100);
    expect(plan!.estimatedMonthsToGoal).toBeGreaterThan(0);
    expect(plan!.estimatedMonthsToGoal).toBeLessThanOrEqual(12);
  });

  it("diversifica automáticamente entre múltiples entidades al superar $50M por banco", () => {
    const plan = calculateEmergencyFundPlan({
      monthlyEssentialExpensesCop: 10_000_000,
      targetMonths: 12,
      currentSavingsCop: 20_000_000,
      monthlyContributionCop: 2_000_000,
      profitability: sampleRates,
    });

    expect(plan).not.toBeNull();
    expect(plan!.targetFundCop).toBe(120_000_000);
    expect(plan!.exceedsSingleFogafinLimit).toBe(true);
    expect(plan!.recommendedEntitiesCount).toBe(3);
    expect(plan!.allocations).toHaveLength(3);
    expect(plan!.allocations[0].allocatedCop).toBe(FOGAFIN_COVERAGE_LIMIT_COP);
    expect(plan!.allocations[1].allocatedCop).toBe(FOGAFIN_COVERAGE_LIMIT_COP);
    expect(plan!.allocations[2].allocatedCop).toBe(20_000_000);
    expect(plan!.totalFogafinProtectedCop).toBe(120_000_000);
    expect(plan!.fogafinProtectedPercent).toBe(100);
    expect(plan!.totalEstimatedAnnualNetGainCop).toBeGreaterThan(0);
  });

  it("devuelve null cuando los gastos mensuales son inválidos o cero", () => {
    expect(
      calculateEmergencyFundPlan({
        monthlyEssentialExpensesCop: 0,
        targetMonths: 6,
        profitability: sampleRates,
      }),
    ).toBeNull();
  });
});
