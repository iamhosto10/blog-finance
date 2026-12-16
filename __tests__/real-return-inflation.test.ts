import { describe, expect, it } from "vitest";
import {
  compareRealReturnInstruments,
  computeFisherRealEaPercent,
} from "../lib/realReturnInflation";
import type { ProfitabilityRatesMap } from "../lib/profitabilityRanking";

const MOCK_RATES: Partial<ProfitabilityRatesMap> = {
  nu: [0.095],
  lulo: [0.08, 0.1],
  pibank: [0.11],
  bold: [0.1],
  global66: [0.09],
  rappi: [0.07],
  popular: [0.06],
};

describe("Comparador de Rentabilidad Real vs. Inflación (Fórmula de Fisher / IPC Colombia)", () => {
  it("aplica la fórmula exacta de Fisher y no la resta simple", () => {
    const real = computeFisherRealEaPercent(10.0, 5.2);
    // (1.10 / 1.052) - 1 = 4.5627%
    expect(real).toBeCloseTo(4.5627, 3);
    expect(real).toBeLessThan(10.0 - 5.2);
  });

  it("compara Cuenta Remunerada, CDT y FIC descontando retención, comisión, 4x1000 e inflación", () => {
    const res = compareRealReturnInstruments({
      profitability: MOCK_RATES,
      capitalCop: 20_000_000,
      months: 12,
      annualInflationPercent: 5.2,
      cdtEaPercent: 10.2,
      ficGrossEaPercent: 9.8,
      ficAdminFeePercent: 1.2,
      bankKey: "pibank",
      applyGmf4x1000: false,
    });

    expect(res).not.toBeNull();
    expect(res!.vehicles).toHaveLength(3);

    const [cuenta, cdt, fic] = res!.vehicles;
    expect(cuenta.grossEaPercent).toBe(11);
    expect(cdt.retentionRatePercent).toBe(4);
    expect(fic.adminFeeCop).toBeGreaterThan(0);
    expect(cuenta.beatsInflation).toBe(true);
    expect(cuenta.purchasingPowerFinalCop).toBeGreaterThan(20_000_000);
    expect(res!.cashIdleRealLossCop).toBeGreaterThan(900_000);
    expect(res!.winner.id).toBe("cuenta_remunerada");
  });

  it("detecta pérdida de poder adquisitivo real cuando el IPC supera la tasa neta y aplica impacto 4x1000", () => {
    const withoutGmf = compareRealReturnInstruments({
      profitability: MOCK_RATES,
      capitalCop: 10_000_000,
      months: 12,
      annualInflationPercent: 12.0,
      cdtEaPercent: 9.5,
      ficGrossEaPercent: 8.5,
      ficAdminFeePercent: 1.5,
      applyGmf4x1000: false,
    });
    const withGmf = compareRealReturnInstruments({
      profitability: MOCK_RATES,
      capitalCop: 10_000_000,
      months: 12,
      annualInflationPercent: 12.0,
      cdtEaPercent: 9.5,
      ficGrossEaPercent: 8.5,
      ficAdminFeePercent: 1.5,
      applyGmf4x1000: true,
    });

    expect(withoutGmf).not.toBeNull();
    expect(withGmf).not.toBeNull();
    expect(withoutGmf!.winner.beatsInflation).toBe(false);
    expect(withoutGmf!.winner.realFisherEaPercent).toBeLessThan(0);
    expect(withGmf!.winner.nominalNetFinalCop).toBeLessThan(
      withoutGmf!.winner.nominalNetFinalCop,
    );
    expect(withGmf!.breakevenGrossCdtEaForInflationPercent).toBeGreaterThan(
      withoutGmf!.breakevenGrossCdtEaForInflationPercent,
    );
  });
});
