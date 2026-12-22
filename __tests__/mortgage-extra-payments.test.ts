import { describe, expect, it } from "vitest";
import {
  calculateMortgageExtraPayments,
  MORTGAGE_EXTRA_PRESETS,
} from "../lib/mortgageExtraPaymentHelpers";

describe("Calculadora de Abonos Extra a Hipoteca / Leasing (Pesos y UVR)", () => {
  it("ahorra más intereses, seguros y años al reducir plazo que al reducir cuota en Pesos", () => {
    const preset = MORTGAGE_EXTRA_PRESETS[0];
    const result = calculateMortgageExtraPayments({
      modality: preset.modality,
      loanAmountCop: preset.loanAmountCop,
      remainingYears: preset.remainingYears,
      annualRatePercent: preset.annualRatePercent,
      annualInflationPercent: preset.annualInflationPercent,
      monthlyInsuranceCop: preset.monthlyInsuranceCop,
      extraMonthlyCop: preset.extraMonthlyCop,
      annualExtraCop: preset.annualExtraCop,
      savingsAccountEaPercent: 9.5,
    });

    expect(result).not.toBeNull();
    expect(result!.reduceTerm.months).toBeLessThan(result!.originalMonths);
    expect(result!.reduceTerm.monthsSaved).toBeGreaterThan(40);
    expect(result!.reduceTerm.insuranceSavedCop).toBe(
      result!.reduceTerm.monthsSaved * preset.monthlyInsuranceCop,
    );
    expect(result!.reduceTerm.interestSavedCop).toBeGreaterThan(
      result!.reduceInstallment.interestSavedCop,
    );
    expect(result!.reduceInstallment.month36BaseInstallmentCop).toBeLessThan(
      result!.base.firstMonthTotalCop,
    );
    expect(result!.opportunityComparison.betterToPrepayDebt).toBe(true);
  });

  it("simula correctamente abonos en UVR con ajuste mensual de inflación (IPC)", () => {
    const uvrPreset = MORTGAGE_EXTRA_PRESETS[2];
    const result = calculateMortgageExtraPayments({
      modality: uvrPreset.modality,
      loanAmountCop: uvrPreset.loanAmountCop,
      remainingYears: uvrPreset.remainingYears,
      annualRatePercent: uvrPreset.annualRatePercent,
      annualInflationPercent: uvrPreset.annualInflationPercent,
      monthlyInsuranceCop: uvrPreset.monthlyInsuranceCop,
      extraMonthlyCop: uvrPreset.extraMonthlyCop,
      annualExtraCop: uvrPreset.annualExtraCop,
      savingsAccountEaPercent: 9.25,
    });

    expect(result).not.toBeNull();
    expect(result!.modality).toBe("uvr");
    expect(result!.effectiveDebtEaPercent).toBeGreaterThan(11);
    expect(result!.base.finalMonthTotalCop).toBeGreaterThan(
      result!.base.firstMonthTotalCop,
    );
    expect(result!.reduceTerm.monthsSaved).toBeGreaterThan(48);
    expect(result!.reduceTerm.totalSavingsCop).toBeGreaterThan(40_000_000);
  });

  it("identifica cuando invertir en cuenta EA neta supera abonar a una tasa subsidiada y valida entradas", () => {
    const subsidized = calculateMortgageExtraPayments({
      modality: "pesos",
      loanAmountCop: 120_000_000,
      remainingYears: 15,
      annualRatePercent: 7.0,
      monthlyInsuranceCop: 0,
      extraMonthlyCop: 400_000,
      annualExtraCop: 0,
      savingsAccountEaPercent: 11.0,
    });

    expect(subsidized).not.toBeNull();
    expect(subsidized!.savingsAccountNetEaPercent).toBeCloseTo(10.23, 2);
    expect(subsidized!.opportunityComparison.betterToPrepayDebt).toBe(false);
    expect(subsidized!.opportunityComparison.netAdvantagePrepayingCop).toBeLessThan(0);

    expect(
      calculateMortgageExtraPayments({
        modality: "pesos",
        loanAmountCop: 0,
        remainingYears: 10,
        annualRatePercent: 11,
        extraMonthlyCop: 100_000,
      }),
    ).toBeNull();
  });
});
