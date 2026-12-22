import { SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { computeMonthlyPayment } from "./creditAndHousingHelpers";

export type MortgageModality = "pesos" | "uvr";

export interface MortgageExtraPaymentInput {
  modality: MortgageModality;
  loanAmountCop: number;
  remainingYears: number;
  /** En Pesos: tasa EA %. En UVR: tasa real (UVR + X%). */
  annualRatePercent: number;
  /** Solo aplica en UVR: inflación anual (IPC %). */
  annualInflationPercent?: number;
  /** Seguros mensuales actuales (vida + incendio/terremoto) en COP. */
  monthlyInsuranceCop?: number;
  /** Abono extraordinario mensual a capital en COP. */
  extraMonthlyCop: number;
  /** Abono extraordinario anual adicional (prima / cesantías) en COP. */
  annualExtraCop?: number;
  /** Tasa EA bruta de la cuenta remunerada líder para comparar costo de oportunidad. */
  savingsAccountEaPercent?: number;
}

export interface MortgageExtraPreset {
  id: string;
  label: string;
  modality: MortgageModality;
  loanAmountCop: number;
  remainingYears: number;
  annualRatePercent: number;
  annualInflationPercent: number;
  monthlyInsuranceCop: number;
  extraMonthlyCop: number;
  annualExtraCop: number;
}

export interface MortgageYearPoint {
  year: number;
  baseRemainingBalanceCop: number;
  reduceTermBalanceCop: number;
  reduceInstallmentBalanceCop: number;
  cumulativeExtraCop: number;
}

export interface MortgageExtraPaymentResult {
  modality: MortgageModality;
  loanAmountCop: number;
  originalMonths: number;
  remainingYears: number;
  annualRatePercent: number;
  annualInflationPercent: number;
  effectiveDebtEaPercent: number;
  monthlyInsuranceCop: number;
  extraMonthlyCop: number;
  annualExtraCop: number;
  savingsAccountEaPercent: number;
  savingsAccountNetEaPercent: number;
  base: {
    firstMonthTotalCop: number;
    finalMonthTotalCop: number;
    totalInterestCop: number;
    totalInsuranceCop: number;
    totalPaidCop: number;
    months: number;
  };
  reduceTerm: {
    months: number;
    monthsSaved: number;
    yearsSaved: number;
    firstMonthWithExtraCop: number;
    totalExtraContributedCop: number;
    totalInterestCop: number;
    totalInsuranceCop: number;
    interestSavedCop: number;
    insuranceSavedCop: number;
    totalSavingsCop: number;
    percentInterestSaved: number;
    totalPaidCop: number;
  };
  reduceInstallment: {
    months: number;
    firstMonthWithExtraCop: number;
    month12BaseInstallmentCop: number;
    month36BaseInstallmentCop: number;
    finalBaseInstallmentCop: number;
    totalExtraContributedCop: number;
    totalInterestCop: number;
    totalInsuranceCop: number;
    interestSavedCop: number;
    insuranceSavedCop: number;
    totalSavingsCop: number;
    percentInterestSaved: number;
    totalPaidCop: number;
  };
  opportunityComparison: {
    investedExtraPrincipalCop: number;
    investedExtraNetGainCop: number;
    investedExtraFinalBalanceCop: number;
    debtRateVsNetAccountSpreadPercent: number;
    betterToPrepayDebt: boolean;
    netAdvantagePrepayingCop: number;
  };
  yearlySeries: MortgageYearPoint[];
}

export const MORTGAGE_EXTRA_PRESETS: MortgageExtraPreset[] = [
  {
    id: "pesos-200m-abono-mensual",
    label: "Hipoteca $200M · 15 años · 11,5% EA + $400k/mes",
    modality: "pesos",
    loanAmountCop: 200_000_000,
    remainingYears: 15,
    annualRatePercent: 11.5,
    annualInflationPercent: 5.0,
    monthlyInsuranceCop: 120_000,
    extraMonthlyCop: 400_000,
    annualExtraCop: 2_000_000,
  },
  {
    id: "solo-prima-cesantias",
    label: "Solo prima y cesantías ($4M/año · $180M)",
    modality: "pesos",
    loanAmountCop: 180_000_000,
    remainingYears: 15,
    annualRatePercent: 11.8,
    annualInflationPercent: 5.0,
    monthlyInsuranceCop: 110_000,
    extraMonthlyCop: 0,
    annualExtraCop: 4_000_000,
  },
  {
    id: "uvr-vis-140m",
    label: "Crédito UVR VIS $140M · UVR + 6,5% (IPC 5%)",
    modality: "uvr",
    loanAmountCop: 140_000_000,
    remainingYears: 20,
    annualRatePercent: 6.5,
    annualInflationPercent: 5.0,
    monthlyInsuranceCop: 95_000,
    extraMonthlyCop: 300_000,
    annualExtraCop: 1_500_000,
  },
  {
    id: "tasa-subsidiada-75",
    label: "Tasa subsidiada 6,5% EA (¿Abonar o invertir?)",
    modality: "pesos",
    loanAmountCop: 130_000_000,
    remainingYears: 15,
    annualRatePercent: 6.5,
    annualInflationPercent: 5.0,
    monthlyInsuranceCop: 85_000,
    extraMonthlyCop: 350_000,
    annualExtraCop: 0,
  },
];

function sanitizeNonNegative(value: number | undefined, max: number): number {
  if (value === undefined || !Number.isFinite(value) || value < 0) return 0;
  return Math.min(value, max);
}

/**
 * Simula abonos extraordinarios mensuales y anuales (prima/cesantías) en hipoteca o leasing
 * en Colombia bajo modalidad Pesos o UVR, comparando Reducir Plazo vs. Reducir Cuota
 * y contrastando contra invertir ese excedente en la cuenta remunerada líder tras retención (7%).
 */
export function calculateMortgageExtraPayments(
  input: MortgageExtraPaymentInput,
): MortgageExtraPaymentResult | null {
  const loanAmountCop =
    Number.isFinite(input.loanAmountCop) && input.loanAmountCop > 0
      ? Math.round(input.loanAmountCop)
      : 0;
  const remainingYears =
    Number.isFinite(input.remainingYears) &&
    input.remainingYears >= 1 &&
    input.remainingYears <= 30
      ? Math.floor(input.remainingYears)
      : 0;
  const annualRatePercent =
    Number.isFinite(input.annualRatePercent) && input.annualRatePercent >= 0
      ? Math.min(input.annualRatePercent, 40)
      : -1;

  if (loanAmountCop <= 0 || remainingYears <= 0 || annualRatePercent < 0) {
    return null;
  }

  const modality: MortgageModality = input.modality === "uvr" ? "uvr" : "pesos";
  const annualInflationPercent =
    modality === "uvr"
      ? sanitizeNonNegative(input.annualInflationPercent ?? 5.0, 25)
      : sanitizeNonNegative(input.annualInflationPercent ?? 0, 25);
  const monthlyInsuranceCop = Math.round(
    sanitizeNonNegative(input.monthlyInsuranceCop, 10_000_000),
  );
  const extraMonthlyCop = Math.round(
    sanitizeNonNegative(input.extraMonthlyCop, loanAmountCop),
  );
  const annualExtraCop = Math.round(
    sanitizeNonNegative(input.annualExtraCop, loanAmountCop),
  );
  const savingsAccountEaPercent = sanitizeNonNegative(
    input.savingsAccountEaPercent ?? 9.5,
    30,
  );
  const savingsAccountNetEaPercent = Number(
    (savingsAccountEaPercent * (1 - SAVINGS_RETENTION_RATE)).toFixed(2),
  );

  const originalMonths = remainingYears * 12;
  const monthlyInterestRate =
    annualRatePercent === 0
      ? 0
      : Math.pow(1 + annualRatePercent / 100, 1 / 12) - 1;
  const monthlyInflationFactor =
    modality === "uvr"
      ? Math.pow(1 + annualInflationPercent / 100, 1 / 12)
      : 1;

  const effectiveDebtEaPercent =
    modality === "uvr"
      ? Number(
          (
            ((1 + annualRatePercent / 100) *
              (1 + annualInflationPercent / 100) -
              1) *
            100
          ).toFixed(2),
        )
      : Number(annualRatePercent.toFixed(2));

  // Base unit = COP en Pesos, o unidades UVR iniciales (1 UVR_0 = 1 COP) en UVR.
  const baseUnitPI = computeMonthlyPayment(
    loanAmountCop,
    monthlyInterestRate,
    originalMonths,
  );

  let baseBalanceUnits = loanAmountCop;
  let baseTotalPaid = 0;
  let baseTotalInsurance = 0;
  let baseFirstMonthTotal = 0;
  let baseFinalMonthTotal = 0;

  let termBalanceUnits = loanAmountCop;
  let termMonths = 0;
  let termTotalPaid = 0;
  let termTotalInsurance = 0;
  let termTotalExtraCop = 0;
  let termFirstMonthWithExtra = 0;

  let instBalanceUnits = loanAmountCop;
  let instMonths = 0;
  let instTotalPaid = 0;
  let instTotalInsurance = 0;
  let instTotalExtraCop = 0;
  let instFirstMonthWithExtra = 0;
  let instMonth12Base = 0;
  let instMonth36Base = 0;
  let instFinalBase = 0;

  const yearlySeries: MortgageYearPoint[] = [];

  for (let m = 1; m <= originalMonths; m++) {
    const uvrFactor =
      modality === "uvr" ? Math.pow(monthlyInflationFactor, m) : 1;
    const extraThisMonthCop =
      extraMonthlyCop + (m % 12 === 0 ? annualExtraCop : 0);

    // 1. Escenario Base (sin abonos extra)
    if (baseBalanceUnits > 0.01) {
      const baseInterestUnits = baseBalanceUnits * monthlyInterestRate;
      const basePIUnits = Math.min(baseUnitPI, baseBalanceUnits + baseInterestUnits);
      const basePrincipalUnits = basePIUnits - baseInterestUnits;
      baseBalanceUnits = Math.max(0, baseBalanceUnits - basePrincipalUnits);

      const monthTotalCop = basePIUnits * uvrFactor + monthlyInsuranceCop;
      if (m === 1) baseFirstMonthTotal = monthTotalCop;
      baseFinalMonthTotal = monthTotalCop;
      baseTotalPaid += monthTotalCop;
      baseTotalInsurance += monthlyInsuranceCop;
    }

    // 2. Estrategia A: Reducir Plazo (mantiene cuota base + aplica extra a capital)
    if (termBalanceUnits > 0.01) {
      termMonths = m;
      const interestUnits = termBalanceUnits * monthlyInterestRate;
      const extraUnits = extraThisMonthCop / uvrFactor;
      const desiredUnits = baseUnitPI + extraUnits;
      const payoffUnits = termBalanceUnits + interestUnits;
      const paidPIUnits = Math.min(desiredUnits, payoffUnits);
      const actualExtraUnits = Math.max(0, paidPIUnits - Math.min(baseUnitPI, payoffUnits));
      const principalUnits = paidPIUnits - interestUnits;

      termBalanceUnits = Math.max(0, termBalanceUnits - principalUnits);
      const monthTotalCop = paidPIUnits * uvrFactor + monthlyInsuranceCop;
      if (m === 1) termFirstMonthWithExtra = monthTotalCop;
      termTotalPaid += monthTotalCop;
      termTotalInsurance += monthlyInsuranceCop;
      termTotalExtraCop += actualExtraUnits * uvrFactor;
    }

    // 3. Estrategia B: Reducir Cuota (reamortiza el saldo restante en cada mes)
    if (instBalanceUnits > 0.01) {
      instMonths = m;
      const remainingMonths = originalMonths - m + 1;
      const interestUnits = instBalanceUnits * monthlyInterestRate;
      const scheduledPIUnits = computeMonthlyPayment(
        instBalanceUnits,
        monthlyInterestRate,
        remainingMonths,
      );
      const extraUnits = extraThisMonthCop / uvrFactor;
      const desiredUnits = scheduledPIUnits + extraUnits;
      const payoffUnits = instBalanceUnits + interestUnits;
      const paidPIUnits = Math.min(desiredUnits, payoffUnits);
      const actualExtraUnits = Math.max(
        0,
        paidPIUnits - Math.min(scheduledPIUnits, payoffUnits),
      );
      const principalUnits = paidPIUnits - interestUnits;

      const scheduledTotalCop = scheduledPIUnits * uvrFactor + monthlyInsuranceCop;
      if (m === 1) {
        instFirstMonthWithExtra = paidPIUnits * uvrFactor + monthlyInsuranceCop;
      }
      if (m === Math.min(12, originalMonths)) {
        instMonth12Base = scheduledTotalCop;
      }
      if (m === Math.min(36, originalMonths)) {
        instMonth36Base = scheduledTotalCop;
      }
      instFinalBase = scheduledTotalCop;

      instBalanceUnits = Math.max(0, instBalanceUnits - principalUnits);
      instTotalPaid += paidPIUnits * uvrFactor + monthlyInsuranceCop;
      instTotalInsurance += monthlyInsuranceCop;
      instTotalExtraCop += actualExtraUnits * uvrFactor;
    }

    if (m % 12 === 0 || m === originalMonths) {
      yearlySeries.push({
        year: Math.ceil(m / 12),
        baseRemainingBalanceCop: Math.round(baseBalanceUnits * uvrFactor),
        reduceTermBalanceCop: Math.round(termBalanceUnits * uvrFactor),
        reduceInstallmentBalanceCop: Math.round(instBalanceUnits * uvrFactor),
        cumulativeExtraCop: Math.round(termTotalExtraCop),
      });
    }
  }

  if (instMonth12Base === 0) instMonth12Base = instFinalBase;
  if (instMonth36Base === 0) instMonth36Base = instFinalBase;

  const baseTotalInterest = Math.max(
    0,
    baseTotalPaid - baseTotalInsurance - loanAmountCop,
  );
  const termTotalInterest = Math.max(
    0,
    termTotalPaid - termTotalInsurance - loanAmountCop,
  );
  const instTotalInterest = Math.max(
    0,
    instTotalPaid - instTotalInsurance - loanAmountCop,
  );

  const termInterestSaved = Math.max(
    0,
    Math.round(baseTotalInterest - termTotalInterest),
  );
  const termInsuranceSaved = Math.max(
    0,
    Math.round(baseTotalInsurance - termTotalInsurance),
  );
  const termTotalSavings = termInterestSaved + termInsuranceSaved;

  const instInterestSaved = Math.max(
    0,
    Math.round(baseTotalInterest - instTotalInterest),
  );
  const instInsuranceSaved = Math.max(
    0,
    Math.round(baseTotalInsurance - instTotalInsurance),
  );
  const instTotalSavings = instInterestSaved + instInsuranceSaved;

  const monthsSaved = Math.max(0, originalMonths - termMonths);

  const monthlyNetAccountRate =
    savingsAccountNetEaPercent === 0
      ? 0
      : Math.pow(1 + savingsAccountNetEaPercent / 100, 1 / 12) - 1;
  let prepayWealthBalance = 0;
  let investWealthBalance = 0;
  let investedPrincipal = 0;

  let simBaseBalance = loanAmountCop;
  let simTermBalance = loanAmountCop;

  for (let m = 1; m <= originalMonths; m++) {
    const uvrFactor =
      modality === "uvr" ? Math.pow(monthlyInflationFactor, m) : 1;
    const extraThisMonthCop =
      extraMonthlyCop + (m % 12 === 0 ? annualExtraCop : 0);

    let basePaymentCop = 0;
    if (simBaseBalance > 0.01) {
      const interestUnits = simBaseBalance * monthlyInterestRate;
      const piUnits = Math.min(baseUnitPI, simBaseBalance + interestUnits);
      simBaseBalance = Math.max(0, simBaseBalance - (piUnits - interestUnits));
      basePaymentCop = piUnits * uvrFactor + monthlyInsuranceCop;
    }

    let termPaymentCop = 0;
    if (simTermBalance > 0.01) {
      const interestUnits = simTermBalance * monthlyInterestRate;
      const extraUnits = extraThisMonthCop / uvrFactor;
      const piUnits = Math.min(
        baseUnitPI + extraUnits,
        simTermBalance + interestUnits,
      );
      simTermBalance = Math.max(0, simTermBalance - (piUnits - interestUnits));
      termPaymentCop = piUnits * uvrFactor + monthlyInsuranceCop;
    }

    const monthlyTotalBudgetCop = basePaymentCop + extraThisMonthCop;
    const prepaySurplusToInvestCop = Math.max(
      0,
      monthlyTotalBudgetCop - termPaymentCop,
    );

    prepayWealthBalance =
      prepayWealthBalance * (1 + monthlyNetAccountRate) +
      prepaySurplusToInvestCop;
    investWealthBalance =
      investWealthBalance * (1 + monthlyNetAccountRate) + extraThisMonthCop;
    investedPrincipal += extraThisMonthCop;
  }

  const investedExtraNetGainCop = Math.max(
    0,
    Math.round(investWealthBalance - investedPrincipal),
  );
  const debtRateVsNetAccountSpreadPercent = Number(
    (effectiveDebtEaPercent - savingsAccountNetEaPercent).toFixed(2),
  );
  const netAdvantagePrepayingCop = Math.round(
    prepayWealthBalance - investWealthBalance,
  );

  return {
    modality,
    loanAmountCop,
    originalMonths,
    remainingYears,
    annualRatePercent,
    annualInflationPercent,
    effectiveDebtEaPercent,
    monthlyInsuranceCop,
    extraMonthlyCop,
    annualExtraCop,
    savingsAccountEaPercent,
    savingsAccountNetEaPercent,
    base: {
      firstMonthTotalCop: Math.round(baseFirstMonthTotal),
      finalMonthTotalCop: Math.round(baseFinalMonthTotal),
      totalInterestCop: Math.round(baseTotalInterest),
      totalInsuranceCop: Math.round(baseTotalInsurance),
      totalPaidCop: Math.round(baseTotalPaid),
      months: originalMonths,
    },
    reduceTerm: {
      months: termMonths,
      monthsSaved,
      yearsSaved: Number((monthsSaved / 12).toFixed(1)),
      firstMonthWithExtraCop: Math.round(termFirstMonthWithExtra),
      totalExtraContributedCop: Math.round(termTotalExtraCop),
      totalInterestCop: Math.round(termTotalInterest),
      totalInsuranceCop: Math.round(termTotalInsurance),
      interestSavedCop: termInterestSaved,
      insuranceSavedCop: termInsuranceSaved,
      totalSavingsCop: termTotalSavings,
      percentInterestSaved:
        baseTotalInterest > 0
          ? Number(((termInterestSaved / baseTotalInterest) * 100).toFixed(1))
          : 0,
      totalPaidCop: Math.round(termTotalPaid),
    },
    reduceInstallment: {
      months: instMonths,
      firstMonthWithExtraCop: Math.round(instFirstMonthWithExtra),
      month12BaseInstallmentCop: Math.round(instMonth12Base),
      month36BaseInstallmentCop: Math.round(instMonth36Base),
      finalBaseInstallmentCop: Math.round(instFinalBase),
      totalExtraContributedCop: Math.round(instTotalExtraCop),
      totalInterestCop: Math.round(instTotalInterest),
      totalInsuranceCop: Math.round(instTotalInsurance),
      interestSavedCop: instInterestSaved,
      insuranceSavedCop: instInsuranceSaved,
      totalSavingsCop: instTotalSavings,
      percentInterestSaved:
        baseTotalInterest > 0
          ? Number(((instInterestSaved / baseTotalInterest) * 100).toFixed(1))
          : 0,
      totalPaidCop: Math.round(instTotalPaid),
    },
    opportunityComparison: {
      investedExtraPrincipalCop: Math.round(investedPrincipal),
      investedExtraNetGainCop,
      investedExtraFinalBalanceCop: Math.round(investWealthBalance),
      debtRateVsNetAccountSpreadPercent,
      betterToPrepayDebt: netAdvantagePrepayingCop >= 0,
      netAdvantagePrepayingCop,
    },
    yearlySeries,
  };
}
