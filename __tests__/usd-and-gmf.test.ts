import { describe, expect, it } from "vitest";
import { compareUsdPurchaseCosts } from "../lib/usdPurchaseComparison";
import {
  calculateGmfBreakeven,
  calculateGmfExemption,
  DEFAULT_UVT_2026,
  EXEMPT_UVT_LIMIT,
} from "../lib/gmf4x1000Helpers";

describe("Comparador de sobrecosto en compras USD frente a TRM", () => {
  it("retorna null cuando el monto en USD o la TRM son inválidos", () => {
    expect(
      compareUsdPurchaseCosts({
        usdAmount: 0,
        trmCop: 4200,
        bankSpreadPercent: 2.5,
        intlFeePercent: 1.5,
      }),
    ).toBeNull();

    expect(
      compareUsdPurchaseCosts({
        usdAmount: 100,
        trmCop: 0,
        bankSpreadPercent: 2.5,
        intlFeePercent: 1.5,
      }),
    ).toBeNull();
  });

  it("calcula el sobrecosto de tarjeta tradicional y el ahorro anual en suscripciones", () => {
    const result = compareUsdPurchaseCosts({
      usdAmount: 100,
      trmCop: 4_000,
      bankSpreadPercent: 2.5,
      intlFeePercent: 1.5,
      multicurrencySpreadPercent: 0.7,
      multicurrencyFeePercent: 0,
      monthlyRecurring: true,
    });

    expect(result).not.toBeNull();
    expect(result?.trmBaseCop).toBe(400_000);
    // 4000 * 1.025 = 4100 * 100 = 410,000 + 1.5% (6,150) = 416,150
    expect(result?.traditionalCard.totalCop).toBe(416_150);
    expect(result?.traditionalCard.extraCostCop).toBe(16_150);
    // 4000 * 1.007 = 4028 * 100 = 402,800
    expect(result?.multicurrencyOption.totalCop).toBe(402_800);
    expect(result?.savingsPerPurchaseCop).toBe(13_350);
    expect(result?.annualSavingsCop).toBe(13_350 * 12);
    expect(result?.winner).toBe("multicurrency");
  });

  it("refleja el sobrecosto elevado de aceptar DCC (pagar en COP afuera)", () => {
    const dcc = compareUsdPurchaseCosts({
      usdAmount: 500,
      trmCop: 4_200,
      bankSpreadPercent: 6.0,
      intlFeePercent: 0,
      monthlyRecurring: false,
    });

    expect(dcc).not.toBeNull();
    expect(dcc?.trmBaseCop).toBe(2_100_000);
    expect(dcc?.traditionalCard.extraPercent).toBeCloseTo(6.0, 1);
    expect(dcc?.savingsPerPurchaseCop).toBeGreaterThan(100_000);
  });
});

describe("Calculadora de exención 4x1000 (350 UVT) y punto de equilibrio", () => {
  it("calcula el tope exacto de 350 UVT en 2026 y cobra solo sobre el excedente", () => {
    const expectedCap = EXEMPT_UVT_LIMIT * DEFAULT_UVT_2026; // 18,330,900
    expect(expectedCap).toBe(18_330_900);

    const underCap = calculateGmfExemption({
      monthlyMovementsCop: 10_000_000,
      uvtValueCop: DEFAULT_UVT_2026,
      isMarkedExempt: true,
    });
    expect(underCap?.gmfToPayMonthlyCop).toBe(0);
    expect(underCap?.gmfSavedMonthlyCop).toBe(40_000);
    expect(underCap?.remainingExemptCop).toBe(8_330_900);
    expect(underCap?.exceedsCap).toBe(false);

    const overCap = calculateGmfExemption({
      monthlyMovementsCop: 28_330_900,
      uvtValueCop: DEFAULT_UVT_2026,
      isMarkedExempt: true,
    });
    expect(overCap?.taxableAmountCop).toBe(10_000_000);
    expect(overCap?.gmfToPayMonthlyCop).toBe(40_000);
    expect(overCap?.exceedsCap).toBe(true);
  });

  it("cobra 4x1000 sobre todo el movimiento si la cuenta no está marcada exenta", () => {
    const nonExempt = calculateGmfExemption({
      monthlyMovementsCop: 10_000_000,
      uvtValueCop: DEFAULT_UVT_2026,
      isMarkedExempt: false,
    });

    expect(nonExempt?.exemptAmountUsedCop).toBe(0);
    expect(nonExempt?.taxableAmountCop).toBe(10_000_000);
    expect(nonExempt?.gmfToPayMonthlyCop).toBe(40_000);
    expect(nonExempt?.gmfToPayAnnualCop).toBe(480_000);
    expect(nonExempt?.gmfSavedMonthlyCop).toBe(0);
  });

  it("calcula días de equilibrio realistas al trasladar capital entre cuentas EA", () => {
    const oneWay = calculateGmfBreakeven({
      capitalCop: 10_000_000,
      currentEaPercent: 0.5,
      targetEaPercent: 10.5,
      horizonDays: 90,
      payGmfOnExitToo: false,
    });

    expect(oneWay).not.toBeNull();
    expect(oneWay?.gmfDragCop).toBe(40_000);
    expect(oneWay?.breakevenDays).not.toBeNull();
    expect(oneWay!.breakevenDays!).toBeGreaterThanOrEqual(14);
    expect(oneWay!.breakevenDays!).toBeLessThanOrEqual(22);
    expect(oneWay?.worthMovingAtHorizon).toBe(true);

    const roundTrip = calculateGmfBreakeven({
      capitalCop: 10_000_000,
      currentEaPercent: 0.5,
      targetEaPercent: 10.5,
      horizonDays: 15,
      payGmfOnExitToo: true,
    });

    expect(roundTrip).not.toBeNull();
    expect(roundTrip!.breakevenDays!).toBeGreaterThan(oneWay!.breakevenDays!);
    expect(roundTrip?.worthMovingAtHorizon).toBe(false);
  });
});
