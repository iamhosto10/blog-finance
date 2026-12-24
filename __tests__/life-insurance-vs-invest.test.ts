import { describe, expect, it } from "vitest";
import {
  compareLifeInsuranceVsInvestment,
  LIFE_INSURANCE_PRESETS,
} from "../lib/lifeInsuranceVsInvestHelpers";

describe("Simulador de Seguro de Vida con Ahorro vs. Inversión Directa", () => {
  it("demuestra la ventaja de separar Seguro a Término + ETF frente a póliza con ahorro con altas comisiones a 15 años", () => {
    const preset = LIFE_INSURANCE_PRESETS[0];
    const res = compareLifeInsuranceVsInvestment({
      monthlyBudgetCop: preset.monthlyBudgetCop,
      coverageDeathCop: preset.coverageDeathCop,
      termInsuranceMonthlyCop: preset.termInsuranceMonthlyCop,
      years: preset.years,
      savingsInsuranceGrossEaPercent: preset.savingsInsuranceGrossEaPercent,
      savingsInsuranceAdminFeePercent: preset.savingsInsuranceAdminFeePercent,
      applyEarlySurrenderPenalty: preset.applyEarlySurrenderPenalty,
      earlySurrenderPenaltyPercent: preset.earlySurrenderPenaltyPercent,
      etfGrossEaPercent: preset.etfGrossEaPercent,
      etfAdminFeePercent: preset.etfAdminFeePercent,
      applyEtfArt36Exemption: preset.applyEtfArt36Exemption,
      cdtEaPercent: preset.cdtEaPercent,
      savingsAccountEaPercent: 9.5,
      annualInflationPercent: preset.annualInflationPercent,
    });

    expect(res.investableDifferenceCop).toBe(525_000);
    expect(res.termPlusEtf.netFinalCop).toBeGreaterThan(
      res.savingsInsurance.netFinalCop,
    );
    expect(res.etfVsInsuranceDiffCop).toBeGreaterThan(0);
    expect(res.breakevenYearEtfVsInsurance).not.toBeNull();
    expect(res.yearlySeries).toHaveLength(15);
    expect(res.termPlusEtf.realPurchasingPowerCop).toBeLessThan(
      res.termPlusEtf.netFinalCop,
    );
  });

  it("modela el impacto de penalidad por rescate anticipado frente a liquidez inmediata de CDT y Cuenta EA", () => {
    const base = compareLifeInsuranceVsInvestment({
      monthlyBudgetCop: 800_000,
      coverageDeathCop: 400_000_000,
      termInsuranceMonthlyCop: 95_000,
      years: 7,
      savingsInsuranceGrossEaPercent: 6.8,
      savingsInsuranceAdminFeePercent: 2.4,
      applyEarlySurrenderPenalty: false,
      earlySurrenderPenaltyPercent: 18,
      etfGrossEaPercent: 10.0,
      etfAdminFeePercent: 0.25,
      applyEtfArt36Exemption: true,
      cdtEaPercent: 9.5,
      savingsAccountEaPercent: 9.5,
    });

    const withPenalty = compareLifeInsuranceVsInvestment({
      monthlyBudgetCop: 800_000,
      coverageDeathCop: 400_000_000,
      termInsuranceMonthlyCop: 95_000,
      years: 7,
      savingsInsuranceGrossEaPercent: 6.8,
      savingsInsuranceAdminFeePercent: 2.4,
      applyEarlySurrenderPenalty: true,
      earlySurrenderPenaltyPercent: 18,
      etfGrossEaPercent: 10.0,
      etfAdminFeePercent: 0.25,
      applyEtfArt36Exemption: true,
      cdtEaPercent: 9.5,
      savingsAccountEaPercent: 9.5,
    });

    expect(withPenalty.savingsInsurance.netFinalCop).toBeLessThan(
      base.savingsInsurance.netFinalCop,
    );
    expect(withPenalty.termPlusSavings.netFinalCop).toBe(
      base.termPlusSavings.netFinalCop,
    );
    expect(withPenalty.termPlusCdt.netFinalCop).toBeGreaterThan(
      withPenalty.savingsInsurance.netFinalCop,
    );
  });

  it("aplica la exención Art. 36-1 ET en ETFs MGC frente a tributación del 15% y soporta todos los presets", () => {
    const art36Exempt = compareLifeInsuranceVsInvestment({
      monthlyBudgetCop: 1_000_000,
      coverageDeathCop: 400_000_000,
      termInsuranceMonthlyCop: 100_000,
      years: 12,
      savingsInsuranceGrossEaPercent: 7.0,
      savingsInsuranceAdminFeePercent: 2.0,
      applyEarlySurrenderPenalty: false,
      earlySurrenderPenaltyPercent: 10,
      etfGrossEaPercent: 10.5,
      etfAdminFeePercent: 0.2,
      applyEtfArt36Exemption: true,
      cdtEaPercent: 9.5,
    });

    const taxed15 = compareLifeInsuranceVsInvestment({
      monthlyBudgetCop: 1_000_000,
      coverageDeathCop: 400_000_000,
      termInsuranceMonthlyCop: 100_000,
      years: 12,
      savingsInsuranceGrossEaPercent: 7.0,
      savingsInsuranceAdminFeePercent: 2.0,
      applyEarlySurrenderPenalty: false,
      earlySurrenderPenaltyPercent: 10,
      etfGrossEaPercent: 10.5,
      etfAdminFeePercent: 0.2,
      applyEtfArt36Exemption: false,
      cdtEaPercent: 9.5,
    });

    expect(art36Exempt.termPlusEtf.netFinalCop).toBeGreaterThan(
      taxed15.termPlusEtf.netFinalCop,
    );

    for (const preset of LIFE_INSURANCE_PRESETS) {
      const res = compareLifeInsuranceVsInvestment({
        monthlyBudgetCop: preset.monthlyBudgetCop,
        coverageDeathCop: preset.coverageDeathCop,
        termInsuranceMonthlyCop: preset.termInsuranceMonthlyCop,
        years: preset.years,
        savingsInsuranceGrossEaPercent: preset.savingsInsuranceGrossEaPercent,
        savingsInsuranceAdminFeePercent: preset.savingsInsuranceAdminFeePercent,
        applyEarlySurrenderPenalty: preset.applyEarlySurrenderPenalty,
        earlySurrenderPenaltyPercent: preset.earlySurrenderPenaltyPercent,
        etfGrossEaPercent: preset.etfGrossEaPercent,
        etfAdminFeePercent: preset.etfAdminFeePercent,
        applyEtfArt36Exemption: preset.applyEtfArt36Exemption,
        cdtEaPercent: preset.cdtEaPercent,
        annualInflationPercent: preset.annualInflationPercent,
      });
      expect(res.winner.netFinalCop).toBeGreaterThan(0);
    }
  });
});
