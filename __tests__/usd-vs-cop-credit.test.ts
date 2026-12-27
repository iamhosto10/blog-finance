import { describe, expect, it } from "vitest";
import {
  compareUsdVsCopCredit,
  USD_VS_COP_PRESETS,
} from "../lib/usdVsCopCreditHelpers";

describe("Simulador de Crédito / Leasing en Dólares vs. Pesos (lib/usdVsCopCreditHelpers)", () => {
  it("calcula punto de equilibrio de devaluación y penalización de estrés cambiario", () => {
    const preset = USD_VS_COP_PRESETS[0];
    const result = compareUsdVsCopCredit({
      loanAmountCop: preset.loanAmountCop,
      termMonths: preset.termMonths,
      copEaPercent: preset.copEaPercent,
      usdEaPercent: preset.usdEaPercent,
      initialTrmCop: 4_150,
      annualDevaluationPercent: preset.annualDevaluationPercent,
      fxConversionSpreadPercent: preset.fxConversionSpreadPercent,
      includeGmfOnUsdPayments: preset.includeGmfOnUsdPayments,
      monthlyInsuranceCop: preset.monthlyInsuranceCop,
      savingsAccountEaPercent: 10.0,
    });

    expect(result).not.toBeNull();
    expect(result!.principalUsd).toBeCloseTo(120_000_000 / 4_150, 1);
    expect(result!.yearlyBreakdown).toHaveLength(3);
    expect(result!.breakevenAnnualDevaluationPercent).not.toBeNull();
    expect(result!.breakevenAnnualDevaluationPercent!).toBeGreaterThan(5);
    expect(result!.breakevenAnnualDevaluationPercent!).toBeLessThan(9);
    expect(result!.stressUsdTotalPaidCop).toBeGreaterThan(result!.usdTotalPaidCop);
    expect(result!.usdTotalFxAndGmfCostCop).toBeGreaterThan(0);
  });

  it("hace que el crédito en pesos gane cuando la devaluación anual supera el punto de equilibrio", () => {
    const stressPreset = USD_VS_COP_PRESETS[2]; // 12% devaluación anual
    const result = compareUsdVsCopCredit({
      loanAmountCop: stressPreset.loanAmountCop,
      termMonths: stressPreset.termMonths,
      copEaPercent: stressPreset.copEaPercent,
      usdEaPercent: stressPreset.usdEaPercent,
      initialTrmCop: 4_150,
      annualDevaluationPercent: stressPreset.annualDevaluationPercent,
      fxConversionSpreadPercent: stressPreset.fxConversionSpreadPercent,
      includeGmfOnUsdPayments: stressPreset.includeGmfOnUsdPayments,
      monthlyInsuranceCop: stressPreset.monthlyInsuranceCop,
    });

    expect(result).not.toBeNull();
    expect(result!.winner).toBe("cop");
    expect(result!.usdTotalPaidCop).toBeGreaterThan(result!.copTotalPaidCop);
    expect(result!.usdLastMonthPaymentCop).toBeGreaterThan(
      result!.usdFirstMonthPaymentCop,
    );
  });

  it("devuelve null ante montos inválidos y omite 4x1000 cuando tiene cobertura natural sin GMF", () => {
    expect(
      compareUsdVsCopCredit({
        loanAmountCop: 0,
        termMonths: 36,
        copEaPercent: 16,
        usdEaPercent: 8,
        initialTrmCop: 4_150,
        annualDevaluationPercent: 5,
        fxConversionSpreadPercent: 0.5,
        includeGmfOnUsdPayments: false,
        monthlyInsuranceCop: 0,
      }),
    ).toBeNull();

    const withGmf = compareUsdVsCopCredit({
      loanAmountCop: 100_000_000,
      termMonths: 36,
      copEaPercent: 17,
      usdEaPercent: 8.5,
      initialTrmCop: 4_150,
      annualDevaluationPercent: 5,
      fxConversionSpreadPercent: 0.3,
      includeGmfOnUsdPayments: true,
      monthlyInsuranceCop: 0,
    });
    const withoutGmf = compareUsdVsCopCredit({
      loanAmountCop: 100_000_000,
      termMonths: 36,
      copEaPercent: 17,
      usdEaPercent: 8.5,
      initialTrmCop: 4_150,
      annualDevaluationPercent: 5,
      fxConversionSpreadPercent: 0.3,
      includeGmfOnUsdPayments: false,
      monthlyInsuranceCop: 0,
    });

    expect(withGmf!.usdTotalFxAndGmfCostCop).toBeGreaterThan(
      withoutGmf!.usdTotalFxAndGmfCostCop,
    );
  });
});
