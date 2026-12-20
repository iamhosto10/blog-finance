import { describe, expect, it } from "vitest";
import {
  calculateVehiclePurchase,
  estimateColombiaVehicleTaxRatePercent,
  VEHICLE_PURCHASE_PRESETS,
} from "../lib/vehiclePurchaseHelpers";

describe("Simulador de compra de vehículo en Colombia", () => {
  it("calcula cuota, intereses, SOAT, impuesto, depreciación y ventaja de contado con tasa comercial", () => {
    const preset = VEHICLE_PURCHASE_PRESETS[0]; // Carro nuevo $68M @ 16,5% EA
    const res = calculateVehiclePurchase({
      ...preset,
      opportunityEaPercent: 9.5,
    });

    expect(res).not.toBeNull();
    expect(res!.downPaymentCop).toBe(13_600_000);
    expect(res!.financedAmountCop).toBe(54_400_000);
    expect(res!.monthlyLoanPaymentCop).toBeGreaterThan(1_250_000);
    expect(res!.totalLoanInterestInHorizonCop).toBeGreaterThan(20_000_000);
    expect(res!.annualTaxCop).toBe(1_700_000); // 2.5% de $68M
    expect(res!.estimatedResaleValueCop).toBeLessThan(68_000_000);
    expect(res!.preferredPaymentMode).toBe("contado");
    expect(res!.creditVsCashDifferenceCop).toBeLessThan(0);
    expect(res!.opportunityPortfolioIfNotBoughtCop).toBeGreaterThan(
      res!.cashTotalOutflowCop * 0.8,
    );
  });

  it("muestra ventaja de financiar e invertir el capital cuando la tasa promocional es menor a la cuenta EA neta", () => {
    const promo = VEHICLE_PURCHASE_PRESETS[3]; // 6,5% EA
    const res = calculateVehiclePurchase({
      ...promo,
      creditLifeInsuranceMonthlyCop: 0,
      opportunityEaPercent: 11.0, // ~10,23% neto > 6,5% EA
    });

    expect(res).not.toBeNull();
    expect(res!.preferredPaymentMode).toBe("credito_invertido");
    expect(res!.creditVsCashDifferenceCop).toBeGreaterThan(0);
    expect(res!.creditAdjustedEconomicCostCop).toBeLessThan(
      res!.cashNetEconomicCostCop,
    );
  });

  it("estima correctamente tarifas de impuesto vehicular y maneja entradas inválidas", () => {
    expect(estimateColombiaVehicleTaxRatePercent(11_000_000, "moto", true)).toBe(0);
    expect(estimateColombiaVehicleTaxRatePercent(45_000_000, "carro")).toBe(1.5);
    expect(estimateColombiaVehicleTaxRatePercent(85_000_000, "carro")).toBe(2.5);
    expect(estimateColombiaVehicleTaxRatePercent(160_000_000, "carro")).toBe(3.5);

    expect(
      calculateVehiclePurchase({
        ...VEHICLE_PURCHASE_PRESETS[0],
        vehiclePriceCop: 0,
      }),
    ).toBeNull();
  });
});
