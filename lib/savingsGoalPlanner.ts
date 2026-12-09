export interface SavingsGoalPlanInput {
  targetAmountCop: number;
  initialCapitalCop: number;
  months: number;
  annualYieldEaPercent: number;
  annualInflationPercent: number;
  adjustTargetForInflation?: boolean;
}

export interface SavingsGoalPlanResult {
  targetTodayCop: number;
  inflationAdjustedTargetCop: number;
  inflationErosionCop: number;
  initialCapitalCop: number;
  initialCapitalFutureValueCop: number;
  gapToSaveCop: number;
  requiredMonthlyDepositCop: number;
  requiredBiweeklyDepositCop: number;
  totalPersonalContributionsCop: number;
  projectedNominalBalanceCop: number;
  projectedInterestEarnedCop: number;
  projectedRealPurchasingPowerCop: number;
  realAnnualReturnPercent: number;
  months: number;
  annualYieldEaPercent: number;
  annualInflationPercent: number;
  adjustTargetForInflation: boolean;
  goalAlreadyCoveredByInitial: boolean;
}

export interface SavingsGoalPreset {
  id: string;
  label: string;
  targetAmountCop: number;
  initialCapitalCop: number;
  months: number;
  annualYieldEaPercent: number;
  annualInflationPercent: number;
}

export interface CalculatorQuickPreset {
  id: string;
  label: string;
  initialAmount: number;
  years: number;
  interest: number;
  contributions: number;
}

export const INFLATION_IPC_PRESETS_CO = [4.0, 5.2, 6.5];

export const SAVINGS_GOAL_PRESETS: SavingsGoalPreset[] = [
  {
    id: "emergencia",
    label: "Fondo emergencia ($15M / 18m)",
    targetAmountCop: 15_000_000,
    initialCapitalCop: 1_500_000,
    months: 18,
    annualYieldEaPercent: 9.5,
    annualInflationPercent: 5.2,
  },
  {
    id: "viaje-estudio",
    label: "Viaje o posgrado ($20M / 12m)",
    targetAmountCop: 20_000_000,
    initialCapitalCop: 2_000_000,
    months: 12,
    annualYieldEaPercent: 9.5,
    annualInflationPercent: 5.2,
  },
  {
    id: "cuota-inicial",
    label: "Cuota inicial ($45M / 36m)",
    targetAmountCop: 45_000_000,
    initialCapitalCop: 5_000_000,
    months: 36,
    annualYieldEaPercent: 10.0,
    annualInflationPercent: 5.2,
  },
  {
    id: "patrimonio",
    label: "Patrimonio ($100M / 60m)",
    targetAmountCop: 100_000_000,
    initialCapitalCop: 10_000_000,
    months: 60,
    annualYieldEaPercent: 10.5,
    annualInflationPercent: 5.0,
  },
];

export const SAVINGS_CALCULATOR_PRESETS: CalculatorQuickPreset[] = [
  {
    id: "emergencia-12m",
    label: "Fondo emergencia ($1M + $400k/mes · 2 años)",
    initialAmount: 1_000_000,
    years: 2,
    interest: 9.5,
    contributions: 400_000,
  },
  {
    id: "cuenta-ea-3y",
    label: "Cuenta remunerada ($5M + $600k/mes · 3 años)",
    initialAmount: 5_000_000,
    years: 3,
    interest: 10,
    contributions: 600_000,
  },
  {
    id: "patrimonio-5y",
    label: "Meta 5 años ($10M + $800k/mes · 10.5% EA)",
    initialAmount: 10_000_000,
    years: 5,
    interest: 10.5,
    contributions: 800_000,
  },
];

/**
 * Calcula cuánto ahorrar cada mes (y por quincena) en Colombia para alcanzar una meta
 * en COP manteniendo o no el poder adquisitivo frente a la inflación anual (IPC).
 */
export function calculateSavingsGoalPlan(
  input: SavingsGoalPlanInput,
): SavingsGoalPlanResult | null {
  const safeTarget =
    Number.isFinite(input.targetAmountCop) && input.targetAmountCop > 0
      ? Math.round(input.targetAmountCop)
      : 0;
  const safeInitial =
    Number.isFinite(input.initialCapitalCop) && input.initialCapitalCop >= 0
      ? Math.round(input.initialCapitalCop)
      : 0;
  const safeMonths =
    Number.isFinite(input.months) && input.months > 0
      ? Math.min(Math.floor(input.months), 600)
      : 0;
  const safeEa =
    Number.isFinite(input.annualYieldEaPercent) && input.annualYieldEaPercent >= 0
      ? Math.min(input.annualYieldEaPercent, 60)
      : -1;
  const safeInflation =
    Number.isFinite(input.annualInflationPercent) && input.annualInflationPercent >= 0
      ? Math.min(input.annualInflationPercent, 40)
      : -1;

  if (safeTarget <= 0 || safeMonths <= 0 || safeEa < 0 || safeInflation < 0) {
    return null;
  }

  const adjustTargetForInflation = input.adjustTargetForInflation ?? true;
  const years = safeMonths / 12;
  const inflationFactor = Math.pow(1 + safeInflation / 100, years);
  const inflationAdjustedTargetCop = adjustTargetForInflation
    ? Math.round(safeTarget * inflationFactor)
    : safeTarget;
  const inflationErosionCop = Math.max(0, inflationAdjustedTargetCop - safeTarget);

  const monthlyRate = Math.pow(1 + safeEa / 100, 1 / 12) - 1;
  const growthFactor = Math.pow(1 + monthlyRate, safeMonths);
  const initialCapitalFutureValueCop = Math.round(safeInitial * growthFactor);
  const gapToSaveCop = Math.max(0, inflationAdjustedTargetCop - initialCapitalFutureValueCop);
  const goalAlreadyCoveredByInitial = gapToSaveCop === 0;

  let requiredMonthlyDepositCop = 0;
  if (gapToSaveCop > 0) {
    if (monthlyRate <= 0) {
      requiredMonthlyDepositCop = Math.ceil(gapToSaveCop / safeMonths);
    } else {
      const annuityFactor = (growthFactor - 1) / monthlyRate;
      requiredMonthlyDepositCop = Math.ceil(gapToSaveCop / annuityFactor);
    }
  }

  const requiredBiweeklyDepositCop = Math.ceil(requiredMonthlyDepositCop / 2);
  const fvDeposits =
    monthlyRate <= 0
      ? requiredMonthlyDepositCop * safeMonths
      : requiredMonthlyDepositCop * ((growthFactor - 1) / monthlyRate);

  const projectedNominalBalanceCop = Math.round(
    initialCapitalFutureValueCop + fvDeposits,
  );
  const totalPersonalContributionsCop =
    safeInitial + requiredMonthlyDepositCop * safeMonths;
  const projectedInterestEarnedCop = Math.max(
    0,
    projectedNominalBalanceCop - totalPersonalContributionsCop,
  );
  const projectedRealPurchasingPowerCop = Math.round(
    projectedNominalBalanceCop / inflationFactor,
  );
  const realAnnualReturnPercent =
    ((1 + safeEa / 100) / (1 + safeInflation / 100) - 1) * 100;

  return {
    targetTodayCop: safeTarget,
    inflationAdjustedTargetCop,
    inflationErosionCop,
    initialCapitalCop: safeInitial,
    initialCapitalFutureValueCop,
    gapToSaveCop,
    requiredMonthlyDepositCop,
    requiredBiweeklyDepositCop,
    totalPersonalContributionsCop,
    projectedNominalBalanceCop,
    projectedInterestEarnedCop,
    projectedRealPurchasingPowerCop,
    realAnnualReturnPercent,
    months: safeMonths,
    annualYieldEaPercent: safeEa,
    annualInflationPercent: safeInflation,
    adjustTargetForInflation,
    goalAlreadyCoveredByInitial,
  };
}
