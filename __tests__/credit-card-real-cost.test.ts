import { describe, expect, it } from "vitest";
import {
  calculateCreditCardRealCost,
  CREDIT_CARD_COST_PRESETS,
} from "../lib/creditCardCostHelpers";

describe("Simulador de Costo Real de Tarjeta de Crédito vs. Avance vs. Libre Inversión", () => {
  it("muestra que el avance en efectivo cobra intereses desde el día 1 y es más caro que diferir compras o pedir libre inversión", () => {
    const preset = CREDIT_CARD_COST_PRESETS[0]; // $3M a 18 cuotas
    const result = calculateCreditCardRealCost({
      ...preset,
      savingsAccountEaPercent: 9.5,
    });

    expect(result).not.toBeNull();
    expect(result!.advanceDayOneInterestCop).toBeGreaterThan(0);
    expect(result!.cashAdvance.totalPaidCop).toBeGreaterThan(
      result!.cardInstallments.totalPaidCop,
    );
    expect(result!.cardInstallments.totalPaidCop).toBeGreaterThan(
      result!.personalLoan.totalPaidCop,
    );
    expect(result!.savingsVsCardInstallmentsWithLoanCop).toBeGreaterThan(0);
    expect(result!.savingsVsCashAdvanceWithLoanCop).toBeGreaterThan(
      result!.savingsVsCardInstallmentsWithLoanCop,
    );
  });

  it("refleja una TEA todo incluido superior a la tasa nominal por cuota de manejo y seguro mensual", () => {
    const preset = CREDIT_CARD_COST_PRESETS[1]; // Avance $2M a 12 cuotas
    const result = calculateCreditCardRealCost(preset);

    expect(result).not.toBeNull();
    expect(result!.nearOrAboveUsury).toBe(true);
    expect(result!.cardInstallments.allInEffectiveEaPercent).toBeGreaterThan(
      preset.cardEaPercent,
    );
    expect(result!.cashAdvance.allInEffectiveEaPercent).toBeGreaterThan(
      result!.cardInstallments.allInEffectiveEaPercent,
    );
    expect(result!.oneShot.totalInterestCop).toBe(0);
  });

  it("calcula el tiempo y ganancia de ahorrar primero en cuenta remunerada y devuelve null para montos inválidos", () => {
    const preset = CREDIT_CARD_COST_PRESETS[3];
    const result = calculateCreditCardRealCost({
      ...preset,
      savingsAccountEaPercent: 10.0,
    });

    expect(result).not.toBeNull();
    expect(result!.saveFirstMonthsNeeded).toBeGreaterThan(0);
    expect(result!.saveFirstMonthsNeeded).toBeLessThanOrEqual(preset.termMonths);
    expect(result!.saveFirstEarnedInterestCop).toBeGreaterThan(0);

    expect(
      calculateCreditCardRealCost({
        ...preset,
        amountCop: 0,
      }),
    ).toBeNull();
  });
});
