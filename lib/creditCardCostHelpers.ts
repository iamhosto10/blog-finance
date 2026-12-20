import { COLOMBIA_REFERENCE_USURY_EA } from "./cardComparatorHighlights";
import { calcularAmortizacionFrancesa } from "./utils";

export { COLOMBIA_REFERENCE_USURY_EA };

export interface CreditCardCostInput {
  amountCop: number;
  termMonths: number;
  cardEaPercent: number;
  cardMonthlyFeeCop?: number;
  cardMonthlyInsuranceCop?: number;
  cashAdvanceFeeCop?: number;
  includeAdvance4x1000?: boolean;
  daysToStatementCutoff?: number;
  personalLoanEaPercent: number;
  personalLoanMonthlyInsuranceCop?: number;
  savingsAccountEaPercent?: number;
}

export interface CreditCardCostPreset {
  id: string;
  label: string;
  description: string;
  amountCop: number;
  termMonths: number;
  cardEaPercent: number;
  cardMonthlyFeeCop: number;
  cardMonthlyInsuranceCop: number;
  cashAdvanceFeeCop: number;
  includeAdvance4x1000: boolean;
  daysToStatementCutoff: number;
  personalLoanEaPercent: number;
  personalLoanMonthlyInsuranceCop: number;
}

export interface FinancingOptionBreakdown {
  id: "one_shot" | "card_installments" | "cash_advance" | "personal_loan";
  label: string;
  monthlyPaymentCop: number;
  totalInterestCop: number;
  totalFeesAndInsuranceCop: number;
  upfrontCostCop: number;
  totalPaidCop: number;
  extraCostVsPrincipalCop: number;
  surchargePercent: number;
  allInEffectiveEaPercent: number;
}

export interface CreditCardRealCostResult {
  amountCop: number;
  termMonths: number;
  usuryReferenceEaPercent: number;
  nearOrAboveUsury: boolean;
  oneShot: FinancingOptionBreakdown;
  cardInstallments: FinancingOptionBreakdown;
  cashAdvance: FinancingOptionBreakdown;
  personalLoan: FinancingOptionBreakdown;
  savingsVsCardInstallmentsWithLoanCop: number;
  savingsVsCashAdvanceWithLoanCop: number;
  advanceDayOneInterestCop: number;
  advanceExtraOverInstallmentsCop: number;
  saveFirstMonthsNeeded: number;
  saveFirstEarnedInterestCop: number;
  saveFirstAccountEaPercent: number;
  recommendedAlternative: "one_shot" | "personal_loan" | "save_first";
}

export const CREDIT_CARD_COST_PRESETS: CreditCardCostPreset[] = [
  {
    id: "electrodomestico-3m-18cuotas",
    label: "Compra $3.000.000 a 18 cuotas",
    description:
      "Compra de tecnología/hogar diferida con tarjeta clásica al 27,9% EA, cuota de manejo y seguro.",
    amountCop: 3_000_000,
    termMonths: 18,
    cardEaPercent: 27.9,
    cardMonthlyFeeCop: 29_000,
    cardMonthlyInsuranceCop: 9_500,
    cashAdvanceFeeCop: 18_500,
    includeAdvance4x1000: true,
    daysToStatementCutoff: 20,
    personalLoanEaPercent: 18.2,
    personalLoanMonthlyInsuranceCop: 12_000,
  },
  {
    id: "avance-efectivo-2m-12cuotas",
    label: "Avance $2.000.000 a 12 cuotas",
    description:
      "Efectivo urgente por cajero o app: cobra comisión fija, 4x1000 e intereses diarios desde el día 1.",
    amountCop: 2_000_000,
    termMonths: 12,
    cardEaPercent: 28.5,
    cardMonthlyFeeCop: 26_000,
    cardMonthlyInsuranceCop: 7_500,
    cashAdvanceFeeCop: 21_000,
    includeAdvance4x1000: true,
    daysToStatementCutoff: 24,
    personalLoanEaPercent: 19.0,
    personalLoanMonthlyInsuranceCop: 9_000,
  },
  {
    id: "compra-grande-8m-36cuotas",
    label: "Compra $8.000.000 a 36 cuotas",
    description:
      "Financiación larga a 3 años donde los intereses y cargos fijos casi duplican la deuda inicial.",
    amountCop: 8_000_000,
    termMonths: 36,
    cardEaPercent: 28.2,
    cardMonthlyFeeCop: 34_000,
    cardMonthlyInsuranceCop: 14_000,
    cashAdvanceFeeCop: 24_000,
    includeAdvance4x1000: true,
    daysToStatementCutoff: 18,
    personalLoanEaPercent: 17.5,
    personalLoanMonthlyInsuranceCop: 18_000,
  },
  {
    id: "tarjeta-sin-cuota-12m",
    label: "Tarjeta $0 cuota · $1.500.000 a 12m",
    description:
      "Incluso sin cuota de manejo, diferir a tasa cercana a usura sale mucho más caro que 1 cuota o libre inversión.",
    amountCop: 1_500_000,
    termMonths: 12,
    cardEaPercent: 27.5,
    cardMonthlyFeeCop: 0,
    cardMonthlyInsuranceCop: 5_000,
    cashAdvanceFeeCop: 15_000,
    includeAdvance4x1000: false,
    daysToStatementCutoff: 15,
    personalLoanEaPercent: 18.0,
    personalLoanMonthlyInsuranceCop: 6_000,
  },
];

function clampNonNegative(value: number | undefined): number {
  if (!Number.isFinite(value) || (value ?? 0) < 0) return 0;
  return value!;
}

/**
 * Estima la TEA equivalente todo-incluido (intereses + comisiones + seguros + cuota de manejo)
 * mediante búsqueda binaria sobre la TIR mensual de la cuota media vs. capital recibido.
 */
function estimateAllInEffectiveEaPercent(
  principalReceivedCop: number,
  totalOutflowCop: number,
  termMonths: number,
): number {
  if (principalReceivedCop <= 0 || termMonths <= 0) return 0;
  if (totalOutflowCop <= principalReceivedCop) return 0;
  if (termMonths === 1) {
    const simpleRatio = totalOutflowCop / principalReceivedCop;
    return Number(((Math.pow(simpleRatio, 12) - 1) * 100).toFixed(1));
  }

  const levelPayment = totalOutflowCop / termMonths;
  let low = 0;
  let high = 0.25; // hasta ~1355% EA
  for (let iter = 0; iter < 40; iter++) {
    const mid = (low + high) / 2;
    const pv =
      mid === 0
        ? levelPayment * termMonths
        : levelPayment * ((1 - Math.pow(1 + mid, -termMonths)) / mid);
    if (pv > principalReceivedCop) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const monthlyIrr = (low + high) / 2;
  return Number(((Math.pow(1 + monthlyIrr, 12) - 1) * 100).toFixed(1));
}

function buildAmortizedOption(params: {
  id: FinancingOptionBreakdown["id"];
  label: string;
  principalCop: number;
  eaPercent: number;
  termMonths: number;
  monthlyExtraCop: number;
  upfrontCostCop?: number;
  extraDayOneInterestCop?: number;
}): FinancingOptionBreakdown {
  const upfront = Math.round(params.upfrontCostCop ?? 0);
  const dayOneInterest = Math.round(params.extraDayOneInterestCop ?? 0);

  let monthlyBasePayment = 0;
  let baseInterest = 0;
  if (params.eaPercent === 0) {
    monthlyBasePayment = params.principalCop / params.termMonths;
  } else {
    const plan = calcularAmortizacionFrancesa(
      params.principalCop,
      params.eaPercent / 100,
      params.termMonths,
      0,
    );
    monthlyBasePayment = plan.tabla[0]?.cuotaTotal ?? 0;
    baseInterest = plan.total.totalinteresMensual;
  }

  const monthlyPaymentCop = Math.round(
    monthlyBasePayment + params.monthlyExtraCop,
  );
  const totalInterestCop = baseInterest + dayOneInterest;
  const totalFeesAndInsuranceCop = Math.round(
    params.monthlyExtraCop * params.termMonths,
  );
  const totalPaidCop =
    params.principalCop + totalInterestCop + totalFeesAndInsuranceCop + upfront;
  const extraCostVsPrincipalCop = totalPaidCop - params.principalCop;
  const surchargePercent =
    params.principalCop > 0
      ? Number(((extraCostVsPrincipalCop / params.principalCop) * 100).toFixed(1))
      : 0;

  return {
    id: params.id,
    label: params.label,
    monthlyPaymentCop,
    totalInterestCop,
    totalFeesAndInsuranceCop,
    upfrontCostCop: upfront,
    totalPaidCop,
    extraCostVsPrincipalCop,
    surchargePercent,
    allInEffectiveEaPercent: estimateAllInEffectiveEaPercent(
      params.principalCop,
      totalPaidCop,
      params.termMonths,
    ),
  };
}

/**
 * Calcula el costo real en Colombia de financiar una compra con tarjeta de crédito
 * a cuotas vs. avance en efectivo (con comisión, 4x1000 e interés desde el día 1)
 * vs. crédito de libre inversión y ahorro previo en cuenta remunerada EA.
 */
export function calculateCreditCardRealCost(
  input: CreditCardCostInput,
): CreditCardRealCostResult | null {
  const amountCop = Math.round(clampNonNegative(input.amountCop));
  if (amountCop <= 0) return null;

  const termMonths = Math.min(
    60,
    Math.max(2, Math.round(clampNonNegative(input.termMonths) || 12)),
  );
  const cardEaPercent = Math.min(100, clampNonNegative(input.cardEaPercent));
  const cardMonthlyFeeCop = Math.round(clampNonNegative(input.cardMonthlyFeeCop));
  const cardMonthlyInsuranceCop = Math.round(
    clampNonNegative(input.cardMonthlyInsuranceCop),
  );
  const cashAdvanceFeeCop = Math.round(clampNonNegative(input.cashAdvanceFeeCop));
  const daysToStatementCutoff = Math.min(
    45,
    Math.max(0, Math.round(clampNonNegative(input.daysToStatementCutoff))),
  );
  const personalLoanEaPercent = Math.min(
    100,
    clampNonNegative(input.personalLoanEaPercent),
  );
  const personalLoanMonthlyInsuranceCop = Math.round(
    clampNonNegative(input.personalLoanMonthlyInsuranceCop),
  );

  // 1) Compra a 1 cuota (periodo de gracia: 0% interés)
  const oneShot: FinancingOptionBreakdown = {
    id: "one_shot",
    label: "Tarjeta a 1 cuota (sin intereses)",
    monthlyPaymentCop: amountCop + cardMonthlyFeeCop,
    totalInterestCop: 0,
    totalFeesAndInsuranceCop: cardMonthlyFeeCop,
    upfrontCostCop: 0,
    totalPaidCop: amountCop + cardMonthlyFeeCop,
    extraCostVsPrincipalCop: cardMonthlyFeeCop,
    surchargePercent: Number(((cardMonthlyFeeCop / amountCop) * 100).toFixed(1)),
    allInEffectiveEaPercent: 0,
  };

  // 2) Tarjeta diferida a N cuotas
  const cardMonthlyExtras = cardMonthlyFeeCop + cardMonthlyInsuranceCop;
  const cardInstallments = buildAmortizedOption({
    id: "card_installments",
    label: `Tarjeta diferida a ${termMonths} cuotas`,
    principalCop: amountCop,
    eaPercent: cardEaPercent,
    termMonths,
    monthlyExtraCop: cardMonthlyExtras,
  });

  // 3) Avance en efectivo: cobra interés diario desde el día 1 hasta el corte + comisión + 4x1000
  const dailyRate =
    cardEaPercent > 0 ? Math.pow(1 + cardEaPercent / 100, 1 / 365) - 1 : 0;
  const advanceDayOneInterestCop = Math.round(
    amountCop * (Math.pow(1 + dailyRate, daysToStatementCutoff) - 1),
  );
  const gmfAdvanceCop = input.includeAdvance4x1000
    ? Math.round(amountCop * 0.004)
    : 0;
  const cashAdvance = buildAmortizedOption({
    id: "cash_advance",
    label: `Avance en efectivo a ${termMonths} cuotas`,
    principalCop: amountCop,
    eaPercent: cardEaPercent,
    termMonths,
    monthlyExtraCop: cardMonthlyExtras,
    upfrontCostCop: cashAdvanceFeeCop + gmfAdvanceCop,
    extraDayOneInterestCop: advanceDayOneInterestCop,
  });

  // 4) Crédito de libre inversión
  const personalLoan = buildAmortizedOption({
    id: "personal_loan",
    label: `Crédito libre inversión a ${termMonths} meses`,
    principalCop: amountCop,
    eaPercent: personalLoanEaPercent,
    termMonths,
    monthlyExtraCop: personalLoanMonthlyInsuranceCop,
  });

  // 5) Alternativa: ahorrar la misma cuota mensual de tarjeta en cuenta remunerada EA
  const rawSavingsEa =
    input.savingsAccountEaPercent && input.savingsAccountEaPercent > 0
      ? input.savingsAccountEaPercent
      : 9.5;
  const netSavingsEa = rawSavingsEa * 0.93;
  const monthlySavingsRate = Math.pow(1 + netSavingsEa / 100, 1 / 12) - 1;
  const targetMonthlyContribution = Math.max(
    1,
    cardInstallments.monthlyPaymentCop,
  );
  let savedBalance = 0;
  let saveFirstMonthsNeeded = 0;
  while (savedBalance < amountCop && saveFirstMonthsNeeded < 120) {
    saveFirstMonthsNeeded += 1;
    savedBalance =
      (savedBalance + targetMonthlyContribution) * (1 + monthlySavingsRate);
  }
  const totalSavedPrincipal = targetMonthlyContribution * saveFirstMonthsNeeded;
  const saveFirstEarnedInterestCop = Math.max(
    0,
    Math.round(savedBalance - totalSavedPrincipal),
  );

  const savingsVsCardInstallmentsWithLoanCop =
    cardInstallments.totalPaidCop - personalLoan.totalPaidCop;
  const savingsVsCashAdvanceWithLoanCop =
    cashAdvance.totalPaidCop - personalLoan.totalPaidCop;
  const advanceExtraOverInstallmentsCop =
    cashAdvance.totalPaidCop - cardInstallments.totalPaidCop;

  const recommendedAlternative: CreditCardRealCostResult["recommendedAlternative"] =
    savingsVsCardInstallmentsWithLoanCop > 0 ? "personal_loan" : "save_first";

  return {
    amountCop,
    termMonths,
    usuryReferenceEaPercent: COLOMBIA_REFERENCE_USURY_EA,
    nearOrAboveUsury: cardEaPercent >= COLOMBIA_REFERENCE_USURY_EA - 2,
    oneShot,
    cardInstallments,
    cashAdvance,
    personalLoan,
    savingsVsCardInstallmentsWithLoanCop,
    savingsVsCashAdvanceWithLoanCop,
    advanceDayOneInterestCop,
    advanceExtraOverInstallmentsCop,
    saveFirstMonthsNeeded,
    saveFirstEarnedInterestCop,
    saveFirstAccountEaPercent: Number(rawSavingsEa.toFixed(2)),
    recommendedAlternative,
  };
}
