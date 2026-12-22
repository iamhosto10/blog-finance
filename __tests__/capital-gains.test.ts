import { describe, expect, it } from "vitest";
import {
  CAPITAL_GAINS_PRESETS,
  calculateCapitalGainsColombia,
} from "../lib/capitalGainsHelpers";

describe("Calculadora de Ganancia Ocasional e Impuesto en Venta de Activos (Colombia)", () => {
  it("aplica exención Art. 311-1 ET (5.000 UVT) y retención notarial del 1% en vivienda de habitación", () => {
    const preset = CAPITAL_GAINS_PRESETS[0];
    const result = calculateCapitalGainsColombia({
      taxYear: preset.taxYear,
      assetType: preset.assetType,
      salePriceCop: preset.salePriceCop,
      adjustedCostBasisCop: preset.adjustedCostBasisCop,
      sellingExpensesCop: preset.sellingExpensesCop,
      holdingYears: preset.holdingYears,
      ordinaryMarginalTaxPercent: preset.ordinaryMarginalTaxPercent,
      useArt311Exemption: preset.useArt311Exemption,
      applyNotarial1PercentWithholding: preset.applyNotarial1PercentWithholding,
      useArt36Exemption: preset.useArt36Exemption,
      apply4x1000OnProceeds: preset.apply4x1000OnProceeds,
      reinvestAccountEaPercent: 9.5,
    });

    expect(result).not.toBeNull();
    // Utilidad neta = 450M - 280M - 13.5M = 156.5M < 5.000 UVT ($261.87M en 2026) -> $0 ganancia ocasional
    expect(result!.netGainCop).toBe(156_500_000);
    expect(result!.taxableGainCop).toBe(0);
    expect(result!.estimatedTaxPayableCop).toBe(0);
    expect(result!.notarialWithholding1PctCop).toBe(4_500_000);
    expect(result!.taxCreditSurplusCop).toBe(4_500_000);
    expect(result!.art311SavingsCop).toBe(Math.round(156_500_000 * 0.15));
    expect(result!.exceedsDeclarationWealth4500Uvt).toBe(true);
  });

  it("grava al 15% sin exención Art. 311-1 cuando es segunda vivienda y alerta cuando tenencia < 2 años", () => {
    const secondHome = calculateCapitalGainsColombia({
      ...CAPITAL_GAINS_PRESETS[1],
      reinvestAccountEaPercent: 9.5,
    });
    expect(secondHome).not.toBeNull();
    // Utilidad = 380M - 230M - 11.4M = 138.6M * 15% = 20.79M
    expect(secondHome!.netGainCop).toBe(138_600_000);
    expect(secondHome!.estimatedTaxPayableCop).toBe(20_790_000);
    expect(secondHome!.notarialWithholding1PctCop).toBe(3_800_000);
    expect(secondHome!.balanceDueAtFilingCop).toBe(16_990_000);

    const shortHold = calculateCapitalGainsColombia({
      ...CAPITAL_GAINS_PRESETS[2],
      reinvestAccountEaPercent: 9.5,
    });
    expect(shortHold).not.toBeNull();
    expect(shortHold!.isLongTermCapitalGain).toBe(false);
    expect(shortHold!.appliedTaxRatePercent).toBe(28);
    expect(shortHold!.lessThanTwoYearsPenaltyCop).toBeGreaterThan(0);
  });

  it("aplica exención Art. 36-1 ET para acciones/ETFs en BVC/MGC y valida precio positivo", () => {
    const mgcExempt = calculateCapitalGainsColombia({
      ...CAPITAL_GAINS_PRESETS[3],
      useArt36Exemption: true,
    });

    expect(mgcExempt).not.toBeNull();
    expect(mgcExempt!.appliedTaxRatePercent).toBe(0);
    expect(mgcExempt!.estimatedTaxPayableCop).toBe(0);
    expect(mgcExempt!.notarialWithholding1PctCop).toBe(0);

    expect(
      calculateCapitalGainsColombia({
        ...CAPITAL_GAINS_PRESETS[0],
        salePriceCop: 0,
      }),
    ).toBeNull();
  });
});
