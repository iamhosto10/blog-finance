import { describe, expect, it } from "vitest";
import {
  compareFactoringVsCredit,
  FACTORING_VS_CREDIT_PRESETS,
} from "../lib/factoringVsCreditHelpers";

describe("Simulador de Factoring vs. Crédito Rotativo / Liquidez PYME", () => {
  it("calcula anticipo, reserva, comisiones con IVA, GMF y TEA real del factoring frente al rotativo", () => {
    const preset = FACTORING_VS_CREDIT_PRESETS[0];
    const result = compareFactoringVsCredit({
      ...preset,
      savingsAccountEaPercent: 9.5,
    });

    expect(result.advanceGrossCop).toBe(42_500_000);
    expect(result.reserveHeldCop).toBe(7_500_000);
    expect(result.factoringOperativeFeeCop).toBe(300_000);
    expect(result.factoringFeeIvaCop).toBe(57_000);
    expect(result.factoringNetCashTodayCop).toBeGreaterThan(40_000_000);
    expect(result.factoringEffectiveEaPercent).toBeGreaterThan(
      result.rotativoEffectiveEaPercent,
    );
    expect(result.winnerDebtOption).toBe("rotativo");
    expect(result.breakevenFactoringMonthlyRatePercent).not.toBeNull();
    expect(result.termComparison).toHaveLength(4);
  });

  it("identifica cuando el factoring preferencial supera al crédito rotativo y mide el ROI comercial", () => {
    const result = compareFactoringVsCredit({
      invoiceAmountCop: 120_000_000,
      daysToMaturity: 90,
      factoringMonthlyRatePercent: 1.15,
      factoringAdvancePercent: 90,
      factoringFeePercent: 0.25,
      includeIvaOnFactoringFee: true,
      includeGmf: true,
      rotativoEaPercent: 24.0,
      rotativoMonthlyAdminCop: 60_000,
      savingsAccountEaPercent: 9.5,
      commercialOpportunityPercent: 6.0,
    });

    expect(result.winnerDebtOption).toBe("factoring");
    expect(result.savingsBetweenDebtOptionsCop).toBeGreaterThan(0);
    expect(result.commercialGrossGainCop).toBeGreaterThan(
      result.factoringTotalCostCop,
    );
    expect(result.commercialNetBenefitCop).toBeGreaterThan(0);
  });

  it("calcula el costo de oportunidad neto de usar caja propia en cuenta EA tras retención del 7%", () => {
    const lowEa = compareFactoringVsCredit({
      ...FACTORING_VS_CREDIT_PRESETS[1],
      savingsAccountEaPercent: 5.0,
    });
    const highEa = compareFactoringVsCredit({
      ...FACTORING_VS_CREDIT_PRESETS[1],
      savingsAccountEaPercent: 12.0,
    });

    expect(highEa.ownCashNetOpportunityCostCop).toBeGreaterThan(
      lowEa.ownCashNetOpportunityCostCop,
    );
    expect(highEa.ownCashTotalEconomicCostCop).toBeLessThan(
      highEa.factoringTotalCostCop,
    );
  });
});
