import { CDT_RETENTION_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { DEFAULT_ETF_TRM_COP } from "./etfInvestmentHelpers";

export type EducationGoalCurrency = "COP" | "USD";
export type EducationVehicleWinner = "etf" | "cdt" | "savings";

export interface EducationGoalInput {
  goalCurrency: EducationGoalCurrency;
  targetCostTodayAmount: number;
  yearsToGoal: number;
  educationInflationPercent: number;
  initialSavingsCop: number;
  monthlyContributionCop: number;
  adjustContributionForInflation: boolean;
  trmCop: number;
  annualTrmDevaluationPercent: number;
  savingsAccountEaPercent?: number;
  cdtEaPercent: number;
  etfUsdReturnPercent: number;
  etfExitTaxDragPercent: number;
  prepaidPlanCostTodayCop?: number;
}

export interface EducationGoalPreset {
  id: string;
  label: string;
  goalCurrency: EducationGoalCurrency;
  targetCostTodayAmount: number;
  yearsToGoal: number;
  educationInflationPercent: number;
  initialSavingsCop: number;
  monthlyContributionCop: number;
  adjustContributionForInflation: boolean;
  annualTrmDevaluationPercent: number;
  cdtEaPercent: number;
  etfUsdReturnPercent: number;
  etfExitTaxDragPercent: number;
  prepaidPlanCostTodayCop: number;
}

export const EDUCATION_GOAL_PRESETS: EducationGoalPreset[] = [
  {
    id: "universidad-colombia-12y",
    label: "Pregrado Colombia ($160M · 12 años)",
    goalCurrency: "COP",
    targetCostTodayAmount: 160_000_000,
    yearsToGoal: 12,
    educationInflationPercent: 6.5,
    initialSavingsCop: 15_000_000,
    monthlyContributionCop: 950_000,
    adjustContributionForInflation: true,
    annualTrmDevaluationPercent: 3.0,
    cdtEaPercent: 9.8,
    etfUsdReturnPercent: 8.5,
    etfExitTaxDragPercent: 0,
    prepaidPlanCostTodayCop: 135_000_000,
  },
  {
    id: "posgrado-exterior-usd-6y",
    label: "Maestría Exterior (USD $45.000 · 6 años)",
    goalCurrency: "USD",
    targetCostTodayAmount: 45_000,
    yearsToGoal: 6,
    educationInflationPercent: 4.0,
    initialSavingsCop: 25_000_000,
    monthlyContributionCop: 2_200_000,
    adjustContributionForInflation: true,
    annualTrmDevaluationPercent: 3.2,
    cdtEaPercent: 9.8,
    etfUsdReturnPercent: 8.5,
    etfExitTaxDragPercent: 15,
    prepaidPlanCostTodayCop: 0,
  },
  {
    id: "fondo-bilingue-18y",
    label: "Desde recién nacido (USD $60.000 · 18 años)",
    goalCurrency: "USD",
    targetCostTodayAmount: 60_000,
    yearsToGoal: 18,
    educationInflationPercent: 3.8,
    initialSavingsCop: 10_000_000,
    monthlyContributionCop: 850_000,
    adjustContributionForInflation: true,
    annualTrmDevaluationPercent: 3.0,
    cdtEaPercent: 9.5,
    etfUsdReturnPercent: 8.5,
    etfExitTaxDragPercent: 0,
    prepaidPlanCostTodayCop: 0,
  },
  {
    id: "colegio-corto-5y",
    label: "Meta corta 5 años ($70M COP)",
    goalCurrency: "COP",
    targetCostTodayAmount: 70_000_000,
    yearsToGoal: 5,
    educationInflationPercent: 6.0,
    initialSavingsCop: 12_000_000,
    monthlyContributionCop: 1_100_000,
    adjustContributionForInflation: true,
    annualTrmDevaluationPercent: 2.5,
    cdtEaPercent: 10.2,
    etfUsdReturnPercent: 7.5,
    etfExitTaxDragPercent: 15,
    prepaidPlanCostTodayCop: 62_000_000,
  },
];

export interface EducationVehicleSummary {
  id: EducationVehicleWinner;
  label: string;
  netFinalCop: number;
  netFinalUsd: number;
  netGainCop: number;
  coveragePercent: number;
  gapOrSurplusCop: number;
  meetsGoal: boolean;
  effectiveAnnualCopPercent: number;
}

export interface EducationYearPoint {
  year: number;
  projectedCostCop: number;
  contributedCop: number;
  savingsNetCop: number;
  cdtNetCop: number;
  etfNetCop: number;
}

export interface EducationGoalResult {
  goalCurrency: EducationGoalCurrency;
  yearsToGoal: number;
  initialTrmCop: number;
  projectedTrmAtGoalCop: number;
  targetCostTodayCop: number;
  targetCostTodayUsd: number;
  projectedTargetCostCop: number;
  projectedTargetCostUsd: number;
  totalContributedCop: number;
  savingsAccountEaPercent: number;
  savingsAccount: EducationVehicleSummary;
  cdt: EducationVehicleSummary;
  etf: EducationVehicleSummary;
  winner: EducationVehicleWinner;
  etfVsCdtDiffCop: number;
  recommendedMonthlyForEtfCop: number;
  recommendedMonthlyForCdtCop: number;
  prepaidPlanCostTodayCop: number;
  prepaidSavingsVsProjectedCostCop: number;
  opportunityPortfolioAtPrepaidCapitalCop: number;
  yearlySeries: EducationYearPoint[];
}

function clampPositive(value: number, fallback = 0): number {
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function simulateFixedCopPath(params: {
  initialCop: number;
  monthlyContributionCop: number;
  years: number;
  annualNetRateDecimal: number;
  annualContributionStepDecimal: number;
}): { yearlyEndCop: number[]; totalContributedCop: number } {
  const {
    initialCop,
    monthlyContributionCop,
    years,
    annualNetRateDecimal,
    annualContributionStepDecimal,
  } = params;
  const monthlyRate = Math.pow(1 + Math.max(-0.5, annualNetRateDecimal), 1 / 12) - 1;
  let balance = initialCop;
  let contributed = initialCop;
  const yearlyEndCop: number[] = [];

  for (let y = 1; y <= years; y += 1) {
    const yearMonthly =
      monthlyContributionCop * Math.pow(1 + annualContributionStepDecimal, y - 1);
    for (let m = 0; m < 12; m += 1) {
      balance = (balance + yearMonthly) * (1 + monthlyRate);
      contributed += yearMonthly;
    }
    yearlyEndCop.push(Math.round(balance));
  }

  return { yearlyEndCop, totalContributedCop: Math.round(contributed) };
}

function simulateEtfUsdToCopPath(params: {
  initialCop: number;
  monthlyContributionCop: number;
  years: number;
  trmCop: number;
  annualTrmDevaluationDecimal: number;
  annualUsdReturnDecimal: number;
  annualContributionStepDecimal: number;
  exitTaxDragPercent: number;
}): { yearlyNetCop: number[]; finalGrossCop: number; totalContributedCop: number } {
  const {
    initialCop,
    monthlyContributionCop,
    years,
    trmCop,
    annualTrmDevaluationDecimal,
    annualUsdReturnDecimal,
    annualContributionStepDecimal,
    exitTaxDragPercent,
  } = params;

  const monthlyUsdRate =
    Math.pow(1 + Math.max(-0.5, annualUsdReturnDecimal), 1 / 12) - 1;
  const monthlyTrmStep = Math.pow(1 + annualTrmDevaluationDecimal, 1 / 12) - 1;
  const exitTaxRate = Math.min(0.35, Math.max(0, exitTaxDragPercent / 100));

  let usdBalance = initialCop / trmCop;
  let contributedCop = initialCop;
  let currentTrm = trmCop;
  const yearlyNetCop: number[] = [];

  for (let y = 1; y <= years; y += 1) {
    const yearMonthlyCop =
      monthlyContributionCop * Math.pow(1 + annualContributionStepDecimal, y - 1);
    for (let m = 0; m < 12; m += 1) {
      currentTrm *= 1 + monthlyTrmStep;
      const addedUsd = yearMonthlyCop / currentTrm;
      usdBalance = (usdBalance + addedUsd) * (1 + monthlyUsdRate);
      contributedCop += yearMonthlyCop;
    }
    const grossCop = usdBalance * currentTrm;
    const gainCop = Math.max(0, grossCop - contributedCop);
    const netCop = grossCop - gainCop * exitTaxRate;
    yearlyNetCop.push(Math.round(netCop));
  }

  const finalGrossCop = Math.round(usdBalance * currentTrm);
  return {
    yearlyNetCop,
    finalGrossCop,
    totalContributedCop: Math.round(contributedCop),
  };
}

function solveMonthlyForTarget(
  targetCop: number,
  initialCop: number,
  evaluateFinalCop: (monthlyCop: number) => number,
): number {
  if (targetCop <= 0) return 0;
  if (evaluateFinalCop(0) >= targetCop) return 0;

  let lo = 0;
  let hi = Math.max(100_000, Math.ceil((targetCop - initialCop) / 6));
  while (evaluateFinalCop(hi) < targetCop && hi < 500_000_000) {
    hi *= 2;
  }

  for (let i = 0; i < 28; i += 1) {
    const mid = (lo + hi) / 2;
    if (evaluateFinalCop(mid) >= targetCop) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return Math.ceil(hi / 1_000) * 1_000;
}

/**
 * Proyecta una meta de educación universitaria o fondo en USD/COP ajustada por
 * inflación educativa y TRM, comparando Cuenta EA, CDT, ETF en USD/MGC y plan prepagado.
 */
export function calculateEducationGoal(
  input: EducationGoalInput,
): EducationGoalResult {
  const years = Math.min(25, Math.max(1, Math.round(input.yearsToGoal || 10)));
  const trmCop = input.trmCop > 500 ? input.trmCop : DEFAULT_ETF_TRM_COP;
  const devalDecimal = clampPositive(input.annualTrmDevaluationPercent, 0) / 100;
  const eduInflationDecimal = clampPositive(input.educationInflationPercent, 0) / 100;

  const targetAmount = clampPositive(input.targetCostTodayAmount, 0);
  const targetCostTodayCop = Math.round(
    input.goalCurrency === "USD" ? targetAmount * trmCop : targetAmount,
  );
  const targetCostTodayUsd = Number(
    (input.goalCurrency === "USD" ? targetAmount : targetAmount / trmCop).toFixed(0),
  );

  const projectedTrmAtGoalCop = Math.round(
    trmCop * Math.pow(1 + devalDecimal, years),
  );

  const projectedTargetCostCop = Math.round(
    input.goalCurrency === "USD"
      ? targetAmount *
          Math.pow(1 + eduInflationDecimal, years) *
          projectedTrmAtGoalCop
      : targetCostTodayCop * Math.pow(1 + eduInflationDecimal, years),
  );
  const projectedTargetCostUsd = Math.round(
    projectedTargetCostCop / Math.max(1, projectedTrmAtGoalCop),
  );

  const initialSavingsCop = clampPositive(input.initialSavingsCop, 0);
  const monthlyContributionCop = clampPositive(input.monthlyContributionCop, 0);
  const contributionStepDecimal = input.adjustContributionForInflation
    ? eduInflationDecimal
    : 0;

  const savingsAccountEaPercent = clampPositive(
    input.savingsAccountEaPercent ?? 9.5,
    9.5,
  );
  const savingsNetDecimal =
    (savingsAccountEaPercent / 100) * (1 - SAVINGS_RETENTION_RATE);
  const cdtEaPercent = clampPositive(input.cdtEaPercent, 9.5);
  const cdtNetDecimal = (cdtEaPercent / 100) * (1 - CDT_RETENTION_RATE);
  const etfUsdReturnDecimal = clampPositive(input.etfUsdReturnPercent, 8.5) / 100;

  const savingsSim = simulateFixedCopPath({
    initialCop: initialSavingsCop,
    monthlyContributionCop,
    years,
    annualNetRateDecimal: savingsNetDecimal,
    annualContributionStepDecimal: contributionStepDecimal,
  });

  const cdtSim = simulateFixedCopPath({
    initialCop: initialSavingsCop,
    monthlyContributionCop,
    years,
    annualNetRateDecimal: cdtNetDecimal,
    annualContributionStepDecimal: contributionStepDecimal,
  });

  const etfSim = simulateEtfUsdToCopPath({
    initialCop: initialSavingsCop,
    monthlyContributionCop,
    years,
    trmCop,
    annualTrmDevaluationDecimal: devalDecimal,
    annualUsdReturnDecimal: etfUsdReturnDecimal,
    annualContributionStepDecimal: contributionStepDecimal,
    exitTaxDragPercent: input.etfExitTaxDragPercent,
  });

  const buildSummary = (
    id: EducationVehicleWinner,
    label: string,
    netFinalCop: number,
  ): EducationVehicleSummary => {
    const netGainCop = netFinalCop - cdtSim.totalContributedCop;
    const coveragePercent =
      projectedTargetCostCop > 0
        ? (netFinalCop / projectedTargetCostCop) * 100
        : 100;
    const gapOrSurplusCop = netFinalCop - projectedTargetCostCop;
    const effectiveAnnualCopPercent =
      cdtSim.totalContributedCop > 0 && netFinalCop > 0
        ? (Math.pow(netFinalCop / cdtSim.totalContributedCop, 1 / years) - 1) *
          100
        : 0;
    return {
      id,
      label,
      netFinalCop,
      netFinalUsd: Math.round(netFinalCop / Math.max(1, projectedTrmAtGoalCop)),
      netGainCop,
      coveragePercent,
      gapOrSurplusCop,
      meetsGoal: netFinalCop >= projectedTargetCostCop,
      effectiveAnnualCopPercent,
    };
  };

  const savingsAccount = buildSummary(
    "savings",
    "Cuenta Remunerada EA",
    savingsSim.yearlyEndCop[years - 1] ?? initialSavingsCop,
  );
  const cdt = buildSummary(
    "cdt",
    "CDT / Renta Fija COP",
    cdtSim.yearlyEndCop[years - 1] ?? initialSavingsCop,
  );
  const etf = buildSummary(
    "etf",
    "Portafolio ETFs (USD / MGC)",
    etfSim.yearlyNetCop[years - 1] ?? initialSavingsCop,
  );

  const candidates: EducationVehicleSummary[] = [etf, cdt, savingsAccount];
  candidates.sort((a, b) => b.netFinalCop - a.netFinalCop);
  const winner = candidates[0].id;

  const recommendedMonthlyForEtfCop = solveMonthlyForTarget(
    projectedTargetCostCop,
    initialSavingsCop,
    (m) => {
      const sim = simulateEtfUsdToCopPath({
        initialCop: initialSavingsCop,
        monthlyContributionCop: m,
        years,
        trmCop,
        annualTrmDevaluationDecimal: devalDecimal,
        annualUsdReturnDecimal: etfUsdReturnDecimal,
        annualContributionStepDecimal: contributionStepDecimal,
        exitTaxDragPercent: input.etfExitTaxDragPercent,
      });
      return sim.yearlyNetCop[years - 1] ?? 0;
    },
  );

  const recommendedMonthlyForCdtCop = solveMonthlyForTarget(
    projectedTargetCostCop,
    initialSavingsCop,
    (m) => {
      const sim = simulateFixedCopPath({
        initialCop: initialSavingsCop,
        monthlyContributionCop: m,
        years,
        annualNetRateDecimal: cdtNetDecimal,
        annualContributionStepDecimal: contributionStepDecimal,
      });
      return sim.yearlyEndCop[years - 1] ?? 0;
    },
  );

  const prepaidPlanCostTodayCop = clampPositive(
    input.prepaidPlanCostTodayCop ?? 0,
    0,
  );
  const prepaidSavingsVsProjectedCostCop =
    prepaidPlanCostTodayCop > 0
      ? projectedTargetCostCop - prepaidPlanCostTodayCop
      : 0;
  const opportunityPortfolioAtPrepaidCapitalCop =
    prepaidPlanCostTodayCop > 0
      ? simulateEtfUsdToCopPath({
          initialCop: prepaidPlanCostTodayCop,
          monthlyContributionCop: 0,
          years,
          trmCop,
          annualTrmDevaluationDecimal: devalDecimal,
          annualUsdReturnDecimal: etfUsdReturnDecimal,
          annualContributionStepDecimal: 0,
          exitTaxDragPercent: input.etfExitTaxDragPercent,
        }).yearlyNetCop[years - 1] ?? prepaidPlanCostTodayCop
      : 0;

  const yearlySeries: EducationYearPoint[] = [];
  for (let y = 1; y <= years; y += 1) {
    const yearTrm = trmCop * Math.pow(1 + devalDecimal, y);
    const projectedCostCop = Math.round(
      input.goalCurrency === "USD"
        ? targetAmount * Math.pow(1 + eduInflationDecimal, y) * yearTrm
        : targetCostTodayCop * Math.pow(1 + eduInflationDecimal, y),
    );
    const contributedUpToYear =
      initialSavingsCop +
      Array.from({ length: y }, (_, idx) =>
        Math.round(
          monthlyContributionCop *
            12 *
            Math.pow(1 + contributionStepDecimal, idx),
        ),
      ).reduce((acc, v) => acc + v, 0);

    yearlySeries.push({
      year: y,
      projectedCostCop,
      contributedCop: contributedUpToYear,
      savingsNetCop: savingsSim.yearlyEndCop[y - 1] ?? initialSavingsCop,
      cdtNetCop: cdtSim.yearlyEndCop[y - 1] ?? initialSavingsCop,
      etfNetCop: etfSim.yearlyNetCop[y - 1] ?? initialSavingsCop,
    });
  }

  return {
    goalCurrency: input.goalCurrency,
    yearsToGoal: years,
    initialTrmCop: Math.round(trmCop),
    projectedTrmAtGoalCop,
    targetCostTodayCop,
    targetCostTodayUsd,
    projectedTargetCostCop,
    projectedTargetCostUsd,
    totalContributedCop: cdtSim.totalContributedCop,
    savingsAccountEaPercent,
    savingsAccount,
    cdt,
    etf,
    winner,
    etfVsCdtDiffCop: etf.netFinalCop - cdt.netFinalCop,
    recommendedMonthlyForEtfCop,
    recommendedMonthlyForCdtCop,
    prepaidPlanCostTodayCop,
    prepaidSavingsVsProjectedCostCop,
    opportunityPortfolioAtPrepaidCapitalCop,
    yearlySeries,
  };
}
