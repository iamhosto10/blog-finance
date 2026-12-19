import { describe, expect, it } from "vitest";
import {
  calculateEtfInvestmentComparison,
  DEFAULT_ETF_TRM_COP,
  ETF_INVESTMENT_PRESETS,
} from "../lib/etfInvestmentHelpers";

describe("Calculadora de Inversión en ETFs / Acciones desde Colombia", () => {
  it("compara bróker internacional en USD, MGC local con exención Art. 36-1 ET y cuenta remunerada", () => {
    const preset = ETF_INVESTMENT_PRESETS[0]; // 10 años, $5M inicial + $800k/mes
    const res = calculateEtfInvestmentComparison({
      ...preset,
      trmCop: DEFAULT_ETF_TRM_COP,
      annualColombiaInflationPercent: 5.0,
      localAccountEaPercent: 9.5,
    });

    expect(res).not.toBeNull();
    expect(res!.totalContributedCop).toBe(5_000_000 + 800_000 * 120);
    expect(res!.finalProjectedTrmCop).toBeGreaterThan(DEFAULT_ETF_TRM_COP);
    expect(res!.yearlySeries).toHaveLength(10);

    // MGC con exención Art. 36-1 ET evita el 15% de ganancia ocasional y comisión de giro menor
    expect(res!.localMgc.estimatedExitTaxCop).toBe(0);
    expect(res!.foreignBroker.estimatedExitTaxCop).toBeGreaterThan(0);
    expect(res!.localMgc.netValueCop).toBeGreaterThan(
      res!.foreignBroker.netValueCop,
    );
    expect(res!.winnerChannel).toBe("local_mgc");
    expect(res!.etfVsSavingsDiffCop).toBeGreaterThan(0);
    expect(res!.localMgc.realPurchasingPowerCop).toBeLessThan(
      res!.localMgc.netValueCop,
    );
  });

  it("aplica el impuesto de salida si se desactiva la exención Art. 36-1 ET en plataforma local", () => {
    const preset = ETF_INVESTMENT_PRESETS[2];
    const withExemption = calculateEtfInvestmentComparison({
      ...preset,
      trmCop: 4_200,
      annualColombiaInflationPercent: 5.0,
      applyLocalArt36Exemption: true,
      localAccountEaPercent: 9.0,
    });
    const withoutExemption = calculateEtfInvestmentComparison({
      ...preset,
      trmCop: 4_200,
      annualColombiaInflationPercent: 5.0,
      applyLocalArt36Exemption: false,
      localAccountEaPercent: 9.0,
    });

    expect(withExemption).not.toBeNull();
    expect(withoutExemption).not.toBeNull();
    expect(withoutExemption!.localMgc.estimatedExitTaxCop).toBeGreaterThan(0);
    expect(withoutExemption!.localMgc.netValueCop).toBeLessThan(
      withExemption!.localMgc.netValueCop,
    );
  });

  it("retorna null si tanto el capital inicial como el aporte mensual son cero", () => {
    expect(
      calculateEtfInvestmentComparison({
        ...ETF_INVESTMENT_PRESETS[0],
        initialInvestmentCop: 0,
        monthlyContributionCop: 0,
        trmCop: 4_150,
        annualColombiaInflationPercent: 5.0,
      }),
    ).toBeNull();
  });
});
