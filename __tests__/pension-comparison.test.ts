import { describe, expect, it } from "vitest";
import {
  calculatePensionComparison,
  PENSION_REFORM_THRESHOLD_2026_COP,
} from "../lib/pensionComparisonHelpers";
import { SMMLV_2026_COP } from "../lib/primaAndCesantiasHelpers";

describe("Calculadora de Pensión Colpensiones vs. RAIS y Pilar 2,3 SMMLV", () => {
  it("calcula tasa de reemplazo en Colpensiones y pilar mixto de 2,3 SMMLV para salario medio-alto", () => {
    const result = calculatePensionComparison({
      gender: "hombre",
      currentAge: 47,
      monthlySalaryCop: 12_000_000,
      currentWeeks: 980,
      raisCurrentBalanceCop: 290_000_000,
      raisRealAnnualReturnPercent: 5.0,
      contributionDensityPercent: 95,
    });

    expect(result).not.toBeNull();
    expect(result!.retirementAge).toBe(62);
    expect(result!.qualifiesTransitionRegime).toBe(true); // >= 900 semanas
    expect(result!.meetsWeeksRpm).toBe(true);
    expect(result!.rpmReplacementRatePercent).toBeGreaterThan(55);
    expect(result!.rpmEstimatedPensionCop).toBeGreaterThan(SMMLV_2026_COP);
    expect(result!.reformaThresholdCop).toBe(PENSION_REFORM_THRESHOLD_2026_COP);
    expect(result!.reformaRpmComponentCop).toBeGreaterThan(0);
    expect(result!.reformaAccaiComponentCop).toBeGreaterThan(0);
    expect(result!.reformaTotalPensionCop).toBe(
      result!.reformaRpmComponentCop + result!.reformaAccaiComponentCop,
    );
  });

  it("aplica Garantía de Pensión Mínima en RAIS desde 1.150 semanas cuando no alcanza 1.250/1.300", () => {
    const result = calculatePensionComparison({
      gender: "hombre",
      currentAge: 52,
      monthlySalaryCop: SMMLV_2026_COP,
      currentWeeks: 740, // + ~463 sem en 10 años => ~1203 semanas (>=1150 RAIS, <1300 RPM)
      raisCurrentBalanceCop: 45_000_000,
      raisRealAnnualReturnPercent: 4.0,
      contributionDensityPercent: 90,
    });

    expect(result).not.toBeNull();
    expect(result!.projectedTotalWeeks).toBeGreaterThanOrEqual(1150);
    expect(result!.projectedTotalWeeks).toBeLessThan(1300);
    expect(result!.meetsWeeksRpm).toBe(false);
    expect(result!.rpmEstimatedPensionCop).toBe(0);
    expect(result!.qualifiesRaisMinimumWarranty).toBe(true);
    expect(result!.raisEstimatedPensionCop).toBe(SMMLV_2026_COP);
  });

  it("calcula brecha pensional mensual y ahorro privado requerido para alcanzar el 80% del salario", () => {
    const result = calculatePensionComparison({
      gender: "mujer",
      currentAge: 40,
      monthlySalaryCop: 10_000_000,
      currentWeeks: 700,
      raisCurrentBalanceCop: 150_000_000,
      raisRealAnnualReturnPercent: 5.0,
      contributionDensityPercent: 95,
    });

    expect(result).not.toBeNull();
    expect(result!.retirementAge).toBe(57);
    expect(result!.targetPension80Cop).toBe(8_000_000);
    expect(result!.monthlyPensionGapCop).toBeGreaterThan(0);
    expect(result!.requiredPrivateMonthlySavingCop).toBeGreaterThan(0);
  });
});
