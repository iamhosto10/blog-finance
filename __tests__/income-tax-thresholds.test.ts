import { describe, expect, it } from "vitest";
import {
  evaluateIncomeTaxThresholds,
  FLOW_THRESHOLD_UVT,
  INCOME_TAX_PRESETS,
  UVT_BY_TAX_YEAR,
  WEALTH_THRESHOLD_UVT,
} from "../lib/incomeTaxThresholdsHelpers";

describe("Verificador de topes para declarar renta (UVT 2025/2026)", () => {
  it("detecta correctamente cuando no se supera ningún tope en año gravable 2025", () => {
    const res = evaluateIncomeTaxThresholds({
      taxYear: "2025_en_2026",
      grossWealthCop: 120_000_000,
      grossAnnualIncomeCop: 50_000_000,
      creditCardSpendCop: 20_000_000,
      totalPurchasesCop: 30_000_000,
      bankDepositsCop: 52_000_000,
      isVatResponsible: false,
    });

    expect(res.uvtCop).toBe(UVT_BY_TAX_YEAR["2025_en_2026"].uvtCop);
    expect(res.mustFile).toBe(false);
    expect(res.triggeredCount).toBe(0);
    expect(res.nearLimitCount).toBe(0);
  });

  it("marca obligación de declarar si supera consignaciones (1.400 UVT) aunque el ingreso sea menor", () => {
    const res = evaluateIncomeTaxThresholds({
      taxYear: "2025_en_2026",
      grossWealthCop: 80_000_000,
      grossAnnualIncomeCop: 48_000_000,
      creditCardSpendCop: 15_000_000,
      totalPurchasesCop: 22_000_000,
      bankDepositsCop: 75_000_000,
      isVatResponsible: false,
    });

    expect(res.mustFile).toBe(true);
    expect(res.triggeredCount).toBe(1);
    expect(res.checks.filter((c) => c.exceeded).map((c) => c.id)).toEqual([
      "consignaciones",
    ]);
  });

  it("aplica UVT 2026 ($52.374 COP) con regla >= en ingresos y > en los demás topes", () => {
    const uvt2026 = UVT_BY_TAX_YEAR["2026_en_2027"].uvtCop;
    const exact1400Uvt = FLOW_THRESHOLD_UVT * uvt2026;
    const atLimit = evaluateIncomeTaxThresholds({
      taxYear: "2026_en_2027",
      grossWealthCop: WEALTH_THRESHOLD_UVT * uvt2026,
      grossAnnualIncomeCop: exact1400Uvt,
      creditCardSpendCop: exact1400Uvt,
      totalPurchasesCop: exact1400Uvt,
      bankDepositsCop: exact1400Uvt,
      isVatResponsible: false,
    });

    expect(atLimit.uvtCop).toBe(uvt2026);
    expect(atLimit.mustFile).toBe(true);
    expect(atLimit.checks.filter((c) => c.exceeded).map((c) => c.id)).toEqual([
      "ingresos",
    ]);
  });

  it("obliga a declarar cuando es responsable de IVA y valida todos los presets", () => {
    const vatOnly = evaluateIncomeTaxThresholds({
      taxYear: "2026_en_2027",
      grossWealthCop: 10_000_000,
      grossAnnualIncomeCop: 20_000_000,
      creditCardSpendCop: 0,
      totalPurchasesCop: 5_000_000,
      bankDepositsCop: 20_000_000,
      isVatResponsible: true,
    });

    expect(vatOnly.mustFile).toBe(true);
    expect(vatOnly.triggeredCount).toBe(1);
    expect(INCOME_TAX_PRESETS).toHaveLength(4);
  });
});
