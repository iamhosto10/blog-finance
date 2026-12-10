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
  monthlyExpensesCop: number;
  targetMonths: number;
  overrideCapitalCop?: number;
}

export const EMERGENCY_FUND_PRESETS: EmergencyFundPreset[] = [
  {
    id: "basico-2m",
    label: "Gastos $2,5M/mes · 6 meses ($15M)",
    monthlyExpensesCop: 2_500_000,
    targetMonths: 6,
  },
  {
    id: "hogar-5m",
    label: "Gastos $5M/mes · 6 meses ($30M)",
    monthlyExpensesCop: 5_000_000,
    targetMonths: 6,
  },
  {
    id: "supera-fogafin-72m",
    label: "Gastos $8M/mes · 9 meses ($72M · Supera Fogafín)",
    monthlyExpensesCop: 8_000_000,
    targetMonths: 9,
  },
  {
    id: "patrimonio-140m",
    label: "Gastos $12M/mes · 12 meses ($144M · Diversificar)",
    monthlyExpensesCop: 12_000_000,
    targetMonths: 12,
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
  estimatedAnnualNetGainCop: number;
}

export interface EmergencyFundFogafinPlan {
  monthlyExpensesCop: number;
  targetMonths: number;
  recommendedFundCop: number;
  targetCapitalCop: number;
  monthsCoveredByCapital: number;
  exceedsSingleBankFogafin: boolean;
  singleBankUnprotectedCop: number;
  totalProtectedByPlanCop: number;
  uncoveredOverflowCop: number;
  entitiesNeededCount: number;
  totalEstimatedAnnualNetGainCop: number;
  weightedNetYieldPercent: number;
  allocations: FogafinBankAllocation[];
}

/**
 * Calcula la meta del fondo de emergencia (gastos básicos × meses) y distribuye
 * automáticamente el capital entre las cuentas mejor ubicadas de
 * `calculadora-de-rentabilidad` respetando el tope Fogafín de $50M COP por entidad.
 */
export function calculateEmergencyFundAndFogafinPlan(options: {
  profitability: Partial<ProfitabilityRatesMap> | null | undefined;
  monthlyExpensesCop: number;
  targetMonths: number;
  capitalToDistributeCop?: number;
  applyGmf4x1000?: boolean;
}): EmergencyFundFogafinPlan | null {
  const safeMonthlyExpenses =
    Number.isFinite(options.monthlyExpensesCop) && options.monthlyExpensesCop > 0
      ? Math.round(options.monthlyExpensesCop)
      : 0;
  const safeMonths =
    Number.isFinite(options.targetMonths) && options.targetMonths > 0
      ? Math.min(36, Math.max(1, Math.round(options.targetMonths)))
      : 6;

  if (safeMonthlyExpenses <= 0) return null;

  const recommendedFundCop = safeMonthlyExpenses * safeMonths;
  const customCapital =
    options.capitalToDistributeCop !== undefined &&
    Number.isFinite(options.capitalToDistributeCop) &&
    options.capitalToDistributeCop > 0
      ? Math.round(options.capitalToDistributeCop)
      : 0;
  const targetCapitalCop =
    customCapital > 0 ? customCapital : recommendedFundCop;

  const monthsCoveredByCapital = targetCapitalCop / safeMonthlyExpenses;
  const exceedsSingleBankFogafin =
    targetCapitalCop > FOGAFIN_COVERAGE_LIMIT_COP;
  const singleBankUnprotectedCop = Math.max(
    0,
    targetCapitalCop - FOGAFIN_COVERAGE_LIMIT_COP,
  );

  const ranked = rankProfitabilityBanks({
    profitability: options.profitability,
    capitalCop: Math.min(targetCapitalCop, FOGAFIN_COVERAGE_LIMIT_COP),
    months: 12,
    applyGmf4x1000: options.applyGmf4x1000 ?? false,
  });

  const allocations: FogafinBankAllocation[] = [];
  let remaining = targetCapitalCop;
  let totalProtectedByPlanCop = 0;
  let totalEstimatedAnnualNetGainCop = 0;

  for (const bank of ranked) {
    if (remaining <= 0) break;
    const allocatedCop = Math.min(remaining, FOGAFIN_COVERAGE_LIMIT_COP);
    const calc = calculatefinalAmountLulo(
      bank.topRateDecimal * 100,
      12,
      allocatedCop,
    );
    const gmfCop = options.applyGmf4x1000 && calc
      ? Math.round(calc.montoFinal * 0.004)
      : 0;
    const netFinalCop = calc ? Math.max(0, calc.montoFinal - gmfCop) : allocatedCop;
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
      sharePercent: (allocatedCop / targetCapitalCop) * 100,
      estimatedAnnualNetGainCop,
    });

    totalProtectedByPlanCop += allocatedCop;
    totalEstimatedAnnualNetGainCop += estimatedAnnualNetGainCop;
    remaining -= allocatedCop;
  }

  const weightedNetYieldPercent =
    totalProtectedByPlanCop > 0
      ? (totalEstimatedAnnualNetGainCop / totalProtectedByPlanCop) * 100
      : 0;

  return {
    monthlyExpensesCop: safeMonthlyExpenses,
    targetMonths: safeMonths,
    recommendedFundCop,
    targetCapitalCop,
    monthsCoveredByCapital,
    exceedsSingleBankFogafin,
    singleBankUnprotectedCop,
    totalProtectedByPlanCop,
    uncoveredOverflowCop: remaining,
    entitiesNeededCount: allocations.length,
    totalEstimatedAnnualNetGainCop,
    weightedNetYieldPercent,
    allocations,
  };
}
