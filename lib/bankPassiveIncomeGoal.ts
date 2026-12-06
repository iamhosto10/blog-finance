export const DAILY_UVT_RETENTION_THRESHOLD_COP = 2739;
export const MONTHLY_RETENTION_RATE = 0.07;
export const GMF_4X1000_RATE = 0.004;

export const MONTHLY_GOAL_PRESETS_COP = [
  100_000,
  300_000,
  500_000,
  1_000_000,
  2_000_000,
] as const;

export const BANK_QUICK_AMOUNTS_COP = [
  2_000_000,
  5_000_000,
  10_000_000,
  25_000_000,
] as const;

export const BANK_QUICK_MONTHS = [3, 6, 12] as const;
export const NU_QUICK_DAYS = [30, 90, 180, 360] as const;

export interface PassiveIncomeGoalInput {
  monthlyNetGoalCop: number;
  annualRateDecimal: number;
}

export interface PassiveIncomeGoalResult {
  monthlyNetGoalCop: number;
  annualRateDecimal: number;
  annualRatePercent: number;
  monthlyRateDecimal: number;
  requiredCapitalCop: number;
  monthlyGrossInterestCop: number;
  monthlyRetentionCop: number;
  dailyGrossInterestCop: number;
  retentionApplied: boolean;
  annualNetProjectionCop: number;
  gmf4x1000EntryCop: number;
  daysToRecoverGmf: number;
}

export function resolveSelectedAnnualRate(
  rates: number[] | undefined,
  selectedIndex: number = 0,
): number | null {
  if (!Array.isArray(rates)) return null;
  const valid = rates.filter(
    (r) => typeof r === "number" && Number.isFinite(r) && r > 0,
  );
  if (valid.length === 0) return null;
  const candidate = rates[selectedIndex];
  if (
    typeof candidate === "number" &&
    Number.isFinite(candidate) &&
    candidate > 0
  ) {
    return candidate;
  }
  return Math.max(...valid);
}

export function calculateRequiredCapitalForMonthlyIncome({
  monthlyNetGoalCop,
  annualRateDecimal,
}: PassiveIncomeGoalInput): PassiveIncomeGoalResult | null {
  if (
    !Number.isFinite(monthlyNetGoalCop) ||
    monthlyNetGoalCop <= 0 ||
    !Number.isFinite(annualRateDecimal) ||
    annualRateDecimal <= 0
  ) {
    return null;
  }

  const monthlyRateDecimal = Math.pow(1 + annualRateDecimal, 1 / 12) - 1;
  if (!Number.isFinite(monthlyRateDecimal) || monthlyRateDecimal <= 0) {
    return null;
  }

  const exemptMonthlyGrossCap = DAILY_UVT_RETENTION_THRESHOLD_COP * 30;
  const retentionApplied = monthlyNetGoalCop > exemptMonthlyGrossCap;

  const monthlyGrossInterestExact = retentionApplied
    ? monthlyNetGoalCop / (1 - MONTHLY_RETENTION_RATE)
    : monthlyNetGoalCop;

  const requiredCapitalCop = Math.ceil(
    monthlyGrossInterestExact / monthlyRateDecimal,
  );
  const monthlyGrossInterestCop = Math.round(
    requiredCapitalCop * monthlyRateDecimal,
  );
  const dailyGrossInterestCop = Math.round(monthlyGrossInterestCop / 30);
  const monthlyRetentionCop = retentionApplied
    ? Math.round(monthlyGrossInterestCop * MONTHLY_RETENTION_RATE)
    : 0;
  const annualNetProjectionCop = Math.round(
    (monthlyGrossInterestCop - monthlyRetentionCop) * 12,
  );
  const gmf4x1000EntryCop = Math.round(requiredCapitalCop * GMF_4X1000_RATE);
  const dailyNetInterest = Math.max(
    1,
    Math.round((monthlyGrossInterestCop - monthlyRetentionCop) / 30),
  );
  const daysToRecoverGmf = Math.ceil(gmf4x1000EntryCop / dailyNetInterest);

  return {
    monthlyNetGoalCop: Math.round(monthlyNetGoalCop),
    annualRateDecimal,
    annualRatePercent: Number((annualRateDecimal * 100).toFixed(2)),
    monthlyRateDecimal,
    requiredCapitalCop,
    monthlyGrossInterestCop,
    monthlyRetentionCop,
    dailyGrossInterestCop,
    retentionApplied,
    annualNetProjectionCop,
    gmf4x1000EntryCop,
    daysToRecoverGmf,
  };
}
