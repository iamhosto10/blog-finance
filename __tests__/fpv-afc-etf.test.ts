import { describe, expect, it } from "vitest";
import {
  calculateFpvAfcVsEtf,
  FPV_AFC_ETF_PRESETS,
} from "../lib/fpvAfcEtfHelpers";

describe("Calculadora FPV vs. Cuenta AFC vs. ETF Directo (Ley 2277)", () => {
  it("calcula el ahorro en retención Art. 383 y favorece AFC/FPV en horizonte corto con destino vivienda", () => {
    const preset = FPV_AFC_ETF_PRESETS[0]; // Salario $10M, 5 años, vivienda
    const result = calculateFpvAfcVsEtf({
      ...preset,
      savingsAccountEaPercent: 9.5,
    });

    expect(result).not.toBeNull();
    expect(result!.monthlyTaxSavingCop).toBeGreaterThan(0);
    expect(result!.taxCapSaturated).toBe(false);
    expect(result!.afc.netFinalValueCop).toBeGreaterThan(
      result!.etfDirect.netFinalValueCop,
    );
    expect(result!.winnerVehicle).not.toBe("etf_directo");
  });

  it("detecta saturación del tope global 1.340 UVT / 40% en salarios altos y favorece ETF de baja comisión", () => {
    const preset = FPV_AFC_ETF_PRESETS[2]; // Integral $25M con deducciones previas
    const result = calculateFpvAfcVsEtf({
      ...preset,
      savingsAccountEaPercent: 9.5,
    });

    expect(result).not.toBeNull();
    expect(result!.taxCapSaturated).toBe(true);
    expect(result!.monthlyTaxSavingCop).toBe(0);
    expect(result!.winnerVehicle).toBe("etf_directo");
    expect(result!.etfDirect.netFinalValueCop).toBeGreaterThan(
      result!.fpv.netFinalValueCop,
    );
  });

  it("penaliza el retiro anticipado sin requisito en FPV/AFC con retención contingente y devuelve null si el ingreso es inválido", () => {
    const earlyPreset = FPV_AFC_ETF_PRESETS[3];
    const result = calculateFpvAfcVsEtf(earlyPreset);

    expect(result).not.toBeNull();
    expect(result!.fpv.exitTaxOrContingencyCop).toBeGreaterThan(0);
    expect(result!.afc.exitTaxOrContingencyCop).toBeGreaterThan(0);
    expect(result!.winnerVehicle).toBe("etf_directo");

    expect(
      calculateFpvAfcVsEtf({
        ...earlyPreset,
        monthlyGrossIncomeCop: 0,
      }),
    ).toBeNull();
  });
});
