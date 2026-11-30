import { describe, expect, it } from "vitest";
import { compareCdtVsAccount } from "../lib/cdtVsAccount";

const MOCK_PROFITABILITY = {
  pibank: [0.11],
  nu: [0.093],
  lulo: [0.075, 0.0925],
  bold: [0.095],
  global66: [0.11],
  rappi: [0.09],
  popular: [0.09],
};

describe("Comparador CDT vs Cuenta Remunerada (compareCdtVsAccount)", () => {
  it("retorna null si el capital o el plazo son inválidos", () => {
    expect(
      compareCdtVsAccount({
        profitability: MOCK_PROFITABILITY,
        capitalCop: 0,
        months: 12,
        cdtEaPercent: 10.5,
      }),
    ).toBeNull();

    expect(
      compareCdtVsAccount({
        profitability: MOCK_PROFITABILITY,
        capitalCop: 10_000_000,
        months: 0,
        cdtEaPercent: 10.5,
      }),
    ).toBeNull();
  });

  it("selecciona por defecto el banco #1 de Sanity y aplica retención 4% al CDT vs 7% a cuenta", () => {
    const res = compareCdtVsAccount({
      profitability: MOCK_PROFITABILITY,
      capitalCop: 20_000_000,
      months: 12,
      cdtEaPercent: 10.5,
    });

    expect(res).not.toBeNull();
    expect(res?.selectedBank.topRateDecimal).toBe(0.11);
    expect(res?.cdt.grossInterestCop).toBe(2_100_000);
    // 4% retención en la fuente sobre intereses de CDT
    expect(res?.cdt.retentionCop).toBe(84_000);
    expect(res?.cdt.netGainCop).toBe(2_016_000);
    // Cuenta al 11% EA con 7% retención (> umbral diario UVT) sigue ganando al CDT 10.5% EA
    expect(res?.winner).toBe("account");
    expect(res?.differenceCop).toBeGreaterThan(0);
  });

  it("calcula una tasa CDT de equilibrio exacta que empata la ganancia neta de la cuenta", () => {
    const initial = compareCdtVsAccount({
      profitability: MOCK_PROFITABILITY,
      capitalCop: 20_000_000,
      months: 12,
      cdtEaPercent: 10.5,
      bankKey: "nu",
    });

    expect(initial).not.toBeNull();
    const atBreakeven = compareCdtVsAccount({
      profitability: MOCK_PROFITABILITY,
      capitalCop: 20_000_000,
      months: 12,
      cdtEaPercent: initial!.breakevenCdtEaPercent,
      bankKey: "nu",
    });

    expect(atBreakeven).not.toBeNull();
    expect(atBreakeven!.differenceCop).toBeLessThanOrEqual(5);
  });

  it("aplica 4x1000 independientemente a cuenta remunerada y CDT cuando se activa cada opción", () => {
    const withoutGmf = compareCdtVsAccount({
      profitability: MOCK_PROFITABILITY,
      capitalCop: 10_000_000,
      months: 6,
      cdtEaPercent: 12.0,
      bankKey: "nu",
      applyAccountGmf4x1000: false,
      applyCdtGmf4x1000: false,
    });

    const withCdtGmfOnly = compareCdtVsAccount({
      profitability: MOCK_PROFITABILITY,
      capitalCop: 10_000_000,
      months: 6,
      cdtEaPercent: 12.0,
      bankKey: "nu",
      applyAccountGmf4x1000: false,
      applyCdtGmf4x1000: true,
    });

    expect(withoutGmf).not.toBeNull();
    expect(withCdtGmfOnly).not.toBeNull();
    expect(withoutGmf!.winner).toBe("cdt");
    expect(withCdtGmfOnly!.cdt.gmf4x1000Cop).toBeGreaterThan(40_000);
    expect(withCdtGmfOnly!.cdt.netGainCop).toBeLessThan(
      withoutGmf!.cdt.netGainCop,
    );
    expect(withCdtGmfOnly!.selectedBank.gmf4x1000Cop).toBe(0);
  });
});
