import { describe, expect, it } from "vitest";
import {
  BUY_VS_RENT_PRESETS,
  getTopBankForBuyVsRent,
  simulateBuyVsRent,
} from "../lib/buyVsRentHelpers";
import { getLeadMagnetBySlug } from "../lib/leadMagnets";
import {
  findRecursoById,
  RECURSOS_FINDER_OPTIONS,
  RECURSOS_TIER_COMPARISON,
} from "../lib/recursos";

describe("Simulador Comprar Vivienda vs. Arrendar e Invertir", () => {
  it("favorece comprar cuando el arriendo es alto, tasa hipotecaria moderada y horizonte largo", () => {
    const res = simulateBuyVsRent({
      propertyPriceCop: 250_000_000,
      downPaymentPercent: 20,
      mortgageRateEaPercent: 9.5,
      termYears: 15,
      closingCostsPercent: 2.0,
      annualPropertyMaintenancePercent: 1.0,
      annualAppreciationPercent: 6.5,
      monthlyRentCop: 2_100_000,
      annualRentIncreasePercent: 6.0,
      investmentYieldEaPercent: 8.5,
      withholdingRatePercent: 7,
      horizonYears: 15,
    });

    expect(res.winner).toBe("buy");
    expect(res.netWorthBuyCop).toBeGreaterThan(res.netWorthRentCop);
    expect(res.breakEvenYear).not.toBeNull();
    expect(res.breakEvenYear!).toBeLessThanOrEqual(15);
    expect(res.yearlySnapshots).toHaveLength(15);
  });

  it("favorece arrendar e invertir cuando la tasa hipotecaria es alta y el arriendo inicial bajo", () => {
    const res = simulateBuyVsRent({
      propertyPriceCop: 400_000_000,
      downPaymentPercent: 30,
      mortgageRateEaPercent: 13.5,
      termYears: 20,
      closingCostsPercent: 3.0,
      annualPropertyMaintenancePercent: 1.5,
      annualAppreciationPercent: 3.5,
      monthlyRentCop: 1_500_000,
      annualRentIncreasePercent: 4.0,
      investmentYieldEaPercent: 11.0,
      withholdingRatePercent: 4,
      horizonYears: 8,
    });

    expect(res.winner).toBe("rent");
    expect(res.netWorthRentCop).toBeGreaterThan(res.netWorthBuyCop);
    expect(res.effectiveNetInvestmentYieldEaPercent).toBeCloseTo(10.56, 2);
  });

  it("aplica correctamente la retención sobre rendimientos en el portafolio de arriendo", () => {
    const base = {
      ...BUY_VS_RENT_PRESETS[1].input,
      investmentYieldEaPercent: 10,
      horizonYears: 10,
    };

    const gross = simulateBuyVsRent({ ...base, withholdingRatePercent: 0 });
    const cdt = simulateBuyVsRent({ ...base, withholdingRatePercent: 4 });
    const account = simulateBuyVsRent({ ...base, withholdingRatePercent: 7 });

    expect(gross.netWorthRentCop).toBeGreaterThan(cdt.netWorthRentCop);
    expect(cdt.netWorthRentCop).toBeGreaterThan(account.netWorthRentCop);
  });

  it("resuelve la mejor tasa bancaria desde Sanity y usa fallback seguro si no hay datos", () => {
    const top = getTopBankForBuyVsRent({
      nu: [0.093],
      lulo: [0.075, 0.0925],
      pibank: [0.11],
      bold: [0.095],
    });
    expect(top.label).toBe("Pibank");
    expect(top.ratePercent).toBe(11);
    expect(top.href).toBe("/calculadoras/pibank");

    const fallback = getTopBankForBuyVsRent(null);
    expect(fallback.ratePercent).toBe(10);
    expect(fallback.href).toBe("/calculadoras/calculadora-de-rentabilidad");
  });
});

describe("Recomendador y comparativa de planes en /recursos", () => {
  it("enlaza cada objetivo del recomendador a un producto PRO y lead magnet gratuito válidos", () => {
    expect(RECURSOS_FINDER_OPTIONS.length).toBeGreaterThanOrEqual(4);
    for (const opt of RECURSOS_FINDER_OPTIONS) {
      expect(findRecursoById(opt.recommendedProductId)).toBeDefined();
      expect(getLeadMagnetBySlug(opt.freeAlternativeSlug)).toBeDefined();
    }
    expect(RECURSOS_TIER_COMPARISON.length).toBeGreaterThanOrEqual(4);
  });
});
