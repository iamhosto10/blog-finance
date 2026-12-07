export interface SavingsGoalInput {
  goalAmountCop: number;
  initialAmountCop: number;
  years: number;
  annualEaPercent: number;
  inflationPercent: number;
}

export interface SavingsGoalResult {
  goalAmountCop: number;
  initialAmountCop: number;
  years: number;
  months: number;
  annualEaPercent: number;
  inflationPercent: number;
  monthlyRatePercent: number;
  realAnnualRatePercent: number;
  requiredMonthlyDepositCop: number;
  totalContributionsCop: number;
  totalInterestCop: number;
  interestSharePercent: number;
  /** Poder adquisitivo real de la meta nominal en pesos de hoy tras descontar IPC. */
  realGoalInTodayCop: number;
  /** Meta nominal ajustada que necesitarías juntar para conservar el poder adquisitivo de hoy. */
  inflationAdjustedGoalCop: number;
  /** Ahorro mensual necesario si quisieras que tu meta mantenga su poder adquisitivo real de hoy. */
  requiredMonthlyDepositRealCop: number;
  /** Pérdida de poder adquisitivo de la meta nominal frente al dinero guardado al 0%. */
  idleCashPurchasingPowerTodayCop: number;
  goalAlreadyCoveredByInitial: boolean;
}

export interface SavingsGoalPreset {
  id: string;
  label: string;
  goalAmountCop: number;
  initialAmountCop: number;
  years: number;
  annualEaPercent: number;
}

export interface CalculatorScenarioPreset {
  id: string;
  label: string;
  initialAmount: string;
  years: number;
  interest: string;
  contributions: string;
  variance?: string;
}

export const SAVINGS_GOAL_PRESETS: SavingsGoalPreset[] = [
  {
    id: "emergencia-12m",
    label: "Fondo emergencia ($12M)",
    goalAmountCop: 12_000_000,
    initialAmountCop: 2_000_000,
    years: 2,
    annualEaPercent: 9.5,
  },
  {
    id: "cuota-inicial-40m",
    label: "Cuota inicial ($40M)",
    goalAmountCop: 40_000_000,
    initialAmountCop: 6_000_000,
    years: 4,
    annualEaPercent: 10.2,
  },
  {
    id: "inversion-100m",
    label: "Capital $100M (8 años)",
    goalAmountCop: 100_000_000,
    initialAmountCop: 10_000_000,
    years: 8,
    annualEaPercent: 10.5,
  },
  {
    id: "viaje-estudio-8m",
    label: "Viaje o curso ($8M)",
    goalAmountCop: 8_000_000,
    initialAmountCop: 1_000_000,
    years: 1,
    annualEaPercent: 9.2,
  },
];

export const INFLATION_PRESETS_CO = [
  { label: "IPC bajo (3,5%)", value: 3.5 },
  { label: "IPC base (5,0%)", value: 5.0 },
  { label: "IPC alto (6,5%)", value: 6.5 },
];

export const SAVINGS_CALCULATOR_SCENARIOS: CalculatorScenarioPreset[] = [
  {
    id: "emergencia-2a",
    label: "Fondo de emergencia ($2M + $400k/mes)",
    initialAmount: "2,000,000",
    years: 2,
    interest: "9.5",
    contributions: "400,000",
  },
  {
    id: "cuota-vivienda-5a",
    label: "Cuota inicial vivienda ($5M + $800k/mes)",
    initialAmount: "5,000,000",
    years: 5,
    interest: "10.2",
    contributions: "800,000",
  },
  {
    id: "patrimonio-10a",
    label: "Portafolio 10 años ($10M + $600k/mes)",
    initialAmount: "10,000,000",
    years: 10,
    interest: "11",
    contributions: "600,000",
    variance: "2",
  },
];

function sanitizePositive(value: number, fallback: number): number {
  if (!Number.isFinite(value) || value <= 0) return fallback;
  return value;
}

function sanitizeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

function solveMonthlyDeposit(
  targetCop: number,
  initialCop: number,
  months: number,
  monthlyRate: number,
): number {
  if (months <= 0) return 0;

  if (monthlyRate <= 0) {
    const remaining = Math.max(0, targetCop - initialCop);
    return remaining / months;
  }

  const growthFactor = Math.pow(1 + monthlyRate, months);
  const futureInitial = initialCop * growthFactor;
  if (futureInitial >= targetCop) return 0;

  const annuityFactor = (growthFactor - 1) / monthlyRate;
  return Math.max(0, (targetCop - futureInitial) / annuityFactor);
}

/**
 * Calcula cuánto ahorrar mensualmente para alcanzar una meta en COP usando tasa EA
 * y estima el impacto de la inflación colombiana (IPC) sobre el poder adquisitivo real.
 */
export function calculateMonthlySavingsForGoal(
  input: SavingsGoalInput,
): SavingsGoalResult {
  const goalAmountCop = sanitizePositive(input.goalAmountCop, 1_000_000);
  const initialAmountCop = sanitizeNonNegative(input.initialAmountCop);
  const years = Math.min(40, Math.max(1, Math.round(sanitizePositive(input.years, 1))));
  const annualEaPercent = Math.min(40, sanitizeNonNegative(input.annualEaPercent));
  const inflationPercent = Math.min(25, sanitizeNonNegative(input.inflationPercent));

  const months = years * 12;
  const eaDecimal = annualEaPercent / 100;
  const ipcDecimal = inflationPercent / 100;

  const monthlyRate = eaDecimal > 0 ? Math.pow(1 + eaDecimal, 1 / 12) - 1 : 0;
  const realAnnualRate = (1 + eaDecimal) / (1 + ipcDecimal) - 1;

  const requiredMonthlyDepositCop = Math.round(
    solveMonthlyDeposit(goalAmountCop, initialAmountCop, months, monthlyRate),
  );

  const inflationFactor = Math.pow(1 + ipcDecimal, years);
  const realGoalInTodayCop = Math.round(goalAmountCop / inflationFactor);
  const inflationAdjustedGoalCop = Math.round(goalAmountCop * inflationFactor);
  const requiredMonthlyDepositRealCop = Math.round(
    solveMonthlyDeposit(inflationAdjustedGoalCop, initialAmountCop, months, monthlyRate),
  );

  const futureInitial = initialAmountCop * Math.pow(1 + monthlyRate, months);
  const goalAlreadyCoveredByInitial = futureInitial >= goalAmountCop;

  const totalMonthlyDeposited = requiredMonthlyDepositCop * months;
  const totalContributionsCop = Math.round(initialAmountCop + totalMonthlyDeposited);
  const totalInterestCop = Math.max(
    0,
    Math.round(goalAmountCop - totalContributionsCop),
  );
  const interestSharePercent =
    goalAmountCop > 0
      ? Number(((totalInterestCop / goalAmountCop) * 100).toFixed(1))
      : 0;

  const idleCashPurchasingPowerTodayCop = Math.round(
    totalContributionsCop / inflationFactor,
  );

  return {
    goalAmountCop: Math.round(goalAmountCop),
    initialAmountCop: Math.round(initialAmountCop),
    years,
    months,
    annualEaPercent: Number(annualEaPercent.toFixed(2)),
    inflationPercent: Number(inflationPercent.toFixed(2)),
    monthlyRatePercent: Number((monthlyRate * 100).toFixed(3)),
    realAnnualRatePercent: Number((realAnnualRate * 100).toFixed(2)),
    requiredMonthlyDepositCop,
    totalContributionsCop,
    totalInterestCop,
    interestSharePercent,
    realGoalInTodayCop,
    inflationAdjustedGoalCop,
    requiredMonthlyDepositRealCop,
    idleCashPurchasingPowerTodayCop,
    goalAlreadyCoveredByInitial,
  };
}

