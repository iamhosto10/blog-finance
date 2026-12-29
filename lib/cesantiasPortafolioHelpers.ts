import { GMF_4X1000_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { computeMonthlyPayment } from "./creditAndHousingHelpers";
import {
  AUXILIO_TRANSPORTE_TOPE_COP,
  calculatePrimaAndCesantias,
  SMMLV_2026_COP,
} from "./primaAndCesantiasHelpers";

export type CesantiasPortafolioGoal =
  | "vivienda_abono_credito"
  | "vivienda_cuota_inicial"
  | "educacion_matricula"
  | "mantener_desempleo";

export interface CesantiasPortafolioInput {
  monthlySalaryCop: number;
  variableSalaryCop: number;
  daysWorkedYear: number;
  includeTransportAllowance?: boolean;
  accumulatedCesantiasCop: number;
  withdrawalGoal: CesantiasPortafolioGoal;
  withdrawalAmountCop: number;
  alternativeLoanEaPercent: number;
  shortTermFundEaPercent: number;
  longTermFundEaPercent: number;
  annualInflationPercent: number;
  horizonYears: number;
  monthlyEssentialExpensesCop: number;
  applyGmfOnWithdrawal: boolean;
  savingsAccountEaPercent?: number;
}

export interface CesantiasPortafolioPreset {
  id: string;
  label: string;
  description: string;
  input: Omit<CesantiasPortafolioInput, "savingsAccountEaPercent">;
}

export interface CesantiasYearlyProjectionRow {
  year: number;
  shortTermBalanceCop: number;
  longTermBalanceCop: number;
  remainingAfterWithdrawalCop: number;
  cumulativeDebtInterestSavedCop: number;
}

export interface CesantiasPortafolioResult {
  monthlySalaryCop: number;
  eligibleForTransportAllowance: boolean;
  transportAllowanceIncludedCop: number;
  liquidationBaseCop: number;
  annualCesantiasCop: number;
  annualInteresesCesantiasCop: number;
  interesesNetGain12MonthsCop: number;
  accumulatedBeforeDepositCop: number;
  totalAvailableCesantiasCop: number;
  withdrawalGoal: CesantiasPortafolioGoal;
  requestedWithdrawalCop: number;
  effectiveWithdrawalCop: number;
  gmfCostCop: number;
  netCashAppliedToGoalCop: number;
  remainingInFundCop: number;
  horizonYears: number;
  shortTermFinalNominalCop: number;
  shortTermFinalRealCop: number;
  longTermFinalNominalCop: number;
  longTermFinalRealCop: number;
  shortVsLongOpportunityLossCop: number;
  remainingFundFinalNominalCop: number;
  debtInterestAvoidedCop: number;
  lostCompoundingOnWithdrawnCop: number;
  netBenefitOfWithdrawalCop: number;
  recommendsWithdrawal: boolean;
  emergencyMonthsBefore: number;
  emergencyMonthsAfter: number;
  lowEmergencyAlert: boolean;
  savingsAccountEaPercent: number;
  yearlyRows: CesantiasYearlyProjectionRow[];
}

export const CESANTIAS_PORTAFOLIO_PRESETS: readonly CesantiasPortafolioPreset[] =
  [
    {
      id: "abono-hipoteca-14m",
      label: "Abonar $14M a crédito de vivienda",
      description:
        "Empleado con salario de $4,5M y $14M acumulados evaluando retirar cesantías para abonar a una hipoteca al 13,5% EA.",
      input: {
        monthlySalaryCop: 4_500_000,
        variableSalaryCop: 0,
        daysWorkedYear: 360,
        includeTransportAllowance: false,
        accumulatedCesantiasCop: 14_000_000,
        withdrawalGoal: "vivienda_abono_credito",
        withdrawalAmountCop: 14_000_000,
        alternativeLoanEaPercent: 13.5,
        shortTermFundEaPercent: 6.2,
        longTermFundEaPercent: 10.2,
        annualInflationPercent: 5.0,
        horizonYears: 5,
        monthlyEssentialExpensesCop: 3_000_000,
        applyGmfOnWithdrawal: false,
      },
    },
    {
      id: "trampa-corto-plazo",
      label: "Alerta Portafolio Corto Plazo (5 años)",
      description:
        "Compara cuánto pierdes por dejar tus cesantías dormidas en Portafolio Corto Plazo (6% EA) frente a Largo Plazo (10,2% EA).",
      input: {
        monthlySalaryCop: 3_200_000,
        variableSalaryCop: 0,
        daysWorkedYear: 360,
        includeTransportAllowance: true,
        accumulatedCesantiasCop: 16_000_000,
        withdrawalGoal: "mantener_desempleo",
        withdrawalAmountCop: 0,
        alternativeLoanEaPercent: 14.0,
        shortTermFundEaPercent: 6.0,
        longTermFundEaPercent: 10.2,
        annualInflationPercent: 5.0,
        horizonYears: 5,
        monthlyEssentialExpensesCop: 2_300_000,
        applyGmfOnWithdrawal: false,
      },
    },
    {
      id: "matricula-educacion-8m",
      label: "Retiro parcial educación ($8M)",
      description:
        "Evaluación de retirar $8M para pagar matrícula de posgrado o universidad evitando un crédito de consumo al 20,5% EA.",
      input: {
        monthlySalaryCop: 5_500_000,
        variableSalaryCop: 500_000,
        daysWorkedYear: 360,
        includeTransportAllowance: false,
        accumulatedCesantiasCop: 12_000_000,
        withdrawalGoal: "educacion_matricula",
        withdrawalAmountCop: 8_000_000,
        alternativeLoanEaPercent: 20.5,
        shortTermFundEaPercent: 6.2,
        longTermFundEaPercent: 10.2,
        annualInflationPercent: 5.0,
        horizonYears: 3,
        monthlyEssentialExpensesCop: 3_500_000,
        applyGmfOnWithdrawal: true,
      },
    },
    {
      id: "colchon-smmlv-2026",
      label: "1 SMMLV 2026 + Colchón de desempleo",
      description:
        "Liquidación anual exacta con salario mínimo 2026 ($1.750.905 + auxilio de transporte) y rendimiento de intereses en cuenta EA.",
      input: {
        monthlySalaryCop: SMMLV_2026_COP,
        variableSalaryCop: 0,
        daysWorkedYear: 360,
        includeTransportAllowance: true,
        accumulatedCesantiasCop: 2_000_000,
        withdrawalGoal: "mantener_desempleo",
        withdrawalAmountCop: 0,
        alternativeLoanEaPercent: 15.0,
        shortTermFundEaPercent: 6.2,
        longTermFundEaPercent: 10.2,
        annualInflationPercent: 5.0,
        horizonYears: 4,
        monthlyEssentialExpensesCop: 1_650_000,
        applyGmfOnWithdrawal: false,
      },
    },
  ];

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function estimateAvoidedLoanInterest(
  principalCop: number,
  eaPercent: number,
  months: number,
): number {
  if (principalCop <= 0 || eaPercent <= 0 || months <= 0) return 0;
  const monthlyPayment = computeMonthlyPayment(principalCop, eaPercent, months);
  return Math.max(0, monthlyPayment * months - principalCop);
}

/**
 * Liquida cesantías e intereses del año (Art. 249 CST / Ley 52 de 1975) y
 * proyecta el impacto patrimonial de un retiro parcial (vivienda o educación)
 * frente a mantener el saldo en Portafolio Corto Plazo o Largo Plazo del fondo.
 */
export function calculateCesantiasPortafolio(
  input: CesantiasPortafolioInput,
): CesantiasPortafolioResult {
  const monthlySalaryCop = Math.round(
    clamp(input.monthlySalaryCop, 500_000, 120_000_000),
  );
  const variableSalaryCop = Math.round(
    clamp(input.variableSalaryCop, 0, 60_000_000),
  );
  const daysWorkedYear = Math.round(clamp(input.daysWorkedYear, 1, 360));
  const eligibleForTransportAllowance =
    monthlySalaryCop <= AUXILIO_TRANSPORTE_TOPE_COP;
  const includeTransportAllowance =
    input.includeTransportAllowance ?? eligibleForTransportAllowance;

  const savingsAccountEaPercent = clamp(
    input.savingsAccountEaPercent ?? 9.5,
    0,
    35,
  );

  const annualLiquidation = calculatePrimaAndCesantias({
    salaryCop: monthlySalaryCop,
    variableSalaryCop,
    includeTransportAllowance,
    daysWorkedPrima: Math.min(180, daysWorkedYear),
    daysWorkedCesantias: daysWorkedYear,
    accountEaPercent: savingsAccountEaPercent,
  });

  const annualCesantiasCop = annualLiquidation?.cesantiasCop ?? 0;
  const annualInteresesCesantiasCop =
    annualLiquidation?.interesesCesantiasCop ?? 0;
  const transportAllowanceIncludedCop =
    annualLiquidation?.transportAllowanceIncludedCop ?? 0;
  const liquidationBaseCop =
    annualLiquidation?.liquidationBaseCop ?? monthlySalaryCop;

  const netSavingsEa =
    (savingsAccountEaPercent / 100) * (1 - SAVINGS_RETENTION_RATE);
  const interesesNetGain12MonthsCop = Math.round(
    annualInteresesCesantiasCop * netSavingsEa,
  );

  const accumulatedBeforeDepositCop = Math.round(
    clamp(input.accumulatedCesantiasCop, 0, 500_000_000),
  );
  const totalAvailableCesantiasCop =
    accumulatedBeforeDepositCop + annualCesantiasCop;

  const requestedWithdrawalCop =
    input.withdrawalGoal === "mantener_desempleo"
      ? 0
      : Math.round(clamp(input.withdrawalAmountCop, 0, 500_000_000));
  const effectiveWithdrawalCop = Math.min(
    requestedWithdrawalCop,
    totalAvailableCesantiasCop,
  );

  const gmfCostCop = input.applyGmfOnWithdrawal
    ? Math.round(effectiveWithdrawalCop * GMF_4X1000_RATE)
    : 0;
  const netCashAppliedToGoalCop = Math.max(
    0,
    effectiveWithdrawalCop - gmfCostCop,
  );
  const remainingInFundCop = Math.max(
    0,
    totalAvailableCesantiasCop - effectiveWithdrawalCop,
  );

  const horizonYears = Math.round(clamp(input.horizonYears, 1, 10));
  const shortTermRate = clamp(input.shortTermFundEaPercent, 0, 25) / 100;
  const longTermRate = clamp(input.longTermFundEaPercent, 0, 25) / 100;
  const inflationRate = clamp(input.annualInflationPercent, 0, 20) / 100;
  const alternativeLoanEaPercent = clamp(input.alternativeLoanEaPercent, 0, 45);
  const monthlyEssentialExpensesCop = Math.round(
    clamp(input.monthlyEssentialExpensesCop, 500_000, 60_000_000),
  );

  const shortTermFinalNominalCop = Math.round(
    totalAvailableCesantiasCop * Math.pow(1 + shortTermRate, horizonYears),
  );
  const longTermFinalNominalCop = Math.round(
    totalAvailableCesantiasCop * Math.pow(1 + longTermRate, horizonYears),
  );
  const inflationFactor = Math.pow(1 + inflationRate, horizonYears);
  const shortTermFinalRealCop = Math.round(
    shortTermFinalNominalCop / inflationFactor,
  );
  const longTermFinalRealCop = Math.round(
    longTermFinalNominalCop / inflationFactor,
  );
  const shortVsLongOpportunityLossCop = Math.max(
    0,
    longTermFinalNominalCop - shortTermFinalNominalCop,
  );

  const remainingFundFinalNominalCop = Math.round(
    remainingInFundCop * Math.pow(1 + longTermRate, horizonYears),
  );

  const debtInterestAvoidedCop = Math.round(
    estimateAvoidedLoanInterest(
      netCashAppliedToGoalCop,
      alternativeLoanEaPercent,
      horizonYears * 12,
    ),
  );

  const lostCompoundingOnWithdrawnCop = Math.round(
    effectiveWithdrawalCop * Math.pow(1 + longTermRate, horizonYears) -
      effectiveWithdrawalCop,
  );

  const netBenefitOfWithdrawalCop =
    effectiveWithdrawalCop > 0
      ? Math.round(
          debtInterestAvoidedCop - lostCompoundingOnWithdrawnCop - gmfCostCop,
        )
      : 0;

  const emergencyMonthsBefore =
    Math.round((totalAvailableCesantiasCop / monthlyEssentialExpensesCop) * 10) /
    10;
  const emergencyMonthsAfter =
    Math.round((remainingInFundCop / monthlyEssentialExpensesCop) * 10) / 10;
  const lowEmergencyAlert =
    effectiveWithdrawalCop > 0 && emergencyMonthsAfter < 3;

  const yearlyRows: CesantiasYearlyProjectionRow[] = [];
  for (let y = 1; y <= horizonYears; y++) {
    const shortBal = Math.round(
      totalAvailableCesantiasCop * Math.pow(1 + shortTermRate, y),
    );
    const longBal = Math.round(
      totalAvailableCesantiasCop * Math.pow(1 + longTermRate, y),
    );
    const remBal = Math.round(remainingInFundCop * Math.pow(1 + longTermRate, y));
    const avoidedY = Math.round(
      estimateAvoidedLoanInterest(
        netCashAppliedToGoalCop,
        alternativeLoanEaPercent,
        y * 12,
      ),
    );
    yearlyRows.push({
      year: y,
      shortTermBalanceCop: shortBal,
      longTermBalanceCop: longBal,
      remainingAfterWithdrawalCop: remBal,
      cumulativeDebtInterestSavedCop: avoidedY,
    });
  }

  return {
    monthlySalaryCop,
    eligibleForTransportAllowance,
    transportAllowanceIncludedCop,
    liquidationBaseCop,
    annualCesantiasCop,
    annualInteresesCesantiasCop,
    interesesNetGain12MonthsCop,
    accumulatedBeforeDepositCop,
    totalAvailableCesantiasCop,
    withdrawalGoal: input.withdrawalGoal,
    requestedWithdrawalCop,
    effectiveWithdrawalCop,
    gmfCostCop,
    netCashAppliedToGoalCop,
    remainingInFundCop,
    horizonYears,
    shortTermFinalNominalCop,
    shortTermFinalRealCop,
    longTermFinalNominalCop,
    longTermFinalRealCop,
    shortVsLongOpportunityLossCop,
    remainingFundFinalNominalCop,
    debtInterestAvoidedCop,
    lostCompoundingOnWithdrawnCop,
    netBenefitOfWithdrawalCop,
    recommendsWithdrawal:
      effectiveWithdrawalCop > 0 && netBenefitOfWithdrawalCop > 0,
    emergencyMonthsBefore,
    emergencyMonthsAfter,
    lowEmergencyAlert,
    savingsAccountEaPercent,
    yearlyRows,
  };
}
