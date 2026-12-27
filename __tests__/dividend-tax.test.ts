import { describe, expect, it } from "vitest";
import {
  calculateDividendTaxColombia,
  DIVIDEND_TAX_PRESETS,
} from "../lib/dividendTaxHelpers";

describe("Calculadora de Impuesto y Retención por Dividendos (lib/dividendTaxHelpers)", () => {
  it("aplica 0% de retención al pago por debajo de 1.090 UVT y 15% sobre el exceso", () => {
    const lowPreset = DIVIDEND_TAX_PRESETS[1]; // $45M < 1.090 UVT ($57.087.660)
    const lowResult = calculateDividendTaxColombia({
      taxYear: lowPreset.taxYear,
      recipientType: lowPreset.recipientType,
      dividendOrigin: lowPreset.dividendOrigin,
      grossDividendCop: lowPreset.grossDividendCop,
      otherTaxableIncomeCop: lowPreset.otherTaxableIncomeCop,
      foreignWithholdingPercent: 0,
    });

    expect(lowResult).not.toBeNull();
    expect(lowResult!.exceeds1090Uvt).toBe(false);
    expect(lowResult!.withholdingAtSourceCop).toBe(0);
    expect(lowResult!.taxCredit19Art254_1Cop).toBe(0);

    const highPreset = DIVIDEND_TAX_PRESETS[0]; // $120M > 1.090 UVT
    const highResult = calculateDividendTaxColombia({
      taxYear: highPreset.taxYear,
      recipientType: highPreset.recipientType,
      dividendOrigin: highPreset.dividendOrigin,
      grossDividendCop: highPreset.grossDividendCop,
      otherTaxableIncomeCop: highPreset.otherTaxableIncomeCop,
      foreignWithholdingPercent: 0,
    });

    expect(highResult).not.toBeNull();
    expect(highResult!.exceeds1090Uvt).toBe(true);
    expect(highResult!.withholdingAtSourceCop).toBeGreaterThan(0);
    expect(highResult!.taxCredit19Art254_1Cop).toBeGreaterThan(0);
    expect(highResult!.finalIncomeTaxOnDividendCop).toBeGreaterThan(0);
    expect(highResult!.netPocketDividendCop).toBeLessThan(120_000_000);
  });

  it("aplica 35% Art. 240 previo a dividendos gravados y distingue sociedad nacional (10%) y no residente (20%)", () => {
    const gravadosPreset = DIVIDEND_TAX_PRESETS[2];
    const gravadoResult = calculateDividendTaxColombia({
      taxYear: gravadosPreset.taxYear,
      recipientType: "pn_residente",
      dividendOrigin: "gravados",
      grossDividendCop: 150_000_000,
      otherTaxableIncomeCop: 75_000_000,
      foreignWithholdingPercent: 0,
    });

    expect(gravadoResult).not.toBeNull();
    expect(gravadoResult!.corporateTax35Cop).toBe(52_500_000);
    expect(gravadoResult!.netDividendAfterCorporateCop).toBe(97_500_000);
    expect(gravadoResult!.totalCombinedTaxCop).toBeGreaterThan(52_500_000);

    const sociedadResult = calculateDividendTaxColombia({
      taxYear: "2026_en_2027",
      recipientType: "sociedad_nacional",
      dividendOrigin: "no_gravados",
      grossDividendCop: 100_000_000,
      otherTaxableIncomeCop: 0,
      foreignWithholdingPercent: 0,
    });
    expect(sociedadResult!.withholdingAtSourceCop).toBe(10_000_000);

    const noResidenteResult = calculateDividendTaxColombia({
      taxYear: "2026_en_2027",
      recipientType: "no_residente",
      dividendOrigin: "no_gravados",
      grossDividendCop: 100_000_000,
      otherTaxableIncomeCop: 0,
      foreignWithholdingPercent: 0,
    });
    expect(noResidenteResult!.withholdingAtSourceCop).toBe(20_000_000);
  });

  it("acredita retención exterior hasta el impuesto colombiano Art. 254 ET y valida entradas inválidas", () => {
    const extResult = calculateDividendTaxColombia({
      taxYear: "2026_en_2027",
      recipientType: "pn_residente",
      dividendOrigin: "exterior",
      grossDividendCop: 60_000_000,
      otherTaxableIncomeCop: 80_000_000,
      foreignWithholdingPercent: 15,
      savingsAccountEaPercent: 9.5,
    });

    expect(extResult).not.toBeNull();
    expect(extResult!.withholdingAtSourceCop).toBe(9_000_000);
    expect(extResult!.foreignTaxCreditAppliedCop).toBeGreaterThan(0);
    expect(extResult!.projected12mSavingsGainCop).toBeGreaterThan(0);

    expect(
      calculateDividendTaxColombia({
        taxYear: "2026_en_2027",
        recipientType: "pn_residente",
        dividendOrigin: "no_gravados",
        grossDividendCop: 0,
        otherTaxableIncomeCop: 0,
        foreignWithholdingPercent: 0,
      }),
    ).toBeNull();
  });
});
