import { describe, expect, it } from "vitest";
import {
  calculateDebtConsolidation,
  DEBT_CONSOLIDATION_PRESETS,
} from "../lib/debtConsolidationHelpers";

describe("Simulador de Compra de Cartera y Unificación de Deudas", () => {
  it("calcula ahorro neto real, flujo mensual liberado y aceleración al reinvertir el flujo", () => {
    const preset = DEBT_CONSOLIDATION_PRESETS[0];
    const result = calculateDebtConsolidation({
      debts: preset.debts,
      newEaPercent: preset.newEaPercent,
      newTermMonths: preset.newTermMonths,
      newMonthlyInsuranceOrFeeCop: preset.newMonthlyInsuranceOrFeeCop,
      oneTimeOriginationOrGmfCostCop: preset.oneTimeOriginationOrGmfCostCop,
    });

    expect(result).not.toBeNull();
    expect(result!.debtCount).toBe(3);
    expect(result!.totalDebtCop).toBe(18_000_000);
    expect(result!.currentMonthlyFeesCop).toBe(80_000);
    expect(result!.weightedCurrentEaPercent).toBeGreaterThan(27);
    expect(result!.netTotalSavingsCop).toBeGreaterThan(1_500_000);
    expect(result!.monthlyCashflowFreedCop).toBeGreaterThan(100_000);
    expect(result!.accelerated.enabled).toBe(true);
    expect(result!.accelerated.monthsToPayoff).toBeLessThan(
      result!.consolidated.termMonths,
    );
    expect(result!.accelerated.netSavingsVsCurrentCop).toBeGreaterThan(
      result!.netTotalSavingsCop,
    );
    expect(result!.breakevenNewEaPercent).not.toBeNull();
    expect(result!.breakevenNewEaPercent!).toBeGreaterThan(
      preset.newEaPercent,
    );
    expect(result!.verdict).toBe("consolidar_y_acelerar");
  });

  it("detecta la trampa de alargar el plazo (cuota más baja pero más intereses totales)", () => {
    const trapPreset = DEBT_CONSOLIDATION_PRESETS[3];
    const result = calculateDebtConsolidation({
      debts: trapPreset.debts,
      newEaPercent: trapPreset.newEaPercent,
      newTermMonths: trapPreset.newTermMonths,
      newMonthlyInsuranceOrFeeCop: trapPreset.newMonthlyInsuranceOrFeeCop,
      oneTimeOriginationOrGmfCostCop: trapPreset.oneTimeOriginationOrGmfCostCop,
    });

    expect(result).not.toBeNull();
    expect(result!.monthlyCashflowFreedCop).toBeGreaterThan(0);
    expect(result!.netTotalSavingsCop).toBeLessThan(0);
    expect(result!.extendedTermTrapWarning).toBe(true);
    expect(result!.verdict).toBe("no_conviene_alargar_plazo");
  });

  it("compara también el método Avalancha sin cambiar de banco y rechaza entradas inválidas", () => {
    const invalid = calculateDebtConsolidation({
      debts: [],
      newEaPercent: 15,
      newTermMonths: 24,
    });
    expect(invalid).toBeNull();

    const preset = DEBT_CONSOLIDATION_PRESETS[1];
    const result = calculateDebtConsolidation({
      debts: preset.debts,
      newEaPercent: preset.newEaPercent,
      newTermMonths: preset.newTermMonths,
      newMonthlyInsuranceOrFeeCop: preset.newMonthlyInsuranceOrFeeCop,
      oneTimeOriginationOrGmfCostCop: preset.oneTimeOriginationOrGmfCostCop,
    });

    expect(result).not.toBeNull();
    expect(result!.avalancheWithoutBankSwitch.monthsToPayoff).toBeLessThanOrEqual(
      result!.currentMonthsToPayoff,
    );
    expect(result!.avalancheWithoutBankSwitch.totalInterestCop).toBeLessThanOrEqual(
      result!.currentTotalInterestCop,
    );
  });
});
