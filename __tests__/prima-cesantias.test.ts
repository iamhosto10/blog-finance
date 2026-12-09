import { describe, expect, it } from "vitest";
import {
  AUXILIO_TRANSPORTE_2026_COP,
  calculatePrimaAndCesantias,
  PRIMA_CESANTIAS_PRESETS,
  SMMLV_2026_COP,
} from "../lib/primaAndCesantiasHelpers";

describe("Calculadora de Prima de Servicios, Cesantías e Intereses (Colombia 2026)", () => {
  it("liquida exactamente 1 SMMLV 2026 + auxilio de transporte para semestre y año completo", () => {
    const res = calculatePrimaAndCesantias({
      salaryCop: SMMLV_2026_COP,
      includeTransportAllowance: true,
      daysWorkedPrima: 180,
      daysWorkedCesantias: 360,
      accountEaPercent: 9.5,
    });

    expect(res).not.toBeNull();
    expect(res!.eligibleForTransportAllowance).toBe(true);
    expect(res!.transportAllowanceIncludedCop).toBe(AUXILIO_TRANSPORTE_2026_COP);
    expect(res!.liquidationBaseCop).toBe(2_000_000);
    expect(res!.primaServiciosCop).toBe(1_000_000);
    expect(res!.cesantiasCop).toBe(2_000_000);
    expect(res!.interesesCesantiasCop).toBe(240_000);
    expect(res!.directCashPocketCop).toBe(1_240_000);
    expect(res!.totalPrestacionesCop).toBe(3_240_000);
    expect(res!.primaSixMonthsNetGainCop).toBeGreaterThan(50_000);
    expect(res!.primaTwelveMonthsNetGainCop).toBeGreaterThan(
      res!.primaSixMonthsNetGainCop,
    );
  });

  it("excluye automáticamente el auxilio cuando el salario supera 2 SMMLV si no se fuerza", () => {
    const res = calculatePrimaAndCesantias({
      salaryCop: 5_000_000,
      variableSalaryCop: 500_000,
      daysWorkedPrima: 90,
      daysWorkedCesantias: 180,
    });

    expect(res).not.toBeNull();
    expect(res!.eligibleForTransportAllowance).toBe(false);
    expect(res!.transportAllowanceIncludedCop).toBe(0);
    expect(res!.liquidationBaseCop).toBe(5_500_000);
    expect(res!.primaServiciosCop).toBe(1_375_000);
    expect(res!.cesantiasCop).toBe(2_750_000);
    expect(res!.interesesCesantiasCop).toBe(165_000);
  });

  it("retorna null si el salario es cero o negativo y valida presets", () => {
    expect(
      calculatePrimaAndCesantias({
        salaryCop: 0,
        daysWorkedPrima: 180,
        daysWorkedCesantias: 360,
      }),
    ).toBeNull();
    expect(PRIMA_CESANTIAS_PRESETS.length).toBeGreaterThanOrEqual(4);
  });
});
