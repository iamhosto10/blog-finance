import { SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { DEFAULT_ETF_TRM_COP } from "./etfInvestmentHelpers";

export interface FinancialIndependenceInput {
  monthlyExpensesCop: number;
  includePensionOffsetCop: number;
  currentSavingsCop: number;
  monthlyContributionCop: number;
  expectedNominalReturnEaPercent: number;
  annualColombiaInflationPercent: number;
  annualTrmDevaluationPercent: number;
  safeWithdrawalRatePercent: number;
  exitTaxDragPercent: number;
  trmCop: number;
  savingsAccountEaPercent?: number;
}

export interface FinancialIndependencePreset {
  id: string;
  label: string;
  description: string;
  monthlyExpensesCop: number;
  includePensionOffsetCop: number;
  currentSavingsCop: number;
  monthlyContributionCop: number;
  expectedNominalReturnEaPercent: number;
  annualColombiaInflationPercent: number;
  annualTrmDevaluationPercent: number;
  safeWithdrawalRatePercent: number;
  exitTaxDragPercent: number;
}

export interface FireYearSnapshot {
  year: number;
  ageOffsetLabel: string;
  contributedRealCop: number;
  portfolioRealCop: number;
  portfolioNominalCop: number;
  savingsAccountRealCop: number;
  targetFireRealCop: number;
  progressPercent: number;
}

export interface SwrSensitivityScenario {
  swrPercent: number;
  label: string;
  fireNumberTodayCop: number;
  yearsToFire: number | null;
}

export interface FinancialIndependenceResult {
  netMonthlyExpensesToCoverCop: number;
  annualExpensesTodayCop: number;
  effectiveSwrPercent: number;
  fireNumberTodayCop: number;
  fireNumberTodayUsd: number;
  fireNumberNominalAtGoalCop: number;
  currentProgressPercent: number;
  missingCapitalTodayCop: number;
  realAnnualReturnPercent: number;
  savingsAccountNetEaPercent: number;
  savingsAccountRealReturnPercent: number;
  yearsToFire: number | null;
  monthsToFire: number | null;
  yearsToFireSavingsOnly: number | null;
  coastFireToday10yCop: number;
  monthlySafeWithdrawalTodayCop: number;
  swrSensitivity: SwrSensitivityScenario[];
  yearlySeries: FireYearSnapshot[];
  reachedWithinMaxHorizon: boolean;
}

export const MAX_FIRE_YEARS = 50;

export const FINANCIAL_INDEPENDENCE_PRESETS: FinancialIndependencePreset[] = [
  {
    id: "esencial-colombia",
    label: "Libertad Esencial ($4M/mes · 4%)",
    description: "Gastos básicos cubiertos con portafolio global ETFs + renta fija.",
    monthlyExpensesCop: 4_000_000,
    includePensionOffsetCop: 0,
    currentSavingsCop: 35_000_000,
    monthlyContributionCop: 1_500_000,
    expectedNominalReturnEaPercent: 10.5,
    annualColombiaInflationPercent: 5.0,
    annualTrmDevaluationPercent: 2.5,
    safeWithdrawalRatePercent: 4.0,
    exitTaxDragPercent: 5.0,
  },
  {
    id: "familia-comoda",
    label: "Estilo Cómodo ($7,5M/mes · 4%)",
    description: "Hogar en ciudad principal con aportes constantes a ETFs y cajitas.",
    monthlyExpensesCop: 7_500_000,
    includePensionOffsetCop: 0,
    currentSavingsCop: 80_000_000,
    monthlyContributionCop: 2_800_000,
    expectedNominalReturnEaPercent: 10.5,
    annualColombiaInflationPercent: 5.0,
    annualTrmDevaluationPercent: 2.5,
    safeWithdrawalRatePercent: 4.0,
    exitTaxDragPercent: 7.0,
  },
  {
    id: "conservador-35",
    label: "Retiro Conservador (3,5% SWR · $6M)",
    description: "Tasa de retiro más prudente para retiros tempranos mayores a 35 años.",
    monthlyExpensesCop: 6_000_000,
    includePensionOffsetCop: 0,
    currentSavingsCop: 120_000_000,
    monthlyContributionCop: 2_200_000,
    expectedNominalReturnEaPercent: 9.5,
    annualColombiaInflationPercent: 5.0,
    annualTrmDevaluationPercent: 2.0,
    safeWithdrawalRatePercent: 3.5,
    exitTaxDragPercent: 7.0,
  },
  {
    id: "fire-con-pension",
    label: "FIRE + Pensión ($8M - $2,5M pensión)",
    description: "El portafolio solo cubre la brecha mensual que no cubre tu pensión.",
    monthlyExpensesCop: 8_000_000,
    includePensionOffsetCop: 2_500_000,
    currentSavingsCop: 95_000_000,
    monthlyContributionCop: 2_000_000,
    expectedNominalReturnEaPercent: 10.0,
    annualColombiaInflationPercent: 5.0,
    annualTrmDevaluationPercent: 2.5,
    safeWithdrawalRatePercent: 4.0,
    exitTaxDragPercent: 5.0,
  },
];

function clampNonNegative(value: number | undefined): number {
  if (!Number.isFinite(value) || (value ?? 0) < 0) return 0;
  return value!;
}

function realRateFromNominalAndInflation(
  nominalAnnualDecimal: number,
  inflationAnnualDecimal: number,
): number {
  return (1 + nominalAnnualDecimal) / Math.max(0.5, 1 + inflationAnnualDecimal) - 1;
}

function monthlyRateFromAnnual(annualDecimal: number): number {
  if (annualDecimal <= -0.99) return -0.99;
  return Math.pow(1 + annualDecimal, 1 / 12) - 1;
}

function simulateMonthsToTarget(params: {
  initialRealCop: number;
  monthlyContributionRealCop: number;
  realAnnualDecimal: number;
  targetRealCop: number;
}): number | null {
  const { initialRealCop, monthlyContributionRealCop, realAnnualDecimal, targetRealCop } =
    params;

  if (targetRealCop <= 0) return 0;
  if (initialRealCop >= targetRealCop) return 0;
  if (monthlyContributionRealCop <= 0 && realAnnualDecimal <= 0) return null;

  const monthlyRealRate = monthlyRateFromAnnual(realAnnualDecimal);
  let balance = initialRealCop;
  const maxMonths = MAX_FIRE_YEARS * 12;

  for (let m = 1; m <= maxMonths; m += 1) {
    balance = balance * (1 + monthlyRealRate) + monthlyContributionRealCop;
    if (balance >= targetRealCop) {
      return m;
    }
  }

  return null;
}

/**
 * Calcula el capital de Libertad Financiera (Regla del 4% / SWR) ajustado por
 * inflación colombiana (IPC), arrastre tributario, pensión parcial opcional y TRM,
 * y proyecta el tiempo necesario en portafolio FIRE frente a cuentas remuneradas EA.
 */
export function calculateFinancialIndependence(
  raw: FinancialIndependenceInput,
): FinancialIndependenceResult {
  const monthlyExpensesCop = Math.max(300_000, clampNonNegative(raw.monthlyExpensesCop));
  const includePensionOffsetCop = Math.min(
    monthlyExpensesCop,
    clampNonNegative(raw.includePensionOffsetCop),
  );
  const currentSavingsCop = clampNonNegative(raw.currentSavingsCop);
  const monthlyContributionCop = clampNonNegative(raw.monthlyContributionCop);
  const expectedNominalReturnEaPercent = Math.min(
    30,
    Math.max(0, clampNonNegative(raw.expectedNominalReturnEaPercent)),
  );
  const annualColombiaInflationPercent = Math.min(
    20,
    Math.max(0, clampNonNegative(raw.annualColombiaInflationPercent)),
  );
  const annualTrmDevaluationPercent = Math.min(
    15,
    Math.max(-10, Number.isFinite(raw.annualTrmDevaluationPercent) ? raw.annualTrmDevaluationPercent : 0),
  );
  const safeWithdrawalRatePercent = Math.min(
    10,
    Math.max(1.5, clampNonNegative(raw.safeWithdrawalRatePercent) || 4.0),
  );
  const exitTaxDragPercent = Math.min(
    35,
    Math.max(0, clampNonNegative(raw.exitTaxDragPercent)),
  );
  const trmCop =
    Number.isFinite(raw.trmCop) && raw.trmCop > 500
      ? raw.trmCop
      : DEFAULT_ETF_TRM_COP;
  const savingsAccountGrossEaPercent = Math.min(
    25,
    Math.max(0, raw.savingsAccountEaPercent ?? 9.5),
  );
  const savingsAccountNetEaPercent =
    savingsAccountGrossEaPercent * (1 - SAVINGS_RETENTION_RATE);

  const netMonthlyExpensesToCoverCop = Math.max(
    0,
    monthlyExpensesCop - includePensionOffsetCop,
  );
  const annualExpensesTodayCop = netMonthlyExpensesToCoverCop * 12;

  const effectiveSwrPercent = Math.max(
    0.5,
    safeWithdrawalRatePercent * (1 - exitTaxDragPercent / 100),
  );

  const fireNumberTodayCop =
    annualExpensesTodayCop > 0
      ? Math.round(annualExpensesTodayCop / (effectiveSwrPercent / 100))
      : 0;
  const fireNumberTodayUsd = Math.round(fireNumberTodayCop / trmCop);

  const inflationDecimal = annualColombiaInflationPercent / 100;
  const portfolioNominalDecimal = expectedNominalReturnEaPercent / 100;
  const realPortfolioAnnualDecimal = realRateFromNominalAndInflation(
    portfolioNominalDecimal,
    inflationDecimal,
  );

  const savingsNetAnnualDecimal = savingsAccountNetEaPercent / 100;
  const realSavingsAnnualDecimal = realRateFromNominalAndInflation(
    savingsNetAnnualDecimal,
    inflationDecimal,
  );

  const monthsToFire = simulateMonthsToTarget({
    initialRealCop: currentSavingsCop,
    monthlyContributionRealCop: monthlyContributionCop,
    realAnnualDecimal: realPortfolioAnnualDecimal,
    targetRealCop: fireNumberTodayCop,
  });
  const yearsToFire =
    monthsToFire === null ? null : Number((monthsToFire / 12).toFixed(1));

  const monthsToFireSavings = simulateMonthsToTarget({
    initialRealCop: currentSavingsCop,
    monthlyContributionRealCop: monthlyContributionCop,
    realAnnualDecimal: realSavingsAnnualDecimal,
    targetRealCop: fireNumberTodayCop,
  });
  const yearsToFireSavingsOnly =
    monthsToFireSavings === null
      ? null
      : Number((monthsToFireSavings / 12).toFixed(1));

  const fireNumberNominalAtGoalCop =
    monthsToFire === null
      ? Math.round(fireNumberTodayCop * Math.pow(1 + inflationDecimal, 20))
      : Math.round(
          fireNumberTodayCop * Math.pow(1 + inflationDecimal, monthsToFire / 12),
        );

  const currentProgressPercent =
    fireNumberTodayCop > 0
      ? Number(
          Math.min(100, (currentSavingsCop / fireNumberTodayCop) * 100).toFixed(1),
        )
      : 100;
  const missingCapitalTodayCop = Math.max(0, fireNumberTodayCop - currentSavingsCop);

  const coastFireToday10yCop =
    fireNumberTodayCop > 0
      ? Math.round(
          fireNumberTodayCop /
            Math.pow(Math.max(0.5, 1 + realPortfolioAnnualDecimal), 10),
        )
      : 0;

  const monthlySafeWithdrawalTodayCop = Math.round(
    (currentSavingsCop * (effectiveSwrPercent / 100)) / 12,
  );

  const swrOptions = [
    { swrPercent: 3.5, label: "Conservador (3,5%)" },
    { swrPercent: 4.0, label: "Regla clásica (4,0%)" },
    { swrPercent: 4.5, label: "Flexible (4,5%)" },
  ];
  const swrSensitivity: SwrSensitivityScenario[] = swrOptions.map((opt) => {
    const eff = Math.max(0.5, opt.swrPercent * (1 - exitTaxDragPercent / 100));
    const target =
      annualExpensesTodayCop > 0
        ? Math.round(annualExpensesTodayCop / (eff / 100))
        : 0;
    const months = simulateMonthsToTarget({
      initialRealCop: currentSavingsCop,
      monthlyContributionRealCop: monthlyContributionCop,
      realAnnualDecimal: realPortfolioAnnualDecimal,
      targetRealCop: target,
    });
    return {
      swrPercent: opt.swrPercent,
      label: opt.label,
      fireNumberTodayCop: target,
      yearsToFire: months === null ? null : Number((months / 12).toFixed(1)),
    };
  });

  // Serie anual hasta min(MAX_FIRE_YEARS, max(15, ceil(yearsToFire)+3))
  const chartYears = Math.min(
    MAX_FIRE_YEARS,
    Math.max(15, Math.min(35, (monthsToFire ? Math.ceil(monthsToFire / 12) : 25) + 3)),
  );
  const monthlyRealPortfolio = monthlyRateFromAnnual(realPortfolioAnnualDecimal);
  const monthlyRealSavings = monthlyRateFromAnnual(realSavingsAnnualDecimal);

  let balPortfolioReal = currentSavingsCop;
  let balSavingsReal = currentSavingsCop;
  let contributedReal = currentSavingsCop;
  const yearlySeries: FireYearSnapshot[] = [];

  for (let y = 1; y <= chartYears; y += 1) {
    for (let m = 0; m < 12; m += 1) {
      balPortfolioReal =
        balPortfolioReal * (1 + monthlyRealPortfolio) + monthlyContributionCop;
      balSavingsReal =
        balSavingsReal * (1 + monthlyRealSavings) + monthlyContributionCop;
      contributedReal += monthlyContributionCop;
    }
    const inflationFactor = Math.pow(1 + inflationDecimal, y);
    // Nota: trmDevaluation sirve también para estimar resiliencia cambiaria en el copy UI
    void annualTrmDevaluationPercent;
    yearlySeries.push({
      year: y,
      ageOffsetLabel: `Año ${y}`,
      contributedRealCop: Math.round(contributedReal),
      portfolioRealCop: Math.round(balPortfolioReal),
      portfolioNominalCop: Math.round(balPortfolioReal * inflationFactor),
      savingsAccountRealCop: Math.round(balSavingsReal),
      targetFireRealCop: fireNumberTodayCop,
      progressPercent:
        fireNumberTodayCop > 0
          ? Number(
              Math.min(100, (balPortfolioReal / fireNumberTodayCop) * 100).toFixed(1),
            )
          : 100,
    });
  }

  return {
    netMonthlyExpensesToCoverCop,
    annualExpensesTodayCop: Math.round(annualExpensesTodayCop),
    effectiveSwrPercent: Number(effectiveSwrPercent.toFixed(2)),
    fireNumberTodayCop,
    fireNumberTodayUsd,
    fireNumberNominalAtGoalCop,
    currentProgressPercent,
    missingCapitalTodayCop,
    realAnnualReturnPercent: Number((realPortfolioAnnualDecimal * 100).toFixed(2)),
    savingsAccountNetEaPercent: Number(savingsAccountNetEaPercent.toFixed(2)),
    savingsAccountRealReturnPercent: Number(
      (realSavingsAnnualDecimal * 100).toFixed(2),
    ),
    yearsToFire,
    monthsToFire,
    yearsToFireSavingsOnly,
    coastFireToday10yCop,
    monthlySafeWithdrawalTodayCop,
    swrSensitivity,
    yearlySeries,
    reachedWithinMaxHorizon: monthsToFire !== null,
  };
}
