import { CDT_RETENTION_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";

export type LifeInsuranceWinnerId =
  | "savings_insurance"
  | "term_plus_etf"
  | "term_plus_cdt"
  | "term_plus_savings";

export interface LifeInsuranceVsInvestInput {
  monthlyBudgetCop: number;
  coverageDeathCop: number;
  termInsuranceMonthlyCop: number;
  years: number;
  savingsInsuranceGrossEaPercent: number;
  savingsInsuranceAdminFeePercent: number;
  applyEarlySurrenderPenalty: boolean;
  earlySurrenderPenaltyPercent: number;
  etfGrossEaPercent: number;
  etfAdminFeePercent: number;
  applyEtfArt36Exemption: boolean;
  etfExitTaxPercent?: number;
  cdtEaPercent: number;
  savingsAccountEaPercent?: number;
  annualInflationPercent?: number;
}

export interface LifeInsurancePreset {
  id: string;
  label: string;
  description: string;
  monthlyBudgetCop: number;
  coverageDeathCop: number;
  termInsuranceMonthlyCop: number;
  years: number;
  savingsInsuranceGrossEaPercent: number;
  savingsInsuranceAdminFeePercent: number;
  applyEarlySurrenderPenalty: boolean;
  earlySurrenderPenaltyPercent: number;
  etfGrossEaPercent: number;
  etfAdminFeePercent: number;
  applyEtfArt36Exemption: boolean;
  cdtEaPercent: number;
  annualInflationPercent: number;
}

export interface LifeStrategySummary {
  id: LifeInsuranceWinnerId;
  name: string;
  liquidityLabel: string;
  monthlyInvestedCop: number;
  monthlyProtectionCostCop: number;
  totalOutOfPocketCop: number;
  totalInvestedCop: number;
  netAnnualEaPercent: number;
  grossFutureValueCop: number;
  feesAndTaxesDragCop: number;
  netFinalCop: number;
  realPurchasingPowerCop: number;
  netGainOverOutOfPocketCop: number;
}

export interface LifeInsuranceYearPoint {
  year: number;
  totalOutOfPocketCop: number;
  savingsInsuranceNetCop: number;
  termPlusEtfNetCop: number;
  termPlusCdtNetCop: number;
  termPlusSavingsNetCop: number;
}

export interface LifeInsuranceVsInvestResult {
  years: number;
  monthlyBudgetCop: number;
  coverageDeathCop: number;
  termInsuranceMonthlyCop: number;
  investableDifferenceCop: number;
  annualInflationPercent: number;
  savingsAccountEaPercent: number;
  savingsInsurance: LifeStrategySummary;
  termPlusEtf: LifeStrategySummary;
  termPlusCdt: LifeStrategySummary;
  termPlusSavings: LifeStrategySummary;
  winner: LifeStrategySummary;
  etfVsInsuranceDiffCop: number;
  cdtVsInsuranceDiffCop: number;
  breakevenYearEtfVsInsurance: number | null;
  yearlySeries: LifeInsuranceYearPoint[];
}

export const LIFE_INSURANCE_PRESETS: readonly LifeInsurancePreset[] = [
  {
    id: "joven-30-15y",
    label: "Profesional 30 años · $600k/mes (15 años)",
    description:
      "Cobertura de $300M COP comparando seguro con ahorro vs. póliza a término + ETF MGC.",
    monthlyBudgetCop: 600_000,
    coverageDeathCop: 300_000_000,
    termInsuranceMonthlyCop: 75_000,
    years: 15,
    savingsInsuranceGrossEaPercent: 7.0,
    savingsInsuranceAdminFeePercent: 2.3,
    applyEarlySurrenderPenalty: false,
    earlySurrenderPenaltyPercent: 15,
    etfGrossEaPercent: 10.5,
    etfAdminFeePercent: 0.25,
    applyEtfArt36Exemption: true,
    cdtEaPercent: 9.5,
    annualInflationPercent: 5.0,
  },
  {
    id: "familia-20y",
    label: "Familia con hijos · $1,2M/mes (20 años)",
    description:
      "Cobertura de $600M COP buscando máximo patrimonio real a 20 años.",
    monthlyBudgetCop: 1_200_000,
    coverageDeathCop: 600_000_000,
    termInsuranceMonthlyCop: 140_000,
    years: 20,
    savingsInsuranceGrossEaPercent: 7.2,
    savingsInsuranceAdminFeePercent: 2.2,
    applyEarlySurrenderPenalty: false,
    earlySurrenderPenaltyPercent: 15,
    etfGrossEaPercent: 10.5,
    etfAdminFeePercent: 0.2,
    applyEtfArt36Exemption: true,
    cdtEaPercent: 9.5,
    annualInflationPercent: 5.0,
  },
  {
    id: "rescate-anticipado-7y",
    label: "Retiro anticipado año 7 (penalidad rescate)",
    description:
      "Mide el golpe en liquidez cuando cancelas un seguro con ahorro antes del plazo pactado.",
    monthlyBudgetCop: 800_000,
    coverageDeathCop: 400_000_000,
    termInsuranceMonthlyCop: 95_000,
    years: 7,
    savingsInsuranceGrossEaPercent: 6.8,
    savingsInsuranceAdminFeePercent: 2.4,
    applyEarlySurrenderPenalty: true,
    earlySurrenderPenaltyPercent: 18,
    etfGrossEaPercent: 10.0,
    etfAdminFeePercent: 0.25,
    applyEtfArt36Exemption: true,
    cdtEaPercent: 9.5,
    annualInflationPercent: 5.0,
  },
  {
    id: "conservador-cdt-10y",
    label: "Conservador · Término + CDT (10 años)",
    description:
      "Sin renta variable: compara seguro con ahorro frente a seguro a término + CDT (4% retención).",
    monthlyBudgetCop: 700_000,
    coverageDeathCop: 300_000_000,
    termInsuranceMonthlyCop: 85_000,
    years: 10,
    savingsInsuranceGrossEaPercent: 6.5,
    savingsInsuranceAdminFeePercent: 2.0,
    applyEarlySurrenderPenalty: false,
    earlySurrenderPenaltyPercent: 12,
    etfGrossEaPercent: 9.8,
    etfAdminFeePercent: 0.25,
    applyEtfArt36Exemption: false,
    cdtEaPercent: 9.8,
    annualInflationPercent: 5.0,
  },
] as const;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

function monthlyRateFromEa(eaPercent: number): number {
  const decimal = clamp(eaPercent, 0, 50) / 100;
  return Math.pow(1 + decimal, 1 / 12) - 1;
}

function accumulateMonthlyContributions(
  monthlyContributionCop: number,
  months: number,
  annualEaPercent: number,
): number {
  if (monthlyContributionCop <= 0 || months <= 0) return 0;
  const r = monthlyRateFromEa(annualEaPercent);
  let balance = 0;
  for (let m = 0; m < months; m++) {
    balance = (balance + monthlyContributionCop) * (1 + r);
  }
  return balance;
}

function buildStrategyAtHorizon(params: {
  id: LifeInsuranceWinnerId;
  name: string;
  liquidityLabel: string;
  monthlyBudgetCop: number;
  monthlyInvestedCop: number;
  monthlyProtectionCostCop: number;
  years: number;
  grossAnnualEaPercent: number;
  annualFeePercent: number;
  retentionTaxRateOnGain: number;
  earlyPenaltyRate: number;
  annualInflationPercent: number;
}): LifeStrategySummary {
  const months = params.years * 12;
  const totalOutOfPocketCop = Math.round(params.monthlyBudgetCop * months);
  const totalInvestedCop = Math.round(params.monthlyInvestedCop * months);

  const grossWithoutFees = accumulateMonthlyContributions(
    params.monthlyInvestedCop,
    months,
    params.grossAnnualEaPercent,
  );
  const netEaBeforeExitTax = Math.max(
    0,
    params.grossAnnualEaPercent - params.annualFeePercent,
  );
  const valueAfterFees = accumulateMonthlyContributions(
    params.monthlyInvestedCop,
    months,
    netEaBeforeExitTax,
  );

  const rawGain = Math.max(0, valueAfterFees - totalInvestedCop);
  const exitTaxCop = Math.round(rawGain * params.retentionTaxRateOnGain);
  const valueAfterTax = Math.max(0, valueAfterFees - exitTaxCop);
  const surrenderPenaltyCop = Math.round(valueAfterTax * params.earlyPenaltyRate);
  const netFinalCop = Math.max(0, Math.round(valueAfterTax - surrenderPenaltyCop));

  const feesAndTaxesDragCop = Math.max(
    0,
    Math.round(grossWithoutFees - netFinalCop),
  );
  const inflationFactor = Math.pow(
    1 + clamp(params.annualInflationPercent, 0, 25) / 100,
    params.years,
  );
  const realPurchasingPowerCop = Math.round(netFinalCop / inflationFactor);

  return {
    id: params.id,
    name: params.name,
    liquidityLabel: params.liquidityLabel,
    monthlyInvestedCop: Math.round(params.monthlyInvestedCop),
    monthlyProtectionCostCop: Math.round(params.monthlyProtectionCostCop),
    totalOutOfPocketCop,
    totalInvestedCop,
    netAnnualEaPercent: netEaBeforeExitTax,
    grossFutureValueCop: Math.round(grossWithoutFees),
    feesAndTaxesDragCop,
    netFinalCop,
    realPurchasingPowerCop,
    netGainOverOutOfPocketCop: netFinalCop - totalOutOfPocketCop,
  };
}

/**
 * Compara un Seguro de Vida con Ahorro frente a separar la protección (Seguro a Término)
 * e invertir la diferencia en ETFs (MGC/USD), CDT o Cuenta Remunerada EA en Colombia.
 */
export function compareLifeInsuranceVsInvestment(
  input: LifeInsuranceVsInvestInput,
): LifeInsuranceVsInvestResult {
  const years = Math.round(clamp(input.years || 15, 1, 35));
  const monthlyBudgetCop = Math.round(
    clamp(input.monthlyBudgetCop || 600_000, 50_000, 50_000_000),
  );
  const coverageDeathCop = Math.round(
    clamp(input.coverageDeathCop || 300_000_000, 10_000_000, 5_000_000_000),
  );
  const termInsuranceMonthlyCop = Math.round(
    clamp(input.termInsuranceMonthlyCop || 0, 0, monthlyBudgetCop),
  );
  const investableDifferenceCop = Math.max(
    0,
    monthlyBudgetCop - termInsuranceMonthlyCop,
  );
  const annualInflationPercent = clamp(input.annualInflationPercent ?? 5.0, 0, 25);
  const savingsAccountEaPercent = clamp(
    input.savingsAccountEaPercent ?? 9.5,
    0,
    30,
  );

  const savingsInsuranceGrossEa = clamp(
    input.savingsInsuranceGrossEaPercent,
    0,
    25,
  );
  const savingsInsuranceAdminFee = clamp(
    input.savingsInsuranceAdminFeePercent,
    0,
    10,
  );
  const earlyPenaltyRate = input.applyEarlySurrenderPenalty
    ? clamp(input.earlySurrenderPenaltyPercent, 0, 60) / 100
    : 0;

  const etfGrossEa = clamp(input.etfGrossEaPercent, 0, 25);
  const etfAdminFee = clamp(input.etfAdminFeePercent, 0, 5);
  const etfExitTaxRate = input.applyEtfArt36Exemption
    ? 0
    : clamp(input.etfExitTaxPercent ?? 15, 0, 35) / 100;

  const cdtEa = clamp(input.cdtEaPercent, 0, 25);

  const evaluateYear = (horizonYears: number) => {
    const savingsInsurance = buildStrategyAtHorizon({
      id: "savings_insurance",
      name: "Seguro de Vida con Ahorro",
      liquidityLabel: input.applyEarlySurrenderPenalty
        ? `Baja (-${clamp(input.earlySurrenderPenaltyPercent, 0, 60)}% penalidad)`
        : "Baja (sujeta a tabla de rescate)",
      monthlyBudgetCop,
      monthlyInvestedCop: monthlyBudgetCop,
      monthlyProtectionCostCop: 0,
      years: horizonYears,
      grossAnnualEaPercent: savingsInsuranceGrossEa,
      annualFeePercent: savingsInsuranceAdminFee,
      retentionTaxRateOnGain: 0,
      earlyPenaltyRate,
      annualInflationPercent,
    });

    const termPlusEtf = buildStrategyAtHorizon({
      id: "term_plus_etf",
      name: "Seguro a Término + ETFs (MGC / USD)",
      liquidityLabel: "Alta (venta T+2 en mercado)",
      monthlyBudgetCop,
      monthlyInvestedCop: investableDifferenceCop,
      monthlyProtectionCostCop: termInsuranceMonthlyCop,
      years: horizonYears,
      grossAnnualEaPercent: etfGrossEa,
      annualFeePercent: etfAdminFee,
      retentionTaxRateOnGain: etfExitTaxRate,
      earlyPenaltyRate: 0,
      annualInflationPercent,
    });

    const termPlusCdt = buildStrategyAtHorizon({
      id: "term_plus_cdt",
      name: "Seguro a Término + CDT",
      liquidityLabel: "Media (vencimiento pactado)",
      monthlyBudgetCop,
      monthlyInvestedCop: investableDifferenceCop,
      monthlyProtectionCostCop: termInsuranceMonthlyCop,
      years: horizonYears,
      grossAnnualEaPercent: cdtEa,
      annualFeePercent: 0,
      retentionTaxRateOnGain: CDT_RETENTION_RATE,
      earlyPenaltyRate: 0,
      annualInflationPercent,
    });

    const termPlusSavings = buildStrategyAtHorizon({
      id: "term_plus_savings",
      name: "Seguro a Término + Cuenta Remunerada EA",
      liquidityLabel: "Inmediata (disponible 24/7)",
      monthlyBudgetCop,
      monthlyInvestedCop: investableDifferenceCop,
      monthlyProtectionCostCop: termInsuranceMonthlyCop,
      years: horizonYears,
      grossAnnualEaPercent: savingsAccountEaPercent,
      annualFeePercent: 0,
      retentionTaxRateOnGain: SAVINGS_RETENTION_RATE,
      earlyPenaltyRate: 0,
      annualInflationPercent,
    });

    return { savingsInsurance, termPlusEtf, termPlusCdt, termPlusSavings };
  };

  const yearlySeries: LifeInsuranceYearPoint[] = [];
  let breakevenYearEtfVsInsurance: number | null = null;

  for (let y = 1; y <= years; y++) {
    const step = evaluateYear(y);
    yearlySeries.push({
      year: y,
      totalOutOfPocketCop: step.savingsInsurance.totalOutOfPocketCop,
      savingsInsuranceNetCop: step.savingsInsurance.netFinalCop,
      termPlusEtfNetCop: step.termPlusEtf.netFinalCop,
      termPlusCdtNetCop: step.termPlusCdt.netFinalCop,
      termPlusSavingsNetCop: step.termPlusSavings.netFinalCop,
    });
    if (
      breakevenYearEtfVsInsurance === null &&
      step.termPlusEtf.netFinalCop > step.savingsInsurance.netFinalCop
    ) {
      breakevenYearEtfVsInsurance = y;
    }
  }

  const finalResults = evaluateYear(years);
  const strategies = [
    finalResults.savingsInsurance,
    finalResults.termPlusEtf,
    finalResults.termPlusCdt,
    finalResults.termPlusSavings,
  ];
  const winner = [...strategies].sort((a, b) => b.netFinalCop - a.netFinalCop)[0];

  return {
    years,
    monthlyBudgetCop,
    coverageDeathCop,
    termInsuranceMonthlyCop,
    investableDifferenceCop,
    annualInflationPercent,
    savingsAccountEaPercent,
    savingsInsurance: finalResults.savingsInsurance,
    termPlusEtf: finalResults.termPlusEtf,
    termPlusCdt: finalResults.termPlusCdt,
    termPlusSavings: finalResults.termPlusSavings,
    winner,
    etfVsInsuranceDiffCop:
      finalResults.termPlusEtf.netFinalCop -
      finalResults.savingsInsurance.netFinalCop,
    cdtVsInsuranceDiffCop:
      finalResults.termPlusCdt.netFinalCop -
      finalResults.savingsInsurance.netFinalCop,
    breakevenYearEtfVsInsurance,
    yearlySeries,
  };
}
