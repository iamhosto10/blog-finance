import { describe, expect, it } from "vitest";
import {
  calculateRentalPropertyInvestment,
  RENTAL_PROPERTY_PRESETS,
} from "../lib/rentalPropertyHelpers";

describe("Simulador de Inversión en Inmueble (Arriendo Tradicional vs. Renta Corta vs. Cuenta EA)", () => {
  it("calcula Cap Rate bruto y neto, flujo de caja año 1 y ocupación de equilibrio", () => {
    const preset = RENTAL_PROPERTY_PRESETS[0];
    const result = calculateRentalPropertyInvestment({
      ...preset.input,
      savingsAccountEaPercent: 9.5,
      cdtEaPercent: 10.2,
    });

    expect(result.traditionalInitialCashCop).toBeGreaterThan(84_000_000);
    expect(result.shortTermInitialCashCop).toBeGreaterThan(
      result.traditionalInitialCashCop,
    );
    expect(result.traditional.grossCapRatePercent).toBeGreaterThan(
      result.traditional.netCapRatePercent,
    );
    expect(result.breakevenShortTermOccupancyPercent).not.toBeNull();
    expect(result.breakevenShortTermOccupancyPercent!).toBeGreaterThan(20);
    expect(result.breakevenShortTermOccupancyPercent!).toBeLessThan(90);
    expect(result.yearlySeries).toHaveLength(preset.input.horizonYears);
  });

  it("identifica cuándo la renta corta turística supera al arriendo tradicional y cuándo gana la Cuenta EA", () => {
    const touristic = RENTAL_PROPERTY_PRESETS.find(
      (p) => p.id === "suite-turistica-65",
    )!;
    const touristicRes = calculateRentalPropertyInvestment({
      ...touristic.input,
      savingsAccountEaPercent: 9.5,
      cdtEaPercent: 10.0,
    });
    expect(touristicRes.shortTerm.netMonthlyCashFlowYear1Cop).toBeGreaterThan(
      touristicRes.traditional.netMonthlyCashFlowYear1Cop,
    );
    expect(touristicRes.winner).toBe("short_term");

    const expensiveCredit = RENTAL_PROPERTY_PRESETS.find(
      (p) => p.id === "credito-caro-vs-ea",
    )!;
    const expensiveRes = calculateRentalPropertyInvestment({
      ...expensiveCredit.input,
      annualAppreciationPercent: 2.0,
      savingsAccountEaPercent: 11.0,
      cdtEaPercent: 11.5,
    });
    expect(["savings_ea", "cdt"]).toContain(expensiveRes.winner);
  });

  it("soporta compra 100% de contado sin cuota hipotecaria", () => {
    const cashPreset = RENTAL_PROPERTY_PRESETS.find(
      (p) => p.id === "apto-contado",
    )!;
    const res = calculateRentalPropertyInvestment({
      ...cashPreset.input,
      savingsAccountEaPercent: 9.5,
      cdtEaPercent: 10.2,
    });

    expect(res.loanAmountCop).toBe(0);
    expect(res.monthlyMortgageCop).toBe(0);
    expect(res.traditional.remainingMortgageCop).toBe(0);
    expect(res.traditional.netMonthlyCashFlowYear1Cop).toBeGreaterThan(0);
  });
});
