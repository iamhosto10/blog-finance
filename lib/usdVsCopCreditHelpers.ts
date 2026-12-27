import { GMF_4X1000_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { computeMonthlyPayment } from "./creditAndHousingHelpers";
import { DEFAULT_ETF_TRM_COP } from "./etfInvestmentHelpers";

export interface UsdVsCopCreditInput {
  loanAmountCop: number;
  termMonths: number;
  copEaPercent: number;
  usdEaPercent: number;
  initialTrmCop: number;
  annualDevaluationPercent: number;
  fxConversionSpreadPercent: number;
  includeGmfOnUsdPayments: boolean;
  monthlyInsuranceCop: number;
  savingsAccountEaPercent?: number;
}

export interface UsdVsCopPreset {
  id: string;
  label: string;
  description: string;
  loanAmountCop: number;
  termMonths: number;
  copEaPercent: number;
  usdEaPercent: number;
  annualDevaluationPercent: number;
  fxConversionSpreadPercent: number;
  includeGmfOnUsdPayments: boolean;
  monthlyInsuranceCop: number;
}

export interface UsdVsCopYearPoint {
  year: number;
  projectedTrmCop: number;
  copAnnualPaidCop: number;
  usdAnnualPaidCop: number;
  copRemainingCop: number;
  usdRemainingCopAtTrm: number;
  cumulativeDiffCop: number;
}

export interface UsdVsCopCreditResult {
  loanAmountCop: number;
  principalUsd: number;
  termMonths: number;
  initialTrmCop: number;
  finalProjectedTrmCop: number;
  copEaPercent: number;
  usdEaPercent: number;
  annualDevaluationPercent: number;
  fxConversionSpreadPercent: number;
  includeGmfOnUsdPayments: boolean;
  monthlyInsuranceCop: number;
  savingsAccountEaPercent: number;
  copMonthlyPaymentCop: number;
  copTotalInterestCop: number;
  copTotalPaidCop: number;
  usdMonthlyPaymentUsd: number;
  usdFirstMonthPaymentCop: number;
  usdLastMonthPaymentCop: number;
  usdAverageMonthlyCop: number;
  usdTotalPaidCop: number;
  usdTotalFxAndGmfCostCop: number;
  usdImplicitEffectiveCopEaPercent: number;
  winner: "cop" | "usd" | "tie";
  savingsCop: number;
  breakevenAnnualDevaluationPercent: number | null;
  stressDevaluationPercent: number;
  stressUsdTotalPaidCop: number;
  stressUsdMaxMonthlyCop: number;
  stressExtraCostVsCopCop: number;
  cashflowOpportunityGainCop: number;
  yearlyBreakdown: UsdVsCopYearPoint[];
}

export const USD_VS_COP_PRESETS: readonly UsdVsCopPreset[] = [
  {
    id: "leasing-equipo-120m",
    label: "Leasing / Crédito $120M (36 meses)",
    description:
      "Financiación de equipo o vehículo: 16,5% EA en pesos frente a 8,5% EA en dólares con 4,5% de devaluación anual.",
    loanAmountCop: 120_000_000,
    termMonths: 36,
    copEaPercent: 16.5,
    usdEaPercent: 8.5,
    annualDevaluationPercent: 4.5,
    fxConversionSpreadPercent: 0.8,
    includeGmfOnUsdPayments: true,
    monthlyInsuranceCop: 95_000,
  },
  {
    id: "capital-pyme-250m",
    label: "Capital PYME $250M (48 meses)",
    description:
      "Crédito empresarial a 4 años comparando 15,5% EA en COP vs. 9,0% EA en USD con 6,0% de depreciación anual.",
    loanAmountCop: 250_000_000,
    termMonths: 48,
    copEaPercent: 15.5,
    usdEaPercent: 9.0,
    annualDevaluationPercent: 6.0,
    fxConversionSpreadPercent: 0.7,
    includeGmfOnUsdPayments: true,
    monthlyInsuranceCop: 140_000,
  },
  {
    id: "estres-cambiario-12pct",
    label: "Estrés cambiario (devaluación 12%/año)",
    description:
      "Evalúa qué ocurre con un crédito en USD a 60 meses cuando el dólar sube 12% anual frente al peso colombiano.",
    loanAmountCop: 180_000_000,
    termMonths: 60,
    copEaPercent: 15.0,
    usdEaPercent: 8.0,
    annualDevaluationPercent: 12.0,
    fxConversionSpreadPercent: 0.9,
    includeGmfOnUsdPayments: true,
    monthlyInsuranceCop: 120_000,
  },
  {
    id: "ingresos-usd-natural-hedge",
    label: "Ingresos en USD (cobertura natural)",
    description:
      "Freelancer o exportador que genera dólares: spread bajo (0,3%) y cuenta exenta sin 4x1000 al pagar deuda USD.",
    loanAmountCop: 100_000_000,
    termMonths: 36,
    copEaPercent: 17.0,
    usdEaPercent: 8.5,
    annualDevaluationPercent: 5.0,
    fxConversionSpreadPercent: 0.3,
    includeGmfOnUsdPayments: false,
    monthlyInsuranceCop: 0,
  },
] as const;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function eaToMonthlyRate(eaPercent: number): number {
  if (eaPercent <= 0) return 0;
  return Math.pow(1 + eaPercent / 100, 1 / 12) - 1;
}

interface UsdScheduleSimulation {
  totalPaidCop: number;
  firstMonthCop: number;
  lastMonthCop: number;
  maxMonthlyCop: number;
  totalFxAndGmfCostCop: number;
  finalTrmCop: number;
  yearlyRows: UsdVsCopYearPoint[];
}

function simulateScheduleForDevaluation(params: {
  loanAmountCop: number;
  principalUsd: number;
  termMonths: number;
  copMonthlyBase: number;
  copMonthlyRate: number;
  usdMonthlyBase: number;
  usdMonthlyRate: number;
  initialTrmCop: number;
  annualDevaluationPercent: number;
  fxSpreadRate: number;
  gmfRate: number;
  monthlyInsuranceCop: number;
}): UsdScheduleSimulation {
  const {
    loanAmountCop,
    principalUsd,
    termMonths,
    copMonthlyBase,
    copMonthlyRate,
    usdMonthlyBase,
    usdMonthlyRate,
    initialTrmCop,
    annualDevaluationPercent,
    fxSpreadRate,
    gmfRate,
    monthlyInsuranceCop,
  } = params;

  const annualGrowthFactor = 1 + annualDevaluationPercent / 100;
  let copBalance = loanAmountCop;
  let usdBalance = principalUsd;

  let totalPaidCop = 0;
  let totalFxAndGmfCostCop = 0;
  let firstMonthCop = 0;
  let lastMonthCop = 0;
  let maxMonthlyCop = 0;
  let finalTrmCop = initialTrmCop;

  let yearCopPaid = 0;
  let yearUsdPaid = 0;
  let cumulativeDiffCop = 0;
  const yearlyRows: UsdVsCopYearPoint[] = [];

  for (let m = 1; m <= termMonths; m += 1) {
    const trm = initialTrmCop * Math.pow(annualGrowthFactor, m / 12);
    finalTrmCop = trm;

    const copInterest = copBalance * copMonthlyRate;
    const copPrincipalPaid = Math.min(copBalance, Math.max(0, copMonthlyBase - copInterest));
    copBalance = Math.max(0, copBalance - copPrincipalPaid);
    const copMonthOutflow = copMonthlyBase + monthlyInsuranceCop;

    const usdInterest = usdBalance * usdMonthlyRate;
    const usdPrincipalPaid = Math.min(usdBalance, Math.max(0, usdMonthlyBase - usdInterest));
    usdBalance = Math.max(0, usdBalance - usdPrincipalPaid);

    const usdBaseCop = usdMonthlyBase * trm;
    const fxAndGmfMonthCop = usdBaseCop * (fxSpreadRate + gmfRate);
    const usdMonthOutflow = usdBaseCop + fxAndGmfMonthCop + monthlyInsuranceCop;

    if (m === 1) firstMonthCop = usdMonthOutflow;
    if (m === termMonths) lastMonthCop = usdMonthOutflow;
    if (usdMonthOutflow > maxMonthlyCop) maxMonthlyCop = usdMonthOutflow;

    totalPaidCop += usdMonthOutflow;
    totalFxAndGmfCostCop += fxAndGmfMonthCop;
    yearCopPaid += copMonthOutflow;
    yearUsdPaid += usdMonthOutflow;
    cumulativeDiffCop += usdMonthOutflow - copMonthOutflow;

    if (m % 12 === 0 || m === termMonths) {
      yearlyRows.push({
        year: Math.ceil(m / 12),
        projectedTrmCop: Math.round(trm),
        copAnnualPaidCop: Math.round(yearCopPaid),
        usdAnnualPaidCop: Math.round(yearUsdPaid),
        copRemainingCop: Math.round(copBalance),
        usdRemainingCopAtTrm: Math.round(usdBalance * trm),
        cumulativeDiffCop: Math.round(cumulativeDiffCop),
      });
      yearCopPaid = 0;
      yearUsdPaid = 0;
    }
  }

  return {
    totalPaidCop,
    firstMonthCop,
    lastMonthCop,
    maxMonthlyCop,
    totalFxAndGmfCostCop,
    finalTrmCop,
    yearlyRows,
  };
}

function findBreakevenDevaluationPercent(params: {
  copTotalPaidCop: number;
  loanAmountCop: number;
  principalUsd: number;
  termMonths: number;
  copMonthlyBase: number;
  copMonthlyRate: number;
  usdMonthlyBase: number;
  usdMonthlyRate: number;
  initialTrmCop: number;
  fxSpreadRate: number;
  gmfRate: number;
  monthlyInsuranceCop: number;
}): number | null {
  let low = -15;
  let high = 40;
  const evalAt = (dev: number) =>
    simulateScheduleForDevaluation({
      ...params,
      annualDevaluationPercent: dev,
    }).totalPaidCop - params.copTotalPaidCop;

  const lowDiff = evalAt(low);
  const highDiff = evalAt(high);
  if (lowDiff * highDiff > 0) {
    return null;
  }

  for (let i = 0; i < 36; i += 1) {
    const mid = (low + high) / 2;
    const midDiff = evalAt(mid);
    if (Math.abs(midDiff) < 100) {
      return Number(mid.toFixed(2));
    }
    if ((lowDiff < 0 && midDiff < 0) || (lowDiff > 0 && midDiff > 0)) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return Number(((low + high) / 2).toFixed(2));
}

function estimateImplicitCopEaPercent(params: {
  principal: number;
  termMonths: number;
  totalPaid: number;
  monthlyInsuranceCop: number;
}): number {
  const { principal, termMonths, totalPaid, monthlyInsuranceCop } = params;
  const pureCreditPaid = Math.max(0, totalPaid - monthlyInsuranceCop * termMonths);
  if (principal <= 0 || pureCreditPaid <= principal) return 0;

  const avgMonthlyPayment = pureCreditPaid / termMonths;
  let low = 0;
  let high = 120;
  for (let i = 0; i < 36; i += 1) {
    const mid = (low + high) / 2;
    const mr = eaToMonthlyRate(mid);
    const estTotal = computeMonthlyPayment(principal, mr, termMonths) * termMonths;
    if (estTotal < pureCreditPaid) {
      low = mid;
    } else {
      high = mid;
    }
  }
  if (!Number.isFinite(avgMonthlyPayment)) return 0;
  return Number(((low + high) / 2).toFixed(2));
}

/**
 * Compara un crédito o leasing en pesos (COP) a tasa fija frente a uno en dólares (USD)
 * proyectando la evolución de la TRM, el spread cambiario, el 4x1000 opcional, el punto
 * de equilibrio de devaluación y un escenario de estrés cambiario (+10% anual adicional).
 */
export function compareUsdVsCopCredit(
  input: UsdVsCopCreditInput,
): UsdVsCopCreditResult | null {
  if (!Number.isFinite(input.loanAmountCop) || input.loanAmountCop <= 0) {
    return null;
  }

  const loanAmountCop = Math.round(clamp(input.loanAmountCop, 1_000_000, 5_000_000_000));
  const termMonths = Math.round(clamp(input.termMonths, 6, 240));
  const copEaPercent = clamp(input.copEaPercent, 0, 60);
  const usdEaPercent = clamp(input.usdEaPercent, 0, 45);
  const initialTrmCop = Math.round(
    clamp(input.initialTrmCop || DEFAULT_ETF_TRM_COP, 1_000, 15_000),
  );
  const annualDevaluationPercent = clamp(input.annualDevaluationPercent, -10, 35);
  const fxConversionSpreadPercent = clamp(input.fxConversionSpreadPercent, 0, 10);
  const monthlyInsuranceCop = Math.round(clamp(input.monthlyInsuranceCop, 0, 20_000_000));
  const savingsAccountEaPercent = clamp(input.savingsAccountEaPercent ?? 9.5, 0, 30);

  const principalUsd = loanAmountCop / initialTrmCop;
  const copMonthlyRate = eaToMonthlyRate(copEaPercent);
  const usdMonthlyRate = eaToMonthlyRate(usdEaPercent);
  const copMonthlyBase = computeMonthlyPayment(loanAmountCop, copMonthlyRate, termMonths);
  const usdMonthlyBase = computeMonthlyPayment(principalUsd, usdMonthlyRate, termMonths);

  const copTotalPaidCop = Math.round(
    (copMonthlyBase + monthlyInsuranceCop) * termMonths,
  );
  const copTotalInterestCop = Math.max(
    0,
    Math.round(copMonthlyBase * termMonths - loanAmountCop),
  );

  const fxSpreadRate = fxConversionSpreadPercent / 100;
  const gmfRate = input.includeGmfOnUsdPayments ? GMF_4X1000_RATE : 0;

  const baseSimulation = simulateScheduleForDevaluation({
    loanAmountCop,
    principalUsd,
    termMonths,
    copMonthlyBase,
    copMonthlyRate,
    usdMonthlyBase,
    usdMonthlyRate,
    initialTrmCop,
    annualDevaluationPercent,
    fxSpreadRate,
    gmfRate,
    monthlyInsuranceCop,
  });

  const stressDevaluationPercent = Number(
    Math.min(35, annualDevaluationPercent + 10).toFixed(1),
  );
  const stressSimulation = simulateScheduleForDevaluation({
    loanAmountCop,
    principalUsd,
    termMonths,
    copMonthlyBase,
    copMonthlyRate,
    usdMonthlyBase,
    usdMonthlyRate,
    initialTrmCop,
    annualDevaluationPercent: stressDevaluationPercent,
    fxSpreadRate,
    gmfRate,
    monthlyInsuranceCop,
  });

  const usdTotalPaidCop = Math.round(baseSimulation.totalPaidCop);
  const diffCop = copTotalPaidCop - usdTotalPaidCop;
  const winner =
    Math.abs(diffCop) <= 100_000 ? "tie" : diffCop > 0 ? "usd" : "cop";

  const breakevenAnnualDevaluationPercent = findBreakevenDevaluationPercent({
    copTotalPaidCop,
    loanAmountCop,
    principalUsd,
    termMonths,
    copMonthlyBase,
    copMonthlyRate,
    usdMonthlyBase,
    usdMonthlyRate,
    initialTrmCop,
    fxSpreadRate,
    gmfRate,
    monthlyInsuranceCop,
  });

  const usdImplicitEffectiveCopEaPercent = estimateImplicitCopEaPercent({
    principal: loanAmountCop,
    termMonths,
    totalPaid: usdTotalPaidCop,
    monthlyInsuranceCop,
  });

  // Oportunidad de invertir la diferencia mensual inicial en cuenta remunerada EA neta (7% retención)
  const netSavingsEa =
    (savingsAccountEaPercent / 100) * (1 - SAVINGS_RETENTION_RATE);
  const monthlySavingsRate = Math.pow(1 + netSavingsEa, 1 / 12) - 1;
  const copMonthlyTotal = copMonthlyBase + monthlyInsuranceCop;
  let opportunityBalance = 0;
  const annualGrowthFactor = 1 + annualDevaluationPercent / 100;
  for (let m = 1; m <= termMonths; m += 1) {
    const trm = initialTrmCop * Math.pow(annualGrowthFactor, m / 12);
    const usdMonthOutflow =
      usdMonthlyBase * trm * (1 + fxSpreadRate + gmfRate) + monthlyInsuranceCop;
    const savedThisMonth = Math.max(0, copMonthlyTotal - usdMonthOutflow);
    opportunityBalance =
      opportunityBalance * (1 + monthlySavingsRate) + savedThisMonth;
  }
  const totalSavedPrincipal = baseSimulation.yearlyRows.reduce(
    (sum, row) => sum + Math.max(0, row.copAnnualPaidCop - row.usdAnnualPaidCop),
    0,
  );
  const cashflowOpportunityGainCop = Math.max(
    0,
    Math.round(opportunityBalance - totalSavedPrincipal),
  );

  return {
    loanAmountCop,
    principalUsd: Number(principalUsd.toFixed(2)),
    termMonths,
    initialTrmCop,
    finalProjectedTrmCop: Math.round(baseSimulation.finalTrmCop),
    copEaPercent,
    usdEaPercent,
    annualDevaluationPercent,
    fxConversionSpreadPercent,
    includeGmfOnUsdPayments: input.includeGmfOnUsdPayments,
    monthlyInsuranceCop,
    savingsAccountEaPercent,
    copMonthlyPaymentCop: Math.round(copMonthlyTotal),
    copTotalInterestCop,
    copTotalPaidCop,
    usdMonthlyPaymentUsd: Number(usdMonthlyBase.toFixed(2)),
    usdFirstMonthPaymentCop: Math.round(baseSimulation.firstMonthCop),
    usdLastMonthPaymentCop: Math.round(baseSimulation.lastMonthCop),
    usdAverageMonthlyCop: Math.round(usdTotalPaidCop / termMonths),
    usdTotalPaidCop,
    usdTotalFxAndGmfCostCop: Math.round(baseSimulation.totalFxAndGmfCostCop),
    usdImplicitEffectiveCopEaPercent,
    winner,
    savingsCop: Math.abs(diffCop),
    breakevenAnnualDevaluationPercent,
    stressDevaluationPercent,
    stressUsdTotalPaidCop: Math.round(stressSimulation.totalPaidCop),
    stressUsdMaxMonthlyCop: Math.round(stressSimulation.maxMonthlyCop),
    stressExtraCostVsCopCop: Math.round(
      stressSimulation.totalPaidCop - copTotalPaidCop,
    ),
    cashflowOpportunityGainCop,
    yearlyBreakdown: baseSimulation.yearlyRows,
  };
}
