import { CDT_RETENTION_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { computeMonthlyPayment } from "./creditAndHousingHelpers";

export type RentalWinnerChannel =
  | "traditional"
  | "short_term"
  | "savings_ea"
  | "cdt";

export interface RentalPropertyInput {
  propertyPriceCop: number;
  downPaymentPercent: number;
  closingCostsPercent: number;
  mortgageRateEaPercent: number;
  termYears: number;
  traditionalMonthlyRentCop: number;
  traditionalVacancyPercent: number;
  shortTermNightlyRateCop: number;
  shortTermOccupancyPercent: number;
  shortTermPlatformAndMgmtPercent: number;
  shortTermExtraMonthlyOpsCop: number;
  shortTermExtraFurnishingCop: number;
  monthlyHoaAdminCop: number;
  annualPredialAndInsuranceCop: number;
  annualMaintenancePercent: number;
  incomeTaxRatePercent: number;
  annualAppreciationPercent: number;
  horizonYears: number;
  savingsAccountEaPercent?: number;
  cdtEaPercent?: number;
}

export interface RentalPropertyPreset {
  id: string;
  label: string;
  description: string;
  input: Omit<RentalPropertyInput, "savingsAccountEaPercent" | "cdtEaPercent">;
}

export interface RentalStrategySummary {
  initialCashCop: number;
  grossMonthlyIncomeYear1Cop: number;
  operatingMonthlyExpensesYear1Cop: number;
  monthlyMortgageCop: number;
  estimatedMonthlyTaxYear1Cop: number;
  netMonthlyCashFlowYear1Cop: number;
  grossCapRatePercent: number;
  netCapRatePercent: number;
  cashOnCashYear1Percent: number;
  finalPropertyValueCop: number;
  remainingMortgageCop: number;
  accumulatedCashFlowCop: number;
  finalNetWorthCop: number;
  annualizedReturnPercent: number;
}

export interface RentalYearPoint {
  year: number;
  propertyValueCop: number;
  traditionalNetWorthCop: number;
  shortTermNetWorthCop: number;
  savingsEaNetWorthCop: number;
  cdtNetWorthCop: number;
}

export interface RentalPropertyResult {
  loanAmountCop: number;
  monthlyMortgageCop: number;
  traditionalInitialCashCop: number;
  shortTermInitialCashCop: number;
  savingsAccountNetEaPercent: number;
  cdtNetEaPercent: number;
  traditional: RentalStrategySummary;
  shortTerm: RentalStrategySummary;
  savingsAccount: {
    initialCashCop: number;
    finalNetWorthCop: number;
    annualizedReturnPercent: number;
  };
  cdt: {
    initialCashCop: number;
    finalNetWorthCop: number;
    annualizedReturnPercent: number;
  };
  winner: RentalWinnerChannel;
  breakevenShortTermOccupancyPercent: number | null;
  shortTermVsTraditionalMonthlyDiffCop: number;
  yearlySeries: RentalYearPoint[];
}

export const RENTAL_PROPERTY_PRESETS: RentalPropertyPreset[] = [
  {
    id: "apartaestudio-credito",
    label: "Apartaestudio $280M (Crédito 70% · Arriendo vs. Airbnb)",
    description:
      "Inversión típica en Bogotá/Medellín comparando renta tradicional frente a renta corta.",
    input: {
      propertyPriceCop: 280_000_000,
      downPaymentPercent: 30,
      closingCostsPercent: 3.0,
      mortgageRateEaPercent: 11.5,
      termYears: 15,
      traditionalMonthlyRentCop: 1_900_000,
      traditionalVacancyPercent: 5,
      shortTermNightlyRateCop: 185_000,
      shortTermOccupancyPercent: 58,
      shortTermPlatformAndMgmtPercent: 18,
      shortTermExtraMonthlyOpsCop: 420_000,
      shortTermExtraFurnishingCop: 18_000_000,
      monthlyHoaAdminCop: 320_000,
      annualPredialAndInsuranceCop: 2_600_000,
      annualMaintenancePercent: 0.8,
      incomeTaxRatePercent: 10,
      annualAppreciationPercent: 5.0,
      horizonYears: 10,
    },
  },
  {
    id: "apto-contado",
    label: "Apartamento de Contado $340M (Sin hipoteca)",
    description:
      "Mide Cap Rate neto real y compara el inmueble pagado de contado contra Cuenta EA y CDT.",
    input: {
      propertyPriceCop: 340_000_000,
      downPaymentPercent: 100,
      closingCostsPercent: 2.5,
      mortgageRateEaPercent: 0,
      termYears: 15,
      traditionalMonthlyRentCop: 2_250_000,
      traditionalVacancyPercent: 5,
      shortTermNightlyRateCop: 210_000,
      shortTermOccupancyPercent: 55,
      shortTermPlatformAndMgmtPercent: 18,
      shortTermExtraMonthlyOpsCop: 460_000,
      shortTermExtraFurnishingCop: 22_000_000,
      monthlyHoaAdminCop: 380_000,
      annualPredialAndInsuranceCop: 3_200_000,
      annualMaintenancePercent: 0.8,
      incomeTaxRatePercent: 12,
      annualAppreciationPercent: 5.0,
      horizonYears: 10,
    },
  },
  {
    id: "suite-turistica-65",
    label: "Suite Turística $320M (70% ocupación renta corta)",
    description:
      "Zona de alta demanda turística donde la renta corta supera ampliamente al arriendo largo.",
    input: {
      propertyPriceCop: 320_000_000,
      downPaymentPercent: 30,
      closingCostsPercent: 3.0,
      mortgageRateEaPercent: 11.2,
      termYears: 15,
      traditionalMonthlyRentCop: 2_050_000,
      traditionalVacancyPercent: 5,
      shortTermNightlyRateCop: 285_000,
      shortTermOccupancyPercent: 70,
      shortTermPlatformAndMgmtPercent: 18,
      shortTermExtraMonthlyOpsCop: 500_000,
      shortTermExtraFurnishingCop: 24_000_000,
      monthlyHoaAdminCop: 390_000,
      annualPredialAndInsuranceCop: 3_000_000,
      annualMaintenancePercent: 1.0,
      incomeTaxRatePercent: 12,
      annualAppreciationPercent: 5.5,
      horizonYears: 10,
    },
  },
  {
    id: "credito-caro-vs-ea",
    label: "Crédito 12,5% EA vs. Cuenta Remunerada",
    description:
      "Cuando la tasa hipotecaria es alta y el canon tradicional es bajo frente a tasas EA.",
    input: {
      propertyPriceCop: 260_000_000,
      downPaymentPercent: 30,
      closingCostsPercent: 3.0,
      mortgageRateEaPercent: 12.5,
      termYears: 15,
      traditionalMonthlyRentCop: 1_450_000,
      traditionalVacancyPercent: 8,
      shortTermNightlyRateCop: 150_000,
      shortTermOccupancyPercent: 45,
      shortTermPlatformAndMgmtPercent: 20,
      shortTermExtraMonthlyOpsCop: 430_000,
      shortTermExtraFurnishingCop: 16_000_000,
      monthlyHoaAdminCop: 340_000,
      annualPredialAndInsuranceCop: 2_500_000,
      annualMaintenancePercent: 0.9,
      incomeTaxRatePercent: 10,
      annualAppreciationPercent: 4.5,
      horizonYears: 8,
    },
  },
];

function clampNonNegative(value: number | undefined): number {
  if (!Number.isFinite(value) || (value ?? 0) < 0) return 0;
  return value!;
}

function eaToMonthlyRate(eaDecimal: number): number {
  if (eaDecimal <= 0) return 0;
  return Math.pow(1 + eaDecimal, 1 / 12) - 1;
}

function computeCagrPercent(
  initialCop: number,
  finalCop: number,
  years: number,
): number {
  if (initialCop <= 0 || finalCop <= 0 || years <= 0) return 0;
  const cagr = Math.pow(finalCop / initialCop, 1 / years) - 1;
  return Number((cagr * 100).toFixed(2));
}

/**
 * Simula la rentabilidad neta real y patrimonio a N años de invertir en un inmueble
 * para arriendo tradicional vs. renta corta (Airbnb/Booking) frente a dejar el mismo
 * capital inicial en Cuenta Remunerada EA o CDT.
 */
export function calculateRentalPropertyInvestment(
  raw: RentalPropertyInput,
): RentalPropertyResult {
  const propertyPriceCop = Math.max(40_000_000, clampNonNegative(raw.propertyPriceCop));
  const downPaymentPercent = Math.min(
    100,
    Math.max(10, clampNonNegative(raw.downPaymentPercent) || 30),
  );
  const closingCostsPercent = Math.min(
    10,
    clampNonNegative(raw.closingCostsPercent),
  );
  const mortgageRateEaPercent = Math.min(
    30,
    clampNonNegative(raw.mortgageRateEaPercent),
  );
  const termYears = Math.min(30, Math.max(1, Math.round(raw.termYears || 15)));
  const traditionalMonthlyRentCop = clampNonNegative(raw.traditionalMonthlyRentCop);
  const traditionalVacancyPercent = Math.min(
    60,
    clampNonNegative(raw.traditionalVacancyPercent),
  );
  const shortTermNightlyRateCop = clampNonNegative(raw.shortTermNightlyRateCop);
  const shortTermOccupancyPercent = Math.min(
    100,
    clampNonNegative(raw.shortTermOccupancyPercent),
  );
  const shortTermPlatformAndMgmtPercent = Math.min(
    50,
    clampNonNegative(raw.shortTermPlatformAndMgmtPercent),
  );
  const shortTermExtraMonthlyOpsCop = clampNonNegative(
    raw.shortTermExtraMonthlyOpsCop,
  );
  const shortTermExtraFurnishingCop = clampNonNegative(
    raw.shortTermExtraFurnishingCop,
  );
  const monthlyHoaAdminCop = clampNonNegative(raw.monthlyHoaAdminCop);
  const annualPredialAndInsuranceCop = clampNonNegative(
    raw.annualPredialAndInsuranceCop,
  );
  const annualMaintenancePercent = Math.min(
    5,
    clampNonNegative(raw.annualMaintenancePercent),
  );
  const incomeTaxRatePercent = Math.min(
    40,
    clampNonNegative(raw.incomeTaxRatePercent),
  );
  const annualAppreciationPercent = Math.min(
    15,
    Math.max(-5, Number.isFinite(raw.annualAppreciationPercent) ? raw.annualAppreciationPercent : 5),
  );
  const horizonYears = Math.min(25, Math.max(1, Math.round(raw.horizonYears || 10)));

  const savingsGrossEa = Math.min(25, Math.max(0, raw.savingsAccountEaPercent ?? 9.5));
  const cdtGrossEa = Math.min(25, Math.max(0, raw.cdtEaPercent ?? 10.2));
  const savingsAccountNetEaDecimal =
    (savingsGrossEa / 100) * (1 - SAVINGS_RETENTION_RATE);
  const cdtNetEaDecimal = (cdtGrossEa / 100) * (1 - CDT_RETENTION_RATE);

  const downPaymentCop = Math.round(propertyPriceCop * (downPaymentPercent / 100));
  const closingCostsCop = Math.round(propertyPriceCop * (closingCostsPercent / 100));
  const loanAmountCop = Math.max(0, propertyPriceCop - downPaymentCop);

  const monthlyMortgageRate = eaToMonthlyRate(mortgageRateEaPercent / 100);
  const termMonths = termYears * 12;
  const monthlyMortgageCop =
    loanAmountCop > 0
      ? Math.round(computeMonthlyPayment(loanAmountCop, monthlyMortgageRate, termMonths))
      : 0;

  const traditionalInitialCashCop = downPaymentCop + closingCostsCop;
  const shortTermInitialCashCop =
    traditionalInitialCashCop + shortTermExtraFurnishingCop;

  const monthlyPredialAndInsYear1 = annualPredialAndInsuranceCop / 12;
  const monthlyMaintenanceYear1 =
    (propertyPriceCop * (annualMaintenancePercent / 100)) / 12;
  const basePropertyMonthlyOpsYear1 =
    monthlyHoaAdminCop + monthlyPredialAndInsYear1 + monthlyMaintenanceYear1;

  // Año 1 metrics — Tradicional
  const tradGrossYear1 =
    traditionalMonthlyRentCop * (1 - traditionalVacancyPercent / 100);
  const tradNoiMonthlyYear1 = tradGrossYear1 - basePropertyMonthlyOpsYear1;
  const tradMonthlyInterestYear1 = loanAmountCop * monthlyMortgageRate;
  const tradTaxableMonthlyYear1 = Math.max(
    0,
    tradNoiMonthlyYear1 - tradMonthlyInterestYear1,
  );
  const tradMonthlyTaxYear1 =
    tradTaxableMonthlyYear1 * (incomeTaxRatePercent / 100);
  const tradNetCashFlowYear1 =
    tradNoiMonthlyYear1 - monthlyMortgageCop - tradMonthlyTaxYear1;

  // Año 1 metrics — Renta corta
  const stGrossBeforeFeesYear1 =
    shortTermNightlyRateCop * 30 * (shortTermOccupancyPercent / 100);
  const stPlatformFeeYear1 =
    stGrossBeforeFeesYear1 * (shortTermPlatformAndMgmtPercent / 100);
  const stTotalOpsYear1 =
    basePropertyMonthlyOpsYear1 +
    stPlatformFeeYear1 +
    shortTermExtraMonthlyOpsCop;
  const stNoiMonthlyYear1 = stGrossBeforeFeesYear1 - stTotalOpsYear1;
  const stTaxableMonthlyYear1 = Math.max(
    0,
    stNoiMonthlyYear1 - tradMonthlyInterestYear1,
  );
  const stMonthlyTaxYear1 = stTaxableMonthlyYear1 * (incomeTaxRatePercent / 100);
  const stNetCashFlowYear1 =
    stNoiMonthlyYear1 - monthlyMortgageCop - stMonthlyTaxYear1;

  // Breakeven occupancy in Año 1 to match traditional net monthly cash flow (before income tax)
  const netRevenuePerOccupancyPct =
    shortTermNightlyRateCop *
    30 *
    0.01 *
    (1 - shortTermPlatformAndMgmtPercent / 100);
  let breakevenShortTermOccupancyPercent: number | null = null;
  if (netRevenuePerOccupancyPct > 0) {
    const neededGrossAfterFees =
      tradNoiMonthlyYear1 +
      basePropertyMonthlyOpsYear1 +
      shortTermExtraMonthlyOpsCop;
    const rawOccupancy = neededGrossAfterFees / netRevenuePerOccupancyPct;
    if (rawOccupancy >= 0 && rawOccupancy <= 100) {
      breakevenShortTermOccupancyPercent = Number(rawOccupancy.toFixed(1));
    }
  }

  // Simulación mes a mes hasta horizonYears
  const appreciationMonthly = eaToMonthlyRate(annualAppreciationPercent / 100);
  const savingsMonthlyRate = eaToMonthlyRate(savingsAccountNetEaDecimal);
  const cdtMonthlyRate = eaToMonthlyRate(cdtNetEaDecimal);

  let remainingLoan = loanAmountCop;
  let propertyValue = propertyPriceCop;

  // Fondos de flujo acumulado partiendo del mismo capital base (traditionalInitialCashCop):
  // el amoblamiento extra de renta corta descuenta desde el mes 0, los flujos positivos se
  // reinvierten en Cuenta EA neta y los déficits mensuales se acumulan al costo de oportunidad EA.
  let tradCashPool = 0;
  let stCashPool = -shortTermExtraFurnishingCop;
  let savingsEaPool = traditionalInitialCashCop;
  let cdtPool = traditionalInitialCashCop;

  const yearlySeries: RentalYearPoint[] = [];

  for (let month = 1; month <= horizonYears * 12; month += 1) {
    const yearIndex = Math.floor((month - 1) / 12);
    const inflationScale = Math.pow(1 + Math.max(0, annualAppreciationPercent) / 100, yearIndex);

    propertyValue = propertyValue * (1 + appreciationMonthly);

    let interestThisMonth = 0;
    let mortgagePaidThisMonth = 0;
    if (remainingLoan > 0 && month <= termMonths) {
      interestThisMonth = remainingLoan * monthlyMortgageRate;
      mortgagePaidThisMonth = Math.min(
        remainingLoan + interestThisMonth,
        monthlyMortgageCop,
      );
      remainingLoan = Math.max(0, remainingLoan + interestThisMonth - mortgagePaidThisMonth);
    }

    const monthlyOpsThisMonth = basePropertyMonthlyOpsYear1 * inflationScale;

    // Tradicional
    const tradGrossThisMonth =
      traditionalMonthlyRentCop *
      inflationScale *
      (1 - traditionalVacancyPercent / 100);
    const tradNoiThisMonth = tradGrossThisMonth - monthlyOpsThisMonth;
    const tradTaxable = Math.max(0, tradNoiThisMonth - interestThisMonth);
    const tradTax = tradTaxable * (incomeTaxRatePercent / 100);
    const tradNetFlow = tradNoiThisMonth - mortgagePaidThisMonth - tradTax;
    tradCashPool = tradCashPool * (1 + savingsMonthlyRate) + tradNetFlow;

    // Renta corta
    const stGrossThisMonth =
      shortTermNightlyRateCop *
      inflationScale *
      30 *
      (shortTermOccupancyPercent / 100);
    const stFeeThisMonth =
      stGrossThisMonth * (shortTermPlatformAndMgmtPercent / 100);
    const stExtraOpsThisMonth = shortTermExtraMonthlyOpsCop * inflationScale;
    const stNoiThisMonth =
      stGrossThisMonth - stFeeThisMonth - monthlyOpsThisMonth - stExtraOpsThisMonth;
    const stTaxable = Math.max(0, stNoiThisMonth - interestThisMonth);
    const stTax = stTaxable * (incomeTaxRatePercent / 100);
    const stNetFlow = stNoiThisMonth - mortgagePaidThisMonth - stTax;
    stCashPool = stCashPool * (1 + savingsMonthlyRate) + stNetFlow;

    savingsEaPool = savingsEaPool * (1 + savingsMonthlyRate);
    cdtPool = cdtPool * (1 + cdtMonthlyRate);

    if (month % 12 === 0) {
      const yr = month / 12;
      const equity = propertyValue - remainingLoan;
      yearlySeries.push({
        year: yr,
        propertyValueCop: Math.round(propertyValue),
        traditionalNetWorthCop: Math.round(equity + tradCashPool),
        shortTermNetWorthCop: Math.round(equity + stCashPool),
        savingsEaNetWorthCop: Math.round(savingsEaPool),
        cdtNetWorthCop: Math.round(cdtPool),
      });
    }
  }

  const finalPoint = yearlySeries[yearlySeries.length - 1];
  const finalPropertyValueCop = finalPoint.propertyValueCop;
  const remainingMortgageCop = Math.round(remainingLoan);

  const traditionalSummary: RentalStrategySummary = {
    initialCashCop: traditionalInitialCashCop,
    grossMonthlyIncomeYear1Cop: Math.round(tradGrossYear1),
    operatingMonthlyExpensesYear1Cop: Math.round(basePropertyMonthlyOpsYear1),
    monthlyMortgageCop,
    estimatedMonthlyTaxYear1Cop: Math.round(tradMonthlyTaxYear1),
    netMonthlyCashFlowYear1Cop: Math.round(tradNetCashFlowYear1),
    grossCapRatePercent: Number(
      (((tradGrossYear1 * 12) / propertyPriceCop) * 100).toFixed(2),
    ),
    netCapRatePercent: Number(
      (((tradNoiMonthlyYear1 * 12) / propertyPriceCop) * 100).toFixed(2),
    ),
    cashOnCashYear1Percent: Number(
      (((tradNetCashFlowYear1 * 12) / traditionalInitialCashCop) * 100).toFixed(2),
    ),
    finalPropertyValueCop,
    remainingMortgageCop,
    accumulatedCashFlowCop: Math.round(tradCashPool),
    finalNetWorthCop: finalPoint.traditionalNetWorthCop,
    annualizedReturnPercent: computeCagrPercent(
      traditionalInitialCashCop,
      finalPoint.traditionalNetWorthCop,
      horizonYears,
    ),
  };

  const shortTermSummary: RentalStrategySummary = {
    initialCashCop: shortTermInitialCashCop,
    grossMonthlyIncomeYear1Cop: Math.round(stGrossBeforeFeesYear1),
    operatingMonthlyExpensesYear1Cop: Math.round(stTotalOpsYear1),
    monthlyMortgageCop,
    estimatedMonthlyTaxYear1Cop: Math.round(stMonthlyTaxYear1),
    netMonthlyCashFlowYear1Cop: Math.round(stNetCashFlowYear1),
    grossCapRatePercent: Number(
      (((stGrossBeforeFeesYear1 * 12) / propertyPriceCop) * 100).toFixed(2),
    ),
    netCapRatePercent: Number(
      (((stNoiMonthlyYear1 * 12) / propertyPriceCop) * 100).toFixed(2),
    ),
    cashOnCashYear1Percent: Number(
      (((stNetCashFlowYear1 * 12) / shortTermInitialCashCop) * 100).toFixed(2),
    ),
    finalPropertyValueCop,
    remainingMortgageCop,
    accumulatedCashFlowCop: Math.round(stCashPool),
    finalNetWorthCop: finalPoint.shortTermNetWorthCop,
    annualizedReturnPercent: computeCagrPercent(
      shortTermInitialCashCop,
      finalPoint.shortTermNetWorthCop,
      horizonYears,
    ),
  };

  const savingsFinal = finalPoint.savingsEaNetWorthCop;
  const cdtFinal = finalPoint.cdtNetWorthCop;

  const candidates: Array<{ key: RentalWinnerChannel; score: number }> = [
    { key: "traditional", score: traditionalSummary.finalNetWorthCop },
    { key: "short_term", score: shortTermSummary.finalNetWorthCop },
    { key: "savings_ea", score: savingsFinal },
    { key: "cdt", score: cdtFinal },
  ];
  candidates.sort((a, b) => b.score - a.score);

  return {
    loanAmountCop,
    monthlyMortgageCop,
    traditionalInitialCashCop,
    shortTermInitialCashCop,
    savingsAccountNetEaPercent: Number((savingsAccountNetEaDecimal * 100).toFixed(2)),
    cdtNetEaPercent: Number((cdtNetEaDecimal * 100).toFixed(2)),
    traditional: traditionalSummary,
    shortTerm: shortTermSummary,
    savingsAccount: {
      initialCashCop: traditionalInitialCashCop,
      finalNetWorthCop: savingsFinal,
      annualizedReturnPercent: computeCagrPercent(
        traditionalInitialCashCop,
        savingsFinal,
        horizonYears,
      ),
    },
    cdt: {
      initialCashCop: traditionalInitialCashCop,
      finalNetWorthCop: cdtFinal,
      annualizedReturnPercent: computeCagrPercent(
        traditionalInitialCashCop,
        cdtFinal,
        horizonYears,
      ),
    },
    winner: candidates[0].key,
    breakevenShortTermOccupancyPercent,
    shortTermVsTraditionalMonthlyDiffCop:
      shortTermSummary.netMonthlyCashFlowYear1Cop -
      traditionalSummary.netMonthlyCashFlowYear1Cop,
    yearlySeries,
  };
}
