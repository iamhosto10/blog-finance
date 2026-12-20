import {
  simulateDebtSnowballVsAvalanche,
  type DebtEntryInput,
} from "./creditAndHousingHelpers";
import { calcularAmortizacionFrancesa } from "./utils";

export const MAX_CONSOLIDATION_DEBTS = 5;
const MAX_SIMULATION_MONTHS = 360;

export interface ConsolidationDebtItem {
  id: string;
  name: string;
  balanceCop: number;
  eaPercent: number;
  monthlyPaymentCop: number;
  monthlyFeeOrInsuranceCop: number;
}

export interface DebtConsolidationInput {
  debts: ConsolidationDebtItem[];
  newEaPercent: number;
  newTermMonths: number;
  newMonthlyInsuranceOrFeeCop?: number;
  oneTimeOriginationOrGmfCostCop?: number;
}

export interface DebtConsolidationPreset {
  id: string;
  label: string;
  description: string;
  debts: ConsolidationDebtItem[];
  newEaPercent: number;
  newTermMonths: number;
  newMonthlyInsuranceOrFeeCop: number;
  oneTimeOriginationOrGmfCostCop: number;
}

export interface ConsolidatedScenarioSummary {
  monthlyInstallmentBaseCop: number;
  monthlyInsuranceOrFeeCop: number;
  monthlyTotalOutflowCop: number;
  termMonths: number;
  totalInterestCop: number;
  totalFeesCop: number;
  oneTimeCostCop: number;
  totalPaidCop: number;
}

export interface AcceleratedConsolidatedSummary {
  enabled: boolean;
  monthlyBudgetAppliedCop: number;
  monthsToPayoff: number;
  monthsSavedVsCurrent: number;
  totalInterestCop: number;
  totalFeesCop: number;
  totalPaidCop: number;
  netSavingsVsCurrentCop: number;
}

export type ConsolidationVerdict =
  | "consolidar_y_acelerar"
  | "consolidar_por_flujo"
  | "no_conviene_alargar_plazo"
  | "no_conviene_tasa";

export interface DebtConsolidationResult {
  debtCount: number;
  totalDebtCop: number;
  weightedCurrentEaPercent: number;
  newEaPercent: number;
  currentMonthlyTotalOutflowCop: number;
  currentMonthlyContractualPaymentCop: number;
  currentMonthlyFeesCop: number;
  currentMonthsToPayoff: number;
  currentTotalInterestCop: number;
  currentTotalFeesCop: number;
  currentTotalPaidCop: number;
  hasInsufficientPaymentWarning: boolean;
  consolidated: ConsolidatedScenarioSummary;
  accelerated: AcceleratedConsolidatedSummary;
  avalancheWithoutBankSwitch: {
    monthsToPayoff: number;
    totalInterestCop: number;
    totalPaidCop: number;
    interestSavedVsCurrentSeparateCop: number;
  };
  monthlyCashflowFreedCop: number;
  netTotalSavingsCop: number;
  breakevenNewEaPercent: number | null;
  extendedTermTrapWarning: boolean;
  verdict: ConsolidationVerdict;
}

export const DEBT_CONSOLIDATION_PRESETS: DebtConsolidationPreset[] = [
  {
    id: "tres-tarjetas-28",
    label: "3 tarjetas al 28% EA -> Compra 15,5% EA",
    description:
      "Unifica tres tarjetas caras con cuota de manejo mensual en una sola cuota a 24 meses.",
    newEaPercent: 15.5,
    newTermMonths: 24,
    newMonthlyInsuranceOrFeeCop: 28_000,
    oneTimeOriginationOrGmfCostCop: 0,
    debts: [
      {
        id: "c-1",
        name: "Tarjeta Banco A",
        balanceCop: 9_500_000,
        eaPercent: 28.5,
        monthlyPaymentCop: 520_000,
        monthlyFeeOrInsuranceCop: 32_000,
      },
      {
        id: "c-2",
        name: "Tarjeta Banco B",
        balanceCop: 5_500_000,
        eaPercent: 27.8,
        monthlyPaymentCop: 310_000,
        monthlyFeeOrInsuranceCop: 26_000,
      },
      {
        id: "c-3",
        name: "Tarjeta Retail",
        balanceCop: 3_000_000,
        eaPercent: 29.0,
        monthlyPaymentCop: 190_000,
        monthlyFeeOrInsuranceCop: 22_000,
      },
    ],
  },
  {
    id: "tarjetas-y-libre-inversion",
    label: "Tarjetas + libre inversión ($28M)",
    description:
      "Consolida tarjeta, rotativo y crédito de consumo en compra de cartera a 36 meses.",
    newEaPercent: 14.8,
    newTermMonths: 36,
    newMonthlyInsuranceOrFeeCop: 38_000,
    oneTimeOriginationOrGmfCostCop: 112_000,
    debts: [
      {
        id: "c-1",
        name: "Tarjeta de crédito",
        balanceCop: 8_000_000,
        eaPercent: 28.2,
        monthlyPaymentCop: 430_000,
        monthlyFeeOrInsuranceCop: 29_000,
      },
      {
        id: "c-2",
        name: "Cupo rotativo",
        balanceCop: 6_000_000,
        eaPercent: 25.0,
        monthlyPaymentCop: 310_000,
        monthlyFeeOrInsuranceCop: 18_000,
      },
      {
        id: "c-3",
        name: "Crédito libre inversión",
        balanceCop: 14_000_000,
        eaPercent: 19.8,
        monthlyPaymentCop: 520_000,
        monthlyFeeOrInsuranceCop: 35_000,
      },
    ],
  },
  {
    id: "rotativo-y-consumo",
    label: "Rotativo + consumo ($16M -> 16,5% EA)",
    description:
      "Evalúa bajar tasas del 24%–28% EA manteniendo seguro bajo y sin cuota de manejo.",
    newEaPercent: 16.5,
    newTermMonths: 24,
    newMonthlyInsuranceOrFeeCop: 22_000,
    oneTimeOriginationOrGmfCostCop: 0,
    debts: [
      {
        id: "c-1",
        name: "Tarjeta principal",
        balanceCop: 6_500_000,
        eaPercent: 27.5,
        monthlyPaymentCop: 360_000,
        monthlyFeeOrInsuranceCop: 28_000,
      },
      {
        id: "c-2",
        name: "Crédito digital",
        balanceCop: 9_500_000,
        eaPercent: 23.2,
        monthlyPaymentCop: 495_000,
        monthlyFeeOrInsuranceCop: 25_000,
      },
    ],
  },
  {
    id: "trampa-plazo-largo",
    label: "Alerta: alargar plazo a 60 meses",
    description:
      "Muestra cómo una cuota más baja a 60 meses puede hacerte pagar más intereses totales si no aceleras.",
    newEaPercent: 19.5,
    newTermMonths: 60,
    newMonthlyInsuranceOrFeeCop: 42_000,
    oneTimeOriginationOrGmfCostCop: 150_000,
    debts: [
      {
        id: "c-1",
        name: "Crédito consumo corto",
        balanceCop: 12_000_000,
        eaPercent: 20.5,
        monthlyPaymentCop: 610_000,
        monthlyFeeOrInsuranceCop: 18_000,
      },
      {
        id: "c-2",
        name: "Tarjeta cuota fija",
        balanceCop: 4_000_000,
        eaPercent: 24.0,
        monthlyPaymentCop: 250_000,
        monthlyFeeOrInsuranceCop: 15_000,
      },
    ],
  },
];

interface NormalizedConsolidationDebt extends ConsolidationDebtItem {
  monthlyRate: number;
}

function eaToMonthlyRateDecimal(eaPercent: number): number {
  return eaPercent > 0 ? Math.pow(1 + eaPercent / 100, 1 / 12) - 1 : 0;
}

function simulateSeparateDebts(debts: NormalizedConsolidationDebt[]): {
  monthsToPayoff: number;
  totalInterestCop: number;
  totalFeesCop: number;
  totalPaidCop: number;
  hasInsufficientPaymentWarning: boolean;
} {
  const states = debts.map((debt) => ({
    ...debt,
    balance: debt.balanceCop,
    interestPaid: 0,
    feesPaid: 0,
    totalPaid: 0,
  }));

  const hasInsufficientPaymentWarning = states.some(
    (item) => item.balance * item.monthlyRate >= item.monthlyPaymentCop,
  );

  let month = 0;
  while (
    month < MAX_SIMULATION_MONTHS &&
    states.some((item) => item.balance > 0.5)
  ) {
    month += 1;
    for (const state of states) {
      if (state.balance <= 0.5) continue;
      const interest = state.balance * state.monthlyRate;
      state.interestPaid += interest;
      state.balance += interest;

      const principalPlusInterestPayment = Math.min(
        state.balance,
        state.monthlyPaymentCop,
      );
      state.balance -= principalPlusInterestPayment;
      if (state.balance <= 0.5) state.balance = 0;

      state.feesPaid += state.monthlyFeeOrInsuranceCop;
      state.totalPaid +=
        principalPlusInterestPayment + state.monthlyFeeOrInsuranceCop;
    }
  }

  return {
    monthsToPayoff: month,
    totalInterestCop: Math.round(
      states.reduce((sum, item) => sum + item.interestPaid, 0),
    ),
    totalFeesCop: Math.round(
      states.reduce((sum, item) => sum + item.feesPaid, 0),
    ),
    totalPaidCop: Math.round(
      states.reduce((sum, item) => sum + item.totalPaid, 0),
    ),
    hasInsufficientPaymentWarning,
  };
}

function simulateConsolidatedFixedLoan(
  principalCop: number,
  eaPercent: number,
  termMonths: number,
  monthlyFeeCop: number,
  oneTimeCostCop: number,
): ConsolidatedScenarioSummary {
  if (eaPercent === 0) {
    const basePayment = Math.round(principalCop / termMonths);
    const monthlyTotalOutflowCop = basePayment + monthlyFeeCop;
    const totalFeesCop = monthlyFeeCop * termMonths;
    return {
      monthlyInstallmentBaseCop: basePayment,
      monthlyInsuranceOrFeeCop: monthlyFeeCop,
      monthlyTotalOutflowCop,
      termMonths,
      totalInterestCop: 0,
      totalFeesCop,
      oneTimeCostCop,
      totalPaidCop: principalCop + totalFeesCop + oneTimeCostCop,
    };
  }

  const plan = calcularAmortizacionFrancesa(
    principalCop,
    eaPercent / 100,
    termMonths,
    monthlyFeeCop,
  );
  const firstRow = plan.tabla[0];
  const monthlyInstallmentBaseCop = Math.round(
    (firstRow?.interesMensual ?? 0) + (firstRow?.cuotaCapital ?? 0),
  );
  const monthlyTotalOutflowCop =
    firstRow?.cuotaTotal ?? monthlyInstallmentBaseCop + monthlyFeeCop;
  const totalFeesCop = monthlyFeeCop * termMonths;

  return {
    monthlyInstallmentBaseCop,
    monthlyInsuranceOrFeeCop: monthlyFeeCop,
    monthlyTotalOutflowCop,
    termMonths,
    totalInterestCop: plan.total.totalinteresMensual,
    totalFeesCop,
    oneTimeCostCop,
    totalPaidCop: plan.total.totalcuotaTotal + oneTimeCostCop,
  };
}

function simulateAcceleratedConsolidatedLoan(params: {
  principalCop: number;
  eaPercent: number;
  monthlyFeeCop: number;
  oneTimeCostCop: number;
  monthlyBudgetCop: number;
  fallbackSummary: ConsolidatedScenarioSummary;
  currentMonthsToPayoff: number;
  currentTotalPaidCop: number;
}): AcceleratedConsolidatedSummary {
  const {
    principalCop,
    eaPercent,
    monthlyFeeCop,
    oneTimeCostCop,
    monthlyBudgetCop,
    fallbackSummary,
    currentMonthsToPayoff,
    currentTotalPaidCop,
  } = params;

  if (monthlyBudgetCop <= fallbackSummary.monthlyTotalOutflowCop) {
    return {
      enabled: false,
      monthlyBudgetAppliedCop: fallbackSummary.monthlyTotalOutflowCop,
      monthsToPayoff: fallbackSummary.termMonths,
      monthsSavedVsCurrent: Math.max(
        0,
        currentMonthsToPayoff - fallbackSummary.termMonths,
      ),
      totalInterestCop: fallbackSummary.totalInterestCop,
      totalFeesCop: fallbackSummary.totalFeesCop,
      totalPaidCop: fallbackSummary.totalPaidCop,
      netSavingsVsCurrentCop: currentTotalPaidCop - fallbackSummary.totalPaidCop,
    };
  }

  const monthlyRate = eaToMonthlyRateDecimal(eaPercent);
  const availableForPrincipalAndInterest = monthlyBudgetCop - monthlyFeeCop;
  if (availableForPrincipalAndInterest <= principalCop * monthlyRate) {
    return {
      enabled: false,
      monthlyBudgetAppliedCop: fallbackSummary.monthlyTotalOutflowCop,
      monthsToPayoff: fallbackSummary.termMonths,
      monthsSavedVsCurrent: 0,
      totalInterestCop: fallbackSummary.totalInterestCop,
      totalFeesCop: fallbackSummary.totalFeesCop,
      totalPaidCop: fallbackSummary.totalPaidCop,
      netSavingsVsCurrentCop: currentTotalPaidCop - fallbackSummary.totalPaidCop,
    };
  }

  let balance = principalCop;
  let totalInterest = 0;
  let totalFees = 0;
  let totalPaid = oneTimeCostCop;
  let months = 0;

  while (balance > 0.5 && months < MAX_SIMULATION_MONTHS) {
    months += 1;
    const interest = balance * monthlyRate;
    totalInterest += interest;
    balance += interest;

    const payment = Math.min(balance, availableForPrincipalAndInterest);
    balance -= payment;
    if (balance <= 0.5) balance = 0;

    totalFees += monthlyFeeCop;
    totalPaid += payment + monthlyFeeCop;
  }

  const roundedTotalPaid = Math.round(totalPaid);

  return {
    enabled: true,
    monthlyBudgetAppliedCop: monthlyBudgetCop,
    monthsToPayoff: months,
    monthsSavedVsCurrent: Math.max(0, currentMonthsToPayoff - months),
    totalInterestCop: Math.round(totalInterest),
    totalFeesCop: Math.round(totalFees),
    totalPaidCop: roundedTotalPaid,
    netSavingsVsCurrentCop: currentTotalPaidCop - roundedTotalPaid,
  };
}

function findBreakevenEaPercent(params: {
  principalCop: number;
  termMonths: number;
  monthlyFeeCop: number;
  oneTimeCostCop: number;
  targetTotalPaidCop: number;
}): number | null {
  const {
    principalCop,
    termMonths,
    monthlyFeeCop,
    oneTimeCostCop,
    targetTotalPaidCop,
  } = params;

  const atZero = simulateConsolidatedFixedLoan(
    principalCop,
    0,
    termMonths,
    monthlyFeeCop,
    oneTimeCostCop,
  );
  if (atZero.totalPaidCop > targetTotalPaidCop) {
    return null;
  }

  let low = 0;
  let high = 80;
  for (let i = 0; i < 32; i += 1) {
    const mid = (low + high) / 2;
    const candidate = simulateConsolidatedFixedLoan(
      principalCop,
      mid,
      termMonths,
      monthlyFeeCop,
      oneTimeCostCop,
    );
    if (candidate.totalPaidCop <= targetTotalPaidCop) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return Number(low.toFixed(1));
}

/**
 * Simula la consolidación / compra de cartera de múltiples deudas en Colombia
 * (tarjetas + libre inversión), incluyendo cuotas de manejo, seguros y
 * reinversión opcional del flujo mensual liberado.
 */
export function calculateDebtConsolidation(
  input: DebtConsolidationInput,
): DebtConsolidationResult | null {
  const normalized: NormalizedConsolidationDebt[] = input.debts
    .slice(0, MAX_CONSOLIDATION_DEBTS)
    .map((item, idx) => {
      const balanceCop =
        Number.isFinite(item.balanceCop) && item.balanceCop > 0
          ? Math.round(item.balanceCop)
          : 0;
      const eaPercent =
        Number.isFinite(item.eaPercent) && item.eaPercent >= 0
          ? Math.min(item.eaPercent, 120)
          : -1;
      const monthlyPaymentCop =
        Number.isFinite(item.monthlyPaymentCop) && item.monthlyPaymentCop > 0
          ? Math.round(item.monthlyPaymentCop)
          : 0;
      const monthlyFeeOrInsuranceCop =
        Number.isFinite(item.monthlyFeeOrInsuranceCop) &&
        item.monthlyFeeOrInsuranceCop > 0
          ? Math.round(item.monthlyFeeOrInsuranceCop)
          : 0;

      return {
        id: item.id || `debt-${idx + 1}`,
        name: item.name.trim() || `Deuda ${idx + 1}`,
        balanceCop,
        eaPercent,
        monthlyRate: eaPercent > 0 ? eaToMonthlyRateDecimal(eaPercent) : 0,
        monthlyPaymentCop,
        monthlyFeeOrInsuranceCop,
      };
    })
    .filter(
      (item) =>
        item.balanceCop > 0 && item.eaPercent >= 0 && item.monthlyPaymentCop > 0,
    );

  const newEaPercent =
    Number.isFinite(input.newEaPercent) && input.newEaPercent >= 0
      ? Math.min(input.newEaPercent, 100)
      : -1;
  const newTermMonths =
    Number.isFinite(input.newTermMonths) && input.newTermMonths >= 3
      ? Math.min(Math.floor(input.newTermMonths), 120)
      : 0;

  if (normalized.length === 0 || newEaPercent < 0 || newTermMonths < 3) {
    return null;
  }

  const newMonthlyInsuranceOrFeeCop =
    Number.isFinite(input.newMonthlyInsuranceOrFeeCop) &&
    (input.newMonthlyInsuranceOrFeeCop ?? 0) > 0
      ? Math.round(input.newMonthlyInsuranceOrFeeCop!)
      : 0;
  const oneTimeOriginationOrGmfCostCop =
    Number.isFinite(input.oneTimeOriginationOrGmfCostCop) &&
    (input.oneTimeOriginationOrGmfCostCop ?? 0) > 0
      ? Math.round(input.oneTimeOriginationOrGmfCostCop!)
      : 0;

  const totalDebtCop = normalized.reduce(
    (sum, item) => sum + item.balanceCop,
    0,
  );
  const weightedCurrentEaPercent = Number(
    (
      normalized.reduce(
        (sum, item) => sum + item.balanceCop * item.eaPercent,
        0,
      ) / totalDebtCop
    ).toFixed(2),
  );
  const currentMonthlyContractualPaymentCop = normalized.reduce(
    (sum, item) => sum + item.monthlyPaymentCop,
    0,
  );
  const currentMonthlyFeesCop = normalized.reduce(
    (sum, item) => sum + item.monthlyFeeOrInsuranceCop,
    0,
  );
  const currentMonthlyTotalOutflowCop =
    currentMonthlyContractualPaymentCop + currentMonthlyFeesCop;

  const separate = simulateSeparateDebts(normalized);
  const consolidated = simulateConsolidatedFixedLoan(
    totalDebtCop,
    newEaPercent,
    newTermMonths,
    newMonthlyInsuranceOrFeeCop,
    oneTimeOriginationOrGmfCostCop,
  );

  const accelerated = simulateAcceleratedConsolidatedLoan({
    principalCop: totalDebtCop,
    eaPercent: newEaPercent,
    monthlyFeeCop: newMonthlyInsuranceOrFeeCop,
    oneTimeCostCop: oneTimeOriginationOrGmfCostCop,
    monthlyBudgetCop: currentMonthlyTotalOutflowCop,
    fallbackSummary: consolidated,
    currentMonthsToPayoff: separate.monthsToPayoff,
    currentTotalPaidCop: separate.totalPaidCop,
  });

  // Comparativa con método Avalancha reciclando cuotas mínimas (sin cambiar de banco)
  const avalancheInput: DebtEntryInput[] = normalized.map((item) => ({
    id: item.id,
    name: item.name,
    balanceCop: item.balanceCop,
    eaPercent: item.eaPercent,
    minimumPaymentCop: item.monthlyPaymentCop,
  }));
  const avalancheRaw = simulateDebtSnowballVsAvalanche(avalancheInput, 0);
  const avalancheMonths =
    avalancheRaw?.avalanche.monthsToPayoff ?? separate.monthsToPayoff;
  const avalancheInterest =
    avalancheRaw?.avalanche.totalInterestCop ?? separate.totalInterestCop;
  const avalancheTotalPaid =
    (avalancheRaw?.avalanche.totalPaidCop ?? totalDebtCop + avalancheInterest) +
    Math.round(
      (separate.totalFeesCop * avalancheMonths) /
        Math.max(1, separate.monthsToPayoff),
    );

  const monthlyCashflowFreedCop =
    currentMonthlyTotalOutflowCop - consolidated.monthlyTotalOutflowCop;
  const netTotalSavingsCop =
    separate.totalPaidCop - consolidated.totalPaidCop;

  const breakevenNewEaPercent = findBreakevenEaPercent({
    principalCop: totalDebtCop,
    termMonths: newTermMonths,
    monthlyFeeCop: newMonthlyInsuranceOrFeeCop,
    oneTimeCostCop: oneTimeOriginationOrGmfCostCop,
    targetTotalPaidCop: separate.totalPaidCop,
  });

  const extendedTermTrapWarning =
    monthlyCashflowFreedCop > 0 && netTotalSavingsCop < 0;

  let verdict: ConsolidationVerdict = "no_conviene_tasa";
  if (netTotalSavingsCop > 0) {
    verdict = accelerated.enabled
      ? "consolidar_y_acelerar"
      : "consolidar_por_flujo";
  } else if (extendedTermTrapWarning) {
    verdict = "no_conviene_alargar_plazo";
  }

  return {
    debtCount: normalized.length,
    totalDebtCop,
    weightedCurrentEaPercent,
    newEaPercent,
    currentMonthlyTotalOutflowCop,
    currentMonthlyContractualPaymentCop,
    currentMonthlyFeesCop,
    currentMonthsToPayoff: separate.monthsToPayoff,
    currentTotalInterestCop: separate.totalInterestCop,
    currentTotalFeesCop: separate.totalFeesCop,
    currentTotalPaidCop: separate.totalPaidCop,
    hasInsufficientPaymentWarning: separate.hasInsufficientPaymentWarning,
    consolidated,
    accelerated,
    avalancheWithoutBankSwitch: {
      monthsToPayoff: avalancheMonths,
      totalInterestCop: avalancheInterest,
      totalPaidCop: avalancheTotalPaid,
      interestSavedVsCurrentSeparateCop: Math.max(
        0,
        separate.totalInterestCop - avalancheInterest,
      ),
    },
    monthlyCashflowFreedCop,
    netTotalSavingsCop,
    breakevenNewEaPercent,
    extendedTermTrapWarning,
    verdict,
  };
}
