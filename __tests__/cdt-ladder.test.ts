import { describe, expect, it } from "vitest";
import {
  calculateCdtLadder,
  CDT_LADDER_PRESETS,
} from "../lib/cdtLadderHelpers";
import type { ProfitabilityRatesMap } from "../lib/profitabilityRanking";

const MOCK_PROFITABILITY: Partial<ProfitabilityRatesMap> = {
  nu: [0.095],
  lulo: [0.075, 0.0925],
  pibank: [0.105],
  bold: [0.09],
  global66: [0.088],
  rappi: [0.09],
  popular: [0.08],
};

describe("Calculadora de CDT Escalera vs. Cuenta Remunerada", () => {
  it("calcula la escalera 25/25/25/25 con retención 4% en CDTs, 7% en cuenta y calendario trimestral", () => {
    const preset = CDT_LADDER_PRESETS[0];
    const result = calculateCdtLadder({
      profitability: MOCK_PROFITABILITY,
      capitalCop: preset.capitalCop,
      horizonMonths: preset.horizonMonths,
      liquidSharePercent: preset.liquidSharePercent,
      cdt90SharePercent: preset.cdt90SharePercent,
      cdt180SharePercent: preset.cdt180SharePercent,
      cdt360SharePercent: preset.cdt360SharePercent,
      cdt90EaPercent: preset.cdt90EaPercent,
      cdt180EaPercent: preset.cdt180EaPercent,
      cdt360EaPercent: preset.cdt360EaPercent,
      reinvestMaturedCdtsAt360Rate: preset.reinvestMaturedCdtsAt360Rate,
    });

    expect(result).not.toBeNull();
    expect(result!.selectedBank.key).toBe("pibank");
    expect(result!.tranches).toHaveLength(4);
    expect(result!.ladderSummary.netGainCop).toBeGreaterThan(1_800_000);
    expect(result!.ladderSummary.netGainCop).toBeGreaterThan(
      result!.benchmarkAccount100.netGainCop,
    );
    expect(result!.liquiditySchedule).toHaveLength(4);
    expect(result!.liquiditySchedule[0].cumulativeSharePercent).toBe(25);
    expect(result!.liquiditySchedule[1].cumulativeSharePercent).toBeGreaterThan(50);
    expect(result!.exceedsFogafinLimit).toBe(false);
  });

  it("activa alerta de cobertura Fogafín sobre $50M y mejora rendimiento al renovar peldaños a tasa larga", () => {
    const fogafinPreset = CDT_LADDER_PRESETS[3];
    const withReinvest = calculateCdtLadder({
      profitability: MOCK_PROFITABILITY,
      capitalCop: fogafinPreset.capitalCop,
      horizonMonths: 24,
      liquidSharePercent: 0,
      cdt90SharePercent: 33,
      cdt180SharePercent: 33,
      cdt360SharePercent: 34,
      cdt90EaPercent: 9.8,
      cdt180EaPercent: 10.6,
      cdt360EaPercent: 11.6,
      reinvestMaturedCdtsAt360Rate: true,
    });

    const withoutReinvest = calculateCdtLadder({
      profitability: MOCK_PROFITABILITY,
      capitalCop: fogafinPreset.capitalCop,
      horizonMonths: 24,
      liquidSharePercent: 0,
      cdt90SharePercent: 33,
      cdt180SharePercent: 33,
      cdt360SharePercent: 34,
      cdt90EaPercent: 9.8,
      cdt180EaPercent: 10.6,
      cdt360EaPercent: 11.6,
      reinvestMaturedCdtsAt360Rate: false,
    });

    expect(withReinvest).not.toBeNull();
    expect(withoutReinvest).not.toBeNull();
    expect(withReinvest!.exceedsFogafinLimit).toBe(true);
    expect(withReinvest!.ladderSummary.netGainCop).toBeGreaterThan(
      withoutReinvest!.ladderSummary.netGainCop,
    );
  });

  it("devuelve null con capital inválido o proporciones en cero", () => {
    expect(
      calculateCdtLadder({
        profitability: MOCK_PROFITABILITY,
        capitalCop: 0,
        horizonMonths: 12,
        liquidSharePercent: 25,
        cdt90SharePercent: 25,
        cdt180SharePercent: 25,
        cdt360SharePercent: 25,
        cdt90EaPercent: 10,
        cdt180EaPercent: 10.5,
        cdt360EaPercent: 11,
      }),
    ).toBeNull();

    expect(
      calculateCdtLadder({
        profitability: MOCK_PROFITABILITY,
        capitalCop: 10_000_000,
        horizonMonths: 12,
        liquidSharePercent: 0,
        cdt90SharePercent: 0,
        cdt180SharePercent: 0,
        cdt360SharePercent: 0,
        cdt90EaPercent: 10,
        cdt180EaPercent: 10.5,
        cdt360EaPercent: 11,
      }),
    ).toBeNull();
  });
});
