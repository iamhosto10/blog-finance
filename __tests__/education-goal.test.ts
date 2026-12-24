import { describe, expect, it } from "vitest";
import {
  calculateEducationGoal,
  EDUCATION_GOAL_PRESETS,
} from "../lib/educationGoalHelpers";

describe("Calculadora de Fondo de Educación Universitaria y Metas USD vs. COP", () => {
  it("ajusta el costo futuro por inflación educativa y proyecta cobertura en Cuenta EA, CDT y ETF", () => {
    const res = calculateEducationGoal({
      ...EDUCATION_GOAL_PRESETS[0],
      trmCop: 4_150,
      savingsAccountEaPercent: 9.5,
    });

    expect(res.projectedTargetCostCop).toBeGreaterThan(res.targetCostTodayCop);
    expect(res.yearlySeries).toHaveLength(EDUCATION_GOAL_PRESETS[0].yearsToGoal);
    expect(res.etf.netFinalCop).toBeGreaterThan(res.savingsAccount.netFinalCop);
    expect(res.winner).toBe("etf");
    expect(res.recommendedMonthlyForEtfCop).toBeGreaterThan(0);
    expect(res.recommendedMonthlyForCdtCop).toBeGreaterThan(
      res.recommendedMonthlyForEtfCop,
    );
    expect(res.opportunityPortfolioAtPrepaidCapitalCop).toBeGreaterThan(
      res.prepaidPlanCostTodayCop,
    );
  });

  it("proyecta metas en dólares (USD) incorporando devaluación de la TRM", () => {
    const usdPreset = EDUCATION_GOAL_PRESETS[1];
    const noDeval = calculateEducationGoal({
      ...usdPreset,
      trmCop: 4_200,
      annualTrmDevaluationPercent: 0,
      savingsAccountEaPercent: 9.5,
    });
    const withDeval = calculateEducationGoal({
      ...usdPreset,
      trmCop: 4_200,
      annualTrmDevaluationPercent: 4.5,
      savingsAccountEaPercent: 9.5,
    });

    expect(withDeval.projectedTrmAtGoalCop).toBeGreaterThan(
      noDeval.projectedTrmAtGoalCop,
    );
    expect(withDeval.projectedTargetCostCop).toBeGreaterThan(
      noDeval.projectedTargetCostCop,
    );
    expect(withDeval.etf.netFinalCop).toBeGreaterThan(noDeval.etf.netFinalCop);
  });

  it("resuelve aporte mensual recomendado igual a cero cuando el ahorro inicial ya cubre la meta", () => {
    const funded = calculateEducationGoal({
      goalCurrency: "COP",
      targetCostTodayAmount: 40_000_000,
      yearsToGoal: 10,
      educationInflationPercent: 5,
      initialSavingsCop: 60_000_000,
      monthlyContributionCop: 0,
      adjustContributionForInflation: false,
      trmCop: 4_150,
      annualTrmDevaluationPercent: 3,
      savingsAccountEaPercent: 9.5,
      cdtEaPercent: 10,
      etfUsdReturnPercent: 8,
      etfExitTaxDragPercent: 0,
    });

    expect(funded.recommendedMonthlyForEtfCop).toBe(0);
    expect(funded.recommendedMonthlyForCdtCop).toBe(0);
    expect(funded.etf.meetsGoal).toBe(true);
  });
});
