import { DEFAULT_UVT_2026 } from "./gmf4x1000Helpers";

export const GMF_EXEMPT_UVT_2026 = 350;
export const GMF_EXEMPT_CAP_2026_COP = GMF_EXEMPT_UVT_2026 * DEFAULT_UVT_2026;

export type BudgetPayFrequency = "quincenal" | "mensual";
export type BudgetRuleId =
  | "50_30_20"
  | "60_20_20"
  | "50_20_30"
  | "personalizado";

export interface Budget503020Input {
  netIncomeCop: number;
  payFrequency: BudgetPayFrequency;
  ruleId: BudgetRuleId;
  customNeedsPct?: number;
  customWantsPct?: number;
  customSavingsPct?: number;
  actualNeedsMonthlyCop: number;
  actualWantsMonthlyCop: number;
  actualDebtPaymentMonthlyCop: number;
  hasHighInterestDebt: boolean;
  accountEaPercent?: number;
}

export interface BudgetBucketSummary {
  pct: number;
  monthlyTargetCop: number;
  biweeklyTargetCop: number;
  actualMonthlyCop: number;
  deltaMonthlyCop: number;
  actualPctOfIncome: number;
  withinTarget: boolean;
}

export interface Budget503020Preset {
  id: string;
  label: string;
  netIncomeCop: number;
  payFrequency: BudgetPayFrequency;
  ruleId: BudgetRuleId;
  actualNeedsMonthlyCop: number;
  actualWantsMonthlyCop: number;
  actualDebtPaymentMonthlyCop: number;
  hasHighInterestDebt: boolean;
}

export interface Budget503020Result {
  payFrequency: BudgetPayFrequency;
  monthlyIncomeCop: number;
  biweeklyIncomeCop: number;
  rulePct: {
    needs: number;
    wants: number;
    savings: number;
  };
  needs: BudgetBucketSummary;
  wants: BudgetBucketSummary;
  savingsAndDebt: BudgetBucketSummary;
  actualRemainingCashCop: number;
  cajitasAllocation: {
    emergencyMonthlyCop: number;
    emergencyBiweeklyCop: number;
    debtExtraMonthlyCop: number;
    debtExtraBiweeklyCop: number;
    investmentMonthlyCop: number;
    investmentBiweeklyCop: number;
  };
  accountNetEaPercent: number;
  projected12MonthsContributionsCop: number;
  projected12MonthsBalanceCop: number;
  projected12MonthsInterestCop: number;
  exceedsGmfExemptCap: boolean;
  gmfExemptCapCop: number;
}

export const BUDGET_RULES: Record<
  Exclude<BudgetRuleId, "personalizado">,
  { label: string; needs: number; wants: number; savings: number; hint: string }
> = {
  "50_30_20": {
    label: "50 / 30 / 20 Clásica",
    needs: 50,
    wants: 30,
    savings: 20,
    hint: "Equilibrio estándar entre fijos, disfrute y ahorro.",
  },
  "60_20_20": {
    label: "60 / 20 / 20 Arriendo alto",
    needs: 60,
    wants: 20,
    savings: 20,
    hint: "Útil en ciudades con arriendo/transporte más costosos.",
  },
  "50_20_30": {
    label: "50 / 20 / 30 Acelerada",
    needs: 50,
    wants: 20,
    savings: 30,
    hint: "Prioriza salir de deudas o acelerar fondo de vivienda.",
  },
};

export const BUDGET_50_30_20_PRESETS: Budget503020Preset[] = [
  {
    id: "quincena-2m",
    label: "Quincena $2.000.000 ($4M/mes)",
    netIncomeCop: 2_000_000,
    payFrequency: "quincenal",
    ruleId: "50_30_20",
    actualNeedsMonthlyCop: 2_050_000,
    actualWantsMonthlyCop: 1_100_000,
    actualDebtPaymentMonthlyCop: 350_000,
    hasHighInterestDebt: true,
  },
  {
    id: "salario-minimo",
    label: "1 SMMLV ($1,75M/mes · 60/20/20)",
    netIncomeCop: 1_750_905,
    payFrequency: "mensual",
    ruleId: "60_20_20",
    actualNeedsMonthlyCop: 1_100_000,
    actualWantsMonthlyCop: 320_000,
    actualDebtPaymentMonthlyCop: 0,
    hasHighInterestDebt: false,
  },
  {
    id: "profesional-7m",
    label: "Profesional $7.000.000/mes (50/20/30)",
    netIncomeCop: 7_000_000,
    payFrequency: "mensual",
    ruleId: "50_20_30",
    actualNeedsMonthlyCop: 3_300_000,
    actualWantsMonthlyCop: 1_400_000,
    actualDebtPaymentMonthlyCop: 600_000,
    hasHighInterestDebt: false,
  },
  {
    id: "ingreso-alto-20m",
    label: "Quincena $10M ($20M/mes · Tope 4x1000)",
    netIncomeCop: 10_000_000,
    payFrequency: "quincenal",
    ruleId: "50_20_30",
    actualNeedsMonthlyCop: 9_000_000,
    actualWantsMonthlyCop: 3_800_000,
    actualDebtPaymentMonthlyCop: 0,
    hasHighInterestDebt: false,
  },
];

function clampNonNegative(value: number | undefined): number {
  if (!Number.isFinite(value) || (value ?? 0) < 0) return 0;
  return Math.round(value!);
}

function normalizePercentages(input: Budget503020Input): {
  needs: number;
  wants: number;
  savings: number;
} {
  if (input.ruleId !== "personalizado") {
    const preset = BUDGET_RULES[input.ruleId];
    return {
      needs: preset.needs,
      wants: preset.wants,
      savings: preset.savings,
    };
  }

  const rawNeeds = Math.max(0, Number(input.customNeedsPct) || 0);
  const rawWants = Math.max(0, Number(input.customWantsPct) || 0);
  const rawSavings = Math.max(0, Number(input.customSavingsPct) || 0);
  const total = rawNeeds + rawWants + rawSavings;
  if (total <= 0) {
    return { needs: 50, wants: 30, savings: 20 };
  }
  const needs = Math.round((rawNeeds / total) * 100);
  const wants = Math.round((rawWants / total) * 100);
  const savings = Math.max(0, 100 - needs - wants);
  return { needs, wants, savings };
}

/**
 * Calcula la distribución quincenal y mensual 50/30/20 (o regla ajustada),
 * compara contra gastos reales actuales, arma el reparto en cajitas
 * y proyecta el ahorro a 12 meses en cuenta remunerada EA neta.
 */
export function calculateBudget503020(
  input: Budget503020Input,
): Budget503020Result | null {
  const baseIncome = clampNonNegative(input.netIncomeCop);
  if (baseIncome <= 0) return null;

  const monthlyIncomeCop =
    input.payFrequency === "quincenal" ? baseIncome * 2 : baseIncome;
  const biweeklyIncomeCop = Math.round(monthlyIncomeCop / 2);

  const rulePct = normalizePercentages(input);

  const buildBucket = (
    pct: number,
    actualMonthlyCop: number,
    isSavingsBucket: boolean,
  ): BudgetBucketSummary => {
    const monthlyTargetCop = Math.round((monthlyIncomeCop * pct) / 100);
    const biweeklyTargetCop = Math.round(monthlyTargetCop / 2);
    const deltaMonthlyCop = monthlyTargetCop - actualMonthlyCop;
    const actualPctOfIncome = Number(
      ((actualMonthlyCop / monthlyIncomeCop) * 100).toFixed(1),
    );
    const withinTarget = isSavingsBucket
      ? actualMonthlyCop >= monthlyTargetCop
      : actualMonthlyCop <= monthlyTargetCop;

    return {
      pct,
      monthlyTargetCop,
      biweeklyTargetCop,
      actualMonthlyCop,
      deltaMonthlyCop,
      actualPctOfIncome,
      withinTarget,
    };
  };

  const actualNeedsMonthlyCop = clampNonNegative(input.actualNeedsMonthlyCop);
  const actualWantsMonthlyCop = clampNonNegative(input.actualWantsMonthlyCop);
  const actualDebtPaymentMonthlyCop = clampNonNegative(
    input.actualDebtPaymentMonthlyCop,
  );

  const needs = buildBucket(rulePct.needs, actualNeedsMonthlyCop, false);
  const wants = buildBucket(rulePct.wants, actualWantsMonthlyCop, false);

  const actualRemainingCashCop =
    monthlyIncomeCop -
    actualNeedsMonthlyCop -
    actualWantsMonthlyCop -
    actualDebtPaymentMonthlyCop;

  const actualSavingsPlusDebtCop = Math.max(
    0,
    monthlyIncomeCop - actualNeedsMonthlyCop - actualWantsMonthlyCop,
  );
  const savingsAndDebt = buildBucket(
    rulePct.savings,
    actualSavingsPlusDebtCop,
    true,
  );

  // Reparto sugerido en cajitas para la meta de ahorro/inversión
  const targetSavingsCop = savingsAndDebt.monthlyTargetCop;
  const emergencyMonthlyCop = input.hasHighInterestDebt
    ? Math.round(targetSavingsCop * 0.4)
    : Math.round(targetSavingsCop * 0.6);
  const debtExtraMonthlyCop = input.hasHighInterestDebt
    ? Math.round(targetSavingsCop * 0.5)
    : 0;
  const investmentMonthlyCop = Math.max(
    0,
    targetSavingsCop - emergencyMonthlyCop - debtExtraMonthlyCop,
  );

  const rawEaPercent =
    Number.isFinite(input.accountEaPercent) && (input.accountEaPercent ?? 0) > 0
      ? input.accountEaPercent!
      : 9.5;
  const netEaDecimal = (rawEaPercent / 100) * 0.93;
  const accountNetEaPercent = Number((netEaDecimal * 100).toFixed(2));
  const monthlyRate = Math.pow(1 + netEaDecimal, 1 / 12) - 1;

  const monthlySavingsForProjection =
    emergencyMonthlyCop + investmentMonthlyCop;
  let balance = 0;
  for (let m = 0; m < 12; m += 1) {
    balance = (balance + monthlySavingsForProjection) * (1 + monthlyRate);
  }
  const projected12MonthsContributionsCop = monthlySavingsForProjection * 12;
  const projected12MonthsBalanceCop = Math.round(balance);
  const projected12MonthsInterestCop = Math.max(
    0,
    projected12MonthsBalanceCop - projected12MonthsContributionsCop,
  );

  return {
    payFrequency: input.payFrequency,
    monthlyIncomeCop,
    biweeklyIncomeCop,
    rulePct,
    needs,
    wants,
    savingsAndDebt,
    actualRemainingCashCop,
    cajitasAllocation: {
      emergencyMonthlyCop,
      emergencyBiweeklyCop: Math.round(emergencyMonthlyCop / 2),
      debtExtraMonthlyCop,
      debtExtraBiweeklyCop: Math.round(debtExtraMonthlyCop / 2),
      investmentMonthlyCop,
      investmentBiweeklyCop: Math.round(investmentMonthlyCop / 2),
    },
    accountNetEaPercent,
    projected12MonthsContributionsCop,
    projected12MonthsBalanceCop,
    projected12MonthsInterestCop,
    exceedsGmfExemptCap: monthlyIncomeCop > GMF_EXEMPT_CAP_2026_COP,
    gmfExemptCapCop: GMF_EXEMPT_CAP_2026_COP,
  };
}
