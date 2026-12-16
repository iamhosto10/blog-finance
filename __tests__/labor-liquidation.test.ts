import { describe, expect, it } from "vitest";
import {
  calculateLaborLiquidation,
  TEN_SMMLV_2026_COP,
} from "../lib/laborLiquidationHelpers";
import { SMMLV_2026_COP } from "../lib/primaAndCesantiasHelpers";

describe("Simulador de Liquidación Laboral Colombia (CST 2026)", () => {
  it("calcula indemnización Art. 64 CST para salario < 10 SMMLV en contrato indefinido (30 + 20 días/año)", () => {
    const result = calculateLaborLiquidation({
      salaryCop: 3_000_000,
      includeTransportAllowance: true,
      contractType: "indefinido",
      terminationReason: "sin_justa_causa",
      daysWorkedTotal: 1080, // 3 años => 30 + 2*20 = 70 días
      pendingSalaryDays: 15,
      daysWorkedPrima: 180,
      daysWorkedCesantias: 360,
      daysWorkedVacation: 360,
      accountEaPercent: 9.5,
    });

    expect(result).not.toBeNull();
    expect(result!.isHighSalaryTier).toBe(false);
    expect(result!.indemnityDays).toBe(70);
    expect(result!.indemnityCop).toBe(7_000_000);
    // Vacaciones se liquidan sin auxilio de transporte: 3.000.000 * 360 / 720 = 1.500.000
    expect(result!.vacacionesCop).toBe(1_500_000);
    // Prima y cesantías sí incluyen auxilio de transporte ($3.249.095)
    expect(result!.cesantiasCop).toBe(3_249_095);
    expect(result!.primaServiciosCop).toBe(1_624_548);
    expect(result!.sixMonthsNetGainCop).toBeGreaterThan(0);
    expect(result!.mayApplyArt4013Withholding).toBe(false);
  });

  it("aplica escala reducida de 20 + 15 días/año y alerta Art. 401-3 ET cuando salario >= 10 SMMLV", () => {
    const result = calculateLaborLiquidation({
      salaryCop: 18_000_000,
      includeTransportAllowance: false,
      contractType: "indefinido",
      terminationReason: "sin_justa_causa",
      daysWorkedTotal: 1800, // 5 años => 20 + 4*15 = 80 días
      pendingSalaryDays: 0,
      daysWorkedPrima: 90,
      daysWorkedCesantias: 180,
      daysWorkedVacation: 180,
    });

    expect(result).not.toBeNull();
    expect(18_000_000).toBeGreaterThanOrEqual(TEN_SMMLV_2026_COP);
    expect(result!.isHighSalaryTier).toBe(true);
    expect(result!.indemnityDays).toBe(80);
    expect(result!.indemnityCop).toBe(48_000_000);
    expect(result!.mayApplyArt4013Withholding).toBe(true);
  });

  it("liquida días restantes en contrato a término fijo y cero indemnización en renuncia voluntaria", () => {
    const fixedTermination = calculateLaborLiquidation({
      salaryCop: 4_500_000,
      includeTransportAllowance: false,
      contractType: "fijo",
      terminationReason: "sin_justa_causa",
      daysWorkedTotal: 270,
      remainingFixedDays: 90,
      pendingSalaryDays: 10,
      daysWorkedPrima: 90,
      daysWorkedCesantias: 270,
      daysWorkedVacation: 270,
    });

    expect(fixedTermination!.indemnityDays).toBe(90);
    expect(fixedTermination!.indemnityCop).toBe(13_500_000);

    const resignation = calculateLaborLiquidation({
      salaryCop: SMMLV_2026_COP,
      includeTransportAllowance: true,
      contractType: "indefinido",
      terminationReason: "renuncia",
      daysWorkedTotal: 720,
      pendingSalaryDays: 15,
      daysWorkedPrima: 90,
      daysWorkedCesantias: 180,
      daysWorkedVacation: 180,
    });

    expect(resignation!.indemnityCop).toBe(0);
    expect(resignation!.indemnityDays).toBe(0);
    expect(resignation!.totalLiquidationCop).toBe(
      resignation!.totalPrestacionesYSalarioCop,
    );
  });
});
