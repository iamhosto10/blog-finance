import { describe, expect, it } from "vitest";
import {
  compareVehicleLeasingVsRenting,
  VEHICLE_LEASING_RENTING_PRESETS,
} from "../lib/vehicleLeasingRentingHelpers";

describe("compareVehicleLeasingVsRenting", () => {
  it("compara las 4 opciones para persona natural sin escudo fiscal e incluye costo de oportunidad en cuenta EA", () => {
    const preset = VEHICLE_LEASING_RENTING_PRESETS[0];
    const result = compareVehicleLeasingVsRenting({
      ...preset.input,
      savingsAccountEaPercent: 9.5,
    });

    expect(result.options).toHaveLength(4);
    expect(result.residualValueCop).toBeGreaterThan(70_000_000);

    const contado = result.options.find((o) => o.id === "contado")!;
    const renting = result.options.find((o) => o.id === "renting")!;

    expect(contado.taxShieldSavingsCop).toBe(0);
    expect(contado.opportunityCostCop).toBeGreaterThan(30_000_000);
    expect(renting.initialOutflowCop).toBe(0);
    expect(renting.residualValueCop).toBe(0);
    expect(renting.keepsVehicle).toBe(false);
    expect(contado.keepsVehicle).toBe(true);
  });

  it("aplica escudo fiscal del 35% para empresa SAS reduciendo el costo neto del renting y leasing", () => {
    const sasPreset = VEHICLE_LEASING_RENTING_PRESETS[1];
    const withTaxShield = compareVehicleLeasingVsRenting({
      ...sasPreset.input,
      savingsAccountEaPercent: 10.0,
    });
    const withoutTaxShield = compareVehicleLeasingVsRenting({
      ...sasPreset.input,
      taxProfile: "persona_natural",
      incomeTaxRatePercent: 0,
      savingsAccountEaPercent: 10.0,
    });

    const rentingWithShield = withTaxShield.options.find((o) => o.id === "renting")!;
    const rentingWithoutShield = withoutTaxShield.options.find(
      (o) => o.id === "renting",
    )!;

    expect(rentingWithShield.taxShieldSavingsCop).toBeGreaterThan(50_000_000);
    expect(rentingWithShield.netCashCostCop).toBeLessThan(
      rentingWithoutShield.netCashCostCop,
    );
    expect(withTaxShield.bestEconomicOption).toBeDefined();
  });

  it("calcula el canon de leasing financiero menor cuando la opción de compra final es mayor", () => {
    const base = VEHICLE_LEASING_RENTING_PRESETS[0].input;
    const lowOption = compareVehicleLeasingVsRenting({
      ...base,
      leasingOptionPercent: 1,
    });
    const highOption = compareVehicleLeasingVsRenting({
      ...base,
      leasingOptionPercent: 20,
    });

    const leasingLow = lowOption.options.find((o) => o.id === "leasing")!;
    const leasingHigh = highOption.options.find((o) => o.id === "leasing")!;

    expect(leasingHigh.monthlyPaymentCop).toBeLessThan(
      leasingLow.monthlyPaymentCop,
    );
    expect(leasingHigh.finalOptionOutflowCop).toBeGreaterThan(
      leasingLow.finalOptionOutflowCop,
    );
  });
});
