import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "./profitabilityRanking";
import type { ProfitabilityBankKey } from "./profitabilityCopy";
import { calculatefinalAmountLulo } from "./utils";

export const FOGAFIN_COVERAGE_LIMIT_COP = 50_000_000;

export interface EmergencyFundPreset {
  id: string;
  label: string;
  monthlyEssentialExpensesCop: number;
  targetMonths: number;
  currentSavingsCop: number;
  monthlyContributionCop: number;
}

export const EMERGENCY_FUND_PRESETS: EmergencyFundPreset[] = [
  {
    id: "basico-2m",
    label: "Gastos $2,5M/mes · 6 meses ($15M)",
    monthlyEssentialExpensesCop: 2_500_000,
    targetMonths: 6,
    currentSavingsCop: 3_000_000,
    monthlyContributionCop: 800_000,
  },
  {
    id: "hogar-4m",
    label: "Gastos $4M/mes · 6 meses ($24M)",
    monthlyEssentialExpensesCop: 4_000_000,
    targetMonths: 6,
    currentSavingsCop: 6_000_000,
    monthlyContributionCop: 1_500_000,
  },
  {
    id: "supera-fogafin-72m",
    label: "Gastos $8M/mes · 9 meses ($72M · Fogafín)",
    monthlyEssentialExpensesCop: 8_000_000,
    targetMonths: 9,
    currentSavingsCop: 15_000_000,
    monthlyContributionCop: 2_500_000,
  },
  {
    id: "patrimonio-120m",
    label: "Gastos $10M/mes · 12 meses ($120M)",
    monthlyEssentialExpensesCop: 10_000_000,
    targetMonths: 12,
    currentSavingsCop: 20_000_000,
    monthlyContributionCop: 3_000_000,
  },
];

export interface FogafinBankAllocation {
  rank: number;
  key: ProfitabilityBankKey;
  label: string;
  href: string;
  topRateDecimal: number;
  topRateLabel: string;
  allocatedCop: number;
  fogafinProtectedCop: number;
  sharePercent: number;
  isExempt4x1000Candidate: boolean;
  estimatedAnnualNetGainCop: number;
}

export interface EmergencyFundPlanInput {
  monthlyEssentialExpensesCop: number;
  targetMonths: number;
  currentSavingsCop?: number;
  monthlyContributionCop?: number;
  profitability: Partial<ProfitabilityRatesMap> | null | undefined;
  applyGmf4x1000?: boolean;
}

export interface EmergencyFundPlanResult {
  monthlyEssentialExpensesCop: number;
  targetMonths: number;
  targetFundCop: number;
  currentSavingsCop: number;
  gapCop: number;
  progressPercent: number;
  monthlyContributionCop: number;
  estimatedMonthsToGoal: number | null;
  exceedsSingleFogafinLimit: boolean;
  singleBankUnprotectedCop: number;
  recommendedEntitiesCount: number;
  totalFogafinProtectedCop: number;
  fogafinProtectedPercent: number;
  uncoveredOverflowCop: number;
  totalEstimatedAnnualNetGainCop: number;
  weightedNetYieldPercent: number;
  allocations: FogafinBankAllocation[];
}

/**
 * Calcula el fondo de emergencia objetivo en Colombia (gastos esenciales × meses),
 * estima los meses para completarlo y diversifica el capital entre las cuentas
 * mejor ubicadas de `calculadora-de-rentabilidad` sin superar $50M Fogafín por entidad.
 */
export function calculateEmergencyFundPlan(
  input: EmergencyFundPlanInput,
): EmergencyFundPlanResult | null {
  const monthlyEssentialExpensesCop =
    Number.isFinite(input.monthlyEssentialExpensesCop) &&
    input.monthlyEssentialExpensesCop > 0
      ? Math.round(input.monthlyEssentialExpensesCop)
      : 0;
  if (monthlyEssentialExpensesCop <= 0) return null;

  const targetMonths =
    Number.isFinite(input.targetMonths) && input.targetMonths > 0
      ? Math.min(36, Math.max(1, Math.round(input.targetMonths)))
      : 6;

  const targetFundCop = monthlyEssentialExpensesCop * targetMonths;
  const currentSavingsCop =
    Number.isFinite(input.currentSavingsCop) && (input.currentSavingsCop ?? 0) > 0
      ? Math.round(input.currentSavingsCop ?? 0)
      : 0;
  const gapCop = Math.max(0, targetFundCop - currentSavingsCop);
  const progressPercent = Math.min(
    100,
    Math.round((currentSavingsCop / targetFundCop) * 1000) / 10,
  );

  const monthlyContributionCop =
    Number.isFinite(input.monthlyContributionCop) &&
    (input.monthlyContributionCop ?? 0) > 0
      ? Math.round(input.monthlyContributionCop ?? 0)
      : 0;

  const exceedsSingleFogafinLimit = targetFundCop > FOGAFIN_COVERAGE_LIMIT_COP;
  const singleBankUnprotectedCop = Math.max(
    0,
    targetFundCop - FOGAFIN_COVERAGE_LIMIT_COP,
  );

  const ranked = rankProfitabilityBanks({
    profitability: input.profitability,
    capitalCop: Math.min(targetFundCop, FOGAFIN_COVERAGE_LIMIT_COP),
    months: 12,
    applyGmf4x1000: input.applyGmf4x1000 ?? false,
  });

  const allocations: FogafinBankAllocation[] = [];
  let remaining = targetFundCop;
  let totalFogafinProtectedCop = 0;
  let totalEstimatedAnnualNetGainCop = 0;

  for (const bank of ranked) {
    if (remaining <= 0) break;
    const allocatedCop = Math.min(remaining, FOGAFIN_COVERAGE_LIMIT_COP);
    const calc = calculatefinalAmountLulo(
      bank.topRateDecimal * 100,
      12,
      allocatedCop,
    );
    const gmfCop =
      input.applyGmf4x1000 && calc ? Math.round(calc.montoFinal * 0.004) : 0;
    const netFinalCop = calc
      ? Math.max(0, calc.montoFinal - gmfCop)
      : allocatedCop;
    const estimatedAnnualNetGainCop = Math.max(0, netFinalCop - allocatedCop);

    allocations.push({
      rank: allocations.length + 1,
      key: bank.key,
      label: bank.label,
      href: bank.href,
      topRateDecimal: bank.topRateDecimal,
      topRateLabel: bank.topRateLabel,
      allocatedCop,
      fogafinProtectedCop: allocatedCop,
      sharePercent: (allocatedCop / targetFundCop) * 100,
      isExempt4x1000Candidate: allocations.length === 0,
      estimatedAnnualNetGainCop,
    });

    totalFogafinProtectedCop += allocatedCop;
    totalEstimatedAnnualNetGainCop += estimatedAnnualNetGainCop;
    remaining -= allocatedCop;
  }

  const fogafinProtectedPercent =
    targetFundCop > 0
      ? Math.min(
          100,
          Math.round((totalFogafinProtectedCop / targetFundCop) * 1000) / 10,
        )
      : 0;

  const weightedNetYieldPercent =
    totalFogafinProtectedCop > 0
      ? (totalEstimatedAnnualNetGainCop / totalFogafinProtectedCop) * 100
      : 0;

  let estimatedMonthsToGoal: number | null = null;
  if (gapCop <= 0) {
    estimatedMonthsToGoal = 0;
  } else if (monthlyContributionCop > 0) {
    const netAnnualRate = weightedNetYieldPercent / 100;
    const monthlyRate =
      netAnnualRate > 0 ? Math.pow(1 + netAnnualRate, 1 / 12) - 1 : 0;
    let balance = currentSavingsCop;
    let monthsCount = 0;
    while (balance < targetFundCop && monthsCount < 600) {
      balance = balance * (1 + monthlyRate) + monthlyContributionCop;
      monthsCount += 1;
    }
    estimatedMonthsToGoal = monthsCount;
  }

  return {
    monthlyEssentialExpensesCop,
    targetMonths,
    targetFundCop,
    currentSavingsCop,
    gapCop,
    progressPercent,
    monthlyContributionCop,
    estimatedMonthsToGoal,
    exceedsSingleFogafinLimit,
    singleBankUnprotectedCop,
    recommendedEntitiesCount: allocations.length,
    totalFogafinProtectedCop,
    fogafinProtectedPercent,
    uncoveredOverflowCop: remaining,
    totalEstimatedAnnualNetGainCop,
    weightedNetYieldPercent,
    allocations,
  };
}
