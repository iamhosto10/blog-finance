import { describe, expect, it } from "vitest";
import {
  CAJA_SUBSIDY_30_COP,
  calculateNotarialAndHousingCosts,
  VIS_STANDARD_CAP_COP,
} from "../lib/notarialHousingHelpers";

describe("Calculadora de Gastos Notariales, Escrituración y Subsidio VIS/No VIS", () => {
  it("aplica tarifa VIS reducida y descuenta subsidio de Caja en vivienda hasta 135 SMMLV", () => {
    const res = calculateNotarialAndHousingCosts({
      propertyPriceCop: VIS_STANDARD_CAP_COP,
      financingMode: "hipoteca",
      condition: "nueva",
      segmentMode: "auto",
      downPaymentPercent: 30,
      beneficenciaRatePercent: 1.0,
      subsidyType: "caja_30",
      cesantiasAvailableCop: 12_000_000,
      savingsAvailableCop: 10_000_000,
      monthlySavingCapacityCop: 1_200_000,
      accountEaPercent: 9.5,
    });

    expect(res).not.toBeNull();
    expect(res!.isVis).toBe(true);
    expect(res!.resolvedSegment).toBe("vis_135");
    expect(res!.subsidyBlockedBecauseNoVis).toBe(false);
    expect(res!.subsidyAppliedCop).toBe(CAJA_SUBSIDY_30_COP);
    expect(res!.netDownPaymentAfterSubsidyCop).toBe(
      res!.grossDownPaymentCop - CAJA_SUBSIDY_30_COP,
    );
    expect(res!.notarialHipotecaCop).toBeGreaterThan(0);
    expect(res!.closingCostsPercentOfPrice).toBeGreaterThan(1.0);
    expect(res!.closingCostsPercentOfPrice).toBeLessThan(2.5);
    expect(res!.remainingCashGapCop).toBeGreaterThan(0);
    expect(res!.monthsToCloseGap).toBeGreaterThan(0);
  });

  it("bloquea subsidio VIS en vivienda No VIS y calcula retención vendedor en usada", () => {
    const res = calculateNotarialAndHousingCosts({
      propertyPriceCop: 420_000_000,
      financingMode: "hipoteca",
      condition: "usada",
      segmentMode: "auto",
      downPaymentPercent: 30,
      beneficenciaRatePercent: 1.0,
      subsidyType: "caja_30",
      cesantiasAvailableCop: 40_000_000,
      savingsAvailableCop: 110_000_000,
    });

    expect(res).not.toBeNull();
    expect(res!.isVis).toBe(false);
    expect(res!.subsidyBlockedBecauseNoVis).toBe(true);
    expect(res!.subsidyAppliedCop).toBe(0);
    expect(res!.sellerWithholdingTaxCop).toBe(4_200_000);
    expect(res!.totalCashNeededCop).toBe(
      res!.grossDownPaymentCop + res!.totalClosingCostsCop,
    );
  });

  it("omite gastos de hipoteca, avalúo y estudio de títulos en compra de contado", () => {
    const res = calculateNotarialAndHousingCosts({
      propertyPriceCop: 300_000_000,
      financingMode: "contado",
      condition: "usada",
      segmentMode: "no_vis",
      downPaymentPercent: 30,
      beneficenciaRatePercent: 1.0,
      subsidyType: "ninguno",
      cesantiasAvailableCop: 40_000_000,
      savingsAvailableCop: 280_000_000,
    });

    expect(res).not.toBeNull();
    expect(res!.effectiveDownPaymentPercent).toBe(100);
    expect(res!.loanAmountCop).toBe(0);
    expect(res!.notarialHipotecaCop).toBe(0);
    expect(res!.appraisalCop).toBe(0);
    expect(res!.titleStudyCop).toBe(0);
    expect(res!.remainingCashGapCop).toBe(0);
    expect(res!.monthsToCloseGap).toBe(0);
  });
});
