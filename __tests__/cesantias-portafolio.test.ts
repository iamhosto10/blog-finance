import { describe, expect, it } from "vitest";
import {
  calculateCesantiasPortafolio,
  CESANTIAS_PORTAFOLIO_PRESETS,
} from "../lib/cesantiasPortafolioHelpers";
import {
  AUXILIO_TRANSPORTE_2026_COP,
  SMMLV_2026_COP,
} from "../lib/primaAndCesantiasHelpers";

describe("calculateCesantiasPortafolio", () => {
  it("liquida cesantías e intereses del 12% exactos para 1 SMMLV 2026 con auxilio de transporte", () => {
    const result = calculateCesantiasPortafolio({
      ...CESANTIAS_PORTAFOLIO_PRESETS[3].input,
      savingsAccountEaPercent: 9.5,
    });

    expect(result.eligibleForTransportAllowance).toBe(true);
    expect(result.transportAllowanceIncludedCop).toBe(
      AUXILIO_TRANSPORTE_2026_COP,
    );
    expect(result.liquidationBaseCop).toBe(
      SMMLV_2026_COP + AUXILIO_TRANSPORTE_2026_COP,
    );
    expect(result.annualCesantiasCop).toBe(2_000_000);
    expect(result.annualInteresesCesantiasCop).toBe(240_000);
    expect(result.interesesNetGain12MonthsCop).toBeGreaterThan(20_000);
  });

  it("muestra beneficio neto positivo al retirar cesantías para prepagar hipoteca cara y mide colchón de emergencia", () => {
    const result = calculateCesantiasPortafolio({
      ...CESANTIAS_PORTAFOLIO_PRESETS[0].input,
      savingsAccountEaPercent: 10.0,
    });

    expect(result.effectiveWithdrawalCop).toBe(14_000_000);
    expect(result.debtInterestAvoidedCop).toBeGreaterThan(
      result.lostCompoundingOnWithdrawnCop,
    );
    expect(result.recommendsWithdrawal).toBe(true);
    expect(result.netBenefitOfWithdrawalCop).toBeGreaterThan(0);
    expect(result.emergencyMonthsAfter).toBeLessThan(3);
    expect(result.lowEmergencyAlert).toBe(true);
    expect(result.yearlyRows).toHaveLength(5);
  });

  it("evidencia la pérdida de oportunidad de dejar cesantías en Portafolio Corto Plazo frente a Largo Plazo", () => {
    const result = calculateCesantiasPortafolio({
      ...CESANTIAS_PORTAFOLIO_PRESETS[1].input,
      savingsAccountEaPercent: 9.5,
    });

    expect(result.effectiveWithdrawalCop).toBe(0);
    expect(result.longTermFinalNominalCop).toBeGreaterThan(
      result.shortTermFinalNominalCop,
    );
    expect(result.shortVsLongOpportunityLossCop).toBeGreaterThan(3_000_000);
    expect(result.longTermFinalRealCop).toBeLessThan(
      result.longTermFinalNominalCop,
    );
  });
});
