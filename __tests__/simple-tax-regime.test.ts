import { describe, expect, it } from "vitest";
import {
  compareSimpleVsOrdinaryTax,
  computeArt241AnnualTaxUvt,
  resolveRstRatePercent,
  SIMPLE_VS_ORDINARY_PRESETS,
} from "../lib/simpleTaxRegimeHelpers";

describe("Simulador Régimen Simple (RST) vs. Régimen Ordinario en Colombia", () => {
  it("calcula correctamente la tabla progresiva anual Art. 241 ET y las tarifas RST Art. 908 ET", () => {
    expect(computeArt241AnnualTaxUvt(1_090)).toBe(0);
    expect(computeArt241AnnualTaxUvt(1_700)).toBeCloseTo((1_700 - 1_090) * 0.19, 2);
    expect(resolveRstRatePercent("profesiones_liberales", 2_500)).toBe(5.9);
    expect(resolveRstRatePercent("profesiones_liberales", 10_000)).toBe(7.3);
    expect(resolveRstRatePercent("comercio_servicios", 8_000)).toBe(2.0);
    expect(resolveRstRatePercent("tiendas_peluquerias", 4_000)).toBe(1.2);
  });

  it("favorece al RST en profesionales de altos ingresos y pocos costos, y al Ordinario en comercios con costos altos", () => {
    const highMarginPro = compareSimpleVsOrdinaryTax({
      ...SIMPLE_VS_ORDINARY_PRESETS[3],
      savingsAccountEaPercent: 9.5,
    });
    expect(highMarginPro.rst.eligible).toBe(true);
    expect(highMarginPro.winner).toBe("rst");
    expect(highMarginPro.annualTaxSavingsCop).toBeGreaterThan(0);
    expect(highMarginPro.rst.monthlyWithholdingAvoidedCop).toBeGreaterThan(0);
    expect(highMarginPro.rst.bimonthlyAdvanceCop).toBe(
      Math.round(highMarginPro.rst.netAnnualTaxCop / 6),
    );

    const lowMarginTrade = compareSimpleVsOrdinaryTax({
      taxYear: "2026_en_2027",
      entityType: "sas",
      activityGroup: "comercio_servicios",
      annualGrossIncomeCop: 500_000_000,
      annualDeductibleCostsCop: 485_000_000,
      annualSocialSecurityIncrngoCop: 0,
      annualEmployerPensionPaidCop: 0,
      electronicPaymentsSharePercent: 0,
      annualGmf4x1000PaidCop: 0,
      averageWithholdingRatePercent: 2.5,
      annualIcaRatePerMil: 4.14,
    });
    expect(lowMarginTrade.winner).toBe("ordinario");
    expect(lowMarginTrade.breakevenCostsRatioPercent).not.toBeNull();
  });

  it("marca no elegible para RST cuando los ingresos superan 100.000 UVT y elige el mejor crédito (0,5% vs GMF)", () => {
    const overLimit = compareSimpleVsOrdinaryTax({
      ...SIMPLE_VS_ORDINARY_PRESETS[1],
      annualGrossIncomeCop: 6_000_000_000,
      annualDeductibleCostsCop: 4_000_000_000,
    });
    expect(overLimit.rst.eligible).toBe(false);
    expect(overLimit.winner).toBe("ordinario");

    const highGmf = compareSimpleVsOrdinaryTax({
      ...SIMPLE_VS_ORDINARY_PRESETS[0],
      electronicPaymentsSharePercent: 10,
      annualGmf4x1000PaidCop: 1_200_000,
    });
    expect(highGmf.rst.bestAlternativeCreditLabel).toBe("Descuento GMF (4x1000)");
  });
});
