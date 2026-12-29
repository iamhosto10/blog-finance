import { describe, expect, it } from "vitest";
import {
  calculateRentIncreaseIpc,
  RENT_INCREASE_IPC_PRESETS,
} from "../lib/rentIncreaseIpcHelpers";

describe("Calculadora de Incremento de Arriendo con IPC (Ley 820 de 2003)", () => {
  it("calcula el incremento legal máximo por IPC DANE, ahorro negociado y proyección a 3 años", () => {
    const preset = RENT_INCREASE_IPC_PRESETS[0];
    const result = calculateRentIncreaseIpc({
      ...preset,
      savingsAccountEaPercent: 10.0,
    });

    expect(result.isEligibleBy12Months).toBe(true);
    expect(result.legalMaxMonthlyRentCop).toBe(2_314_400);
    expect(result.legalMonthlyIncreaseCop).toBe(114_400);
    expect(result.isProposalOverLegalLimit).toBe(false);
    expect(result.negotiatedMonthlyRentCop).toBe(2_288_000);
    expect(result.negotiatedAnnualSavingsVsLegalCop).toBe(316_800);
    expect(result.savingsAccount12mBalanceCop).toBeGreaterThan(316_800);
    expect(result.yearlyProjection).toHaveLength(3);
  });

  it("detecta cobros por encima del IPC legal o antes de cumplir 12 meses de contrato", () => {
    const overIpc = calculateRentIncreaseIpc({
      ...RENT_INCREASE_IPC_PRESETS[1],
      savingsAccountEaPercent: 9.5,
    });

    expect(overIpc.isProposalOverLegalLimit).toBe(true);
    expect(overIpc.excessOverLegalMonthlyCop).toBeGreaterThan(90_000);
    expect(overIpc.excessOverLegalAnnualCop).toBeGreaterThan(1_000_000);

    const earlyIncrease = calculateRentIncreaseIpc({
      ...RENT_INCREASE_IPC_PRESETS[0],
      monthsSinceLastIncrease: 9,
      proposedIncreasePercent: 5.2,
    });
    expect(earlyIncrease.isEligibleBy12Months).toBe(false);
    expect(earlyIncrease.isProposalOverLegalLimit).toBe(true);
    expect(earlyIncrease.excessOverLegalMonthlyCop).toBe(114_400);
  });

  it("aplica el tope del 1% del valor comercial (Art. 18 Ley 820) y calcula el punto de equilibrio de mudanza", () => {
    const capped = calculateRentIncreaseIpc({
      ...RENT_INCREASE_IPC_PRESETS[2],
      savingsAccountEaPercent: 9.5,
    });

    expect(capped.commercialCapMonthlyCop).toBe(3_200_000);
    expect(capped.cappedByCommercialLimit).toBe(true);
    expect(capped.legalMaxMonthlyRentCop).toBe(3_200_000);
    expect(capped.effectiveLegalIncreasePercent).toBeLessThan(
      capped.ipcAnnualPercent,
    );

    const move = calculateRentIncreaseIpc({
      ...RENT_INCREASE_IPC_PRESETS[3],
      savingsAccountEaPercent: 9.5,
    });
    expect(move.movingBreakevenMonths).not.toBeNull();
    expect(move.movingBreakevenMonths!).toBeLessThan(12);
    expect(move.moveNet12MonthSavingsCop).toBeGreaterThan(0);
  });
});
