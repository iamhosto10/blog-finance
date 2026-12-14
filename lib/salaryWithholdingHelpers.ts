import { DEFAULT_UVT_2026 } from "./gmf4x1000Helpers";
import {
  AUXILIO_TRANSPORTE_2026_COP,
  AUXILIO_TRANSPORTE_TOPE_COP,
  SMMLV_2026_COP,
} from "./primaAndCesantiasHelpers";

export type SalaryContractType = "ordinario" | "integral";

export const INTEGRAL_MIN_SMMLV = 13;
export const INTEGRAL_MIN_SALARY_2026_COP = SMMLV_2026_COP * INTEGRAL_MIN_SMMLV;
export const ORDINARY_FOR_INTEGRAL_MIN_COP = SMMLV_2026_COP * 10;
export const MAX_IBC_SMMLV = 25;
export const INTEGRAL_IBC_FACTOR = 0.7;

export const EXEMPT_25_ANNUAL_UVT_CAP = 790;
export const GLOBAL_EXEMPT_ANNUAL_UVT_CAP = 1340;
export const DEPENDENT_MAX_MONTHLY_UVT = 32;
export const PREPAID_HEALTH_MAX_MONTHLY_UVT = 16;
export const MORTGAGE_INTEREST_MAX_MONTHLY_UVT = 100;

export interface SalaryWithholdingInput {
  monthlyGrossSalaryCop: number;
  contractType: SalaryContractType;
  uvtValueCop?: number;
  hasDependent?: boolean;
  prepaidHealthMonthlyCop?: number;
  mortgageInterestMonthlyCop?: number;
  voluntaryAfcMonthlyCop?: number;
}

export interface SalaryWithholdingResult {
  contractType: SalaryContractType;
  monthlyGrossSalaryCop: number;
  uvtValueCop: number;
  ibcCop: number;
  healthCop: number;
  pensionCop: number;
  fspRatePercent: number;
  fspCop: number;
  totalSocialSecurityCop: number;
  transportAllowanceCop: number;
  netBeforeTaxCop: number;
  dependentDeductionCop: number;
  prepaidHealthDeductionCop: number;
  mortgageDeductionCop: number;
  voluntaryAfcExemptCop: number;
  exempt25RawCop: number;
  exempt25CappedCop: number;
  totalReliefRequestedCop: number;
  totalReliefAppliedCop: number;
  globalCapCop: number;
  taxableBaseCop: number;
  taxableBaseUvt: number;
  withholdingUvt: number;
  withholdingCop: number;
  effectiveWithholdingPercent: number;
  netMonthlyTakeHomeCop: number;
  annualOrdinaryBenefitsCop: number;
  annualTotalNetPackageCop: number;
}

export interface OrdinaryVsIntegralComparison {
  ordinary: SalaryWithholdingResult;
  integral: SalaryWithholdingResult;
  enteredOrdinarySalaryCop: number;
  integralComparedSalaryCop: number;
  isBelowLegalIntegralFloor: boolean;
  monthlyCashDifferenceCop: number;
  annualNetPackageDifferenceCop: number;
  socialSecurityMonthlySavingCop: number;
  recommendedMode: SalaryContractType;
}

export interface SalaryWithholdingPreset {
  id: string;
  label: string;
  monthlyGrossSalaryCop: number;
  contractType: SalaryContractType;
  hasDependent: boolean;
  prepaidHealthMonthlyCop: number;
  mortgageInterestMonthlyCop: number;
  voluntaryAfcMonthlyCop: number;
}

export const SALARY_WITHHOLDING_PRESETS: SalaryWithholdingPreset[] = [
  {
    id: "ordinario-3-5m",
    label: "Ordinario $3.500.000",
    monthlyGrossSalaryCop: 3_500_000,
    contractType: "ordinario",
    hasDependent: false,
    prepaidHealthMonthlyCop: 0,
    mortgageInterestMonthlyCop: 0,
    voluntaryAfcMonthlyCop: 0,
  },
  {
    id: "ordinario-6m-deducciones",
    label: "Ordinario $6.000.000 + prepagada",
    monthlyGrossSalaryCop: 6_000_000,
    contractType: "ordinario",
    hasDependent: true,
    prepaidHealthMonthlyCop: 350_000,
    mortgageInterestMonthlyCop: 0,
    voluntaryAfcMonthlyCop: 0,
  },
  {
    id: "ordinario-12m",
    label: "Ordinario $12.000.000",
    monthlyGrossSalaryCop: 12_000_000,
    contractType: "ordinario",
    hasDependent: false,
    prepaidHealthMonthlyCop: 0,
    mortgageInterestMonthlyCop: 0,
    voluntaryAfcMonthlyCop: 0,
  },
  {
    id: "integral-13smmlv",
    label: "Integral 13 SMMLV ($22.761.765)",
    monthlyGrossSalaryCop: INTEGRAL_MIN_SALARY_2026_COP,
    contractType: "integral",
    hasDependent: false,
    prepaidHealthMonthlyCop: 0,
    mortgageInterestMonthlyCop: 0,
    voluntaryAfcMonthlyCop: 0,
  },
];

/**
 * Devuelve el porcentaje del Fondo de Solidaridad Pensional (FSP) según el IBC en SMMLV.
 */
export function calculateFspRatePercent(ibcCop: number, smmlvCop = SMMLV_2026_COP): number {
  if (ibcCop <= 0 || smmlvCop <= 0) return 0;
  const smmlvCount = ibcCop / smmlvCop;
  if (smmlvCount < 4) return 0;
  if (smmlvCount < 16) return 1.0;
  if (smmlvCount < 17) return 1.2;
  if (smmlvCount < 18) return 1.4;
  if (smmlvCount < 19) return 1.6;
  if (smmlvCount < 20) return 1.8;
  return 2.0;
}

/**
 * Aplica la tabla progresiva de retención en la fuente para ingresos laborales (Art. 383 ET).
 */
export function computeArt383TaxUvt(taxableUvt: number): number {
  if (!Number.isFinite(taxableUvt) || taxableUvt <= 95) return 0;
  if (taxableUvt <= 150) {
    return (taxableUvt - 95) * 0.19;
  }
  if (taxableUvt <= 360) {
    return (taxableUvt - 150) * 0.28 + 10;
  }
  if (taxableUvt <= 640) {
    return (taxableUvt - 360) * 0.33 + 69;
  }
  if (taxableUvt <= 945) {
    return (taxableUvt - 640) * 0.35 + 162;
  }
  if (taxableUvt <= 2300) {
    return (taxableUvt - 945) * 0.37 + 268;
  }
  return (taxableUvt - 2300) * 0.39 + 770;
}

export interface Art383ReliefInput {
  grossMonthlyCop: number;
  netBeforeTaxCop: number;
  uvtValueCop: number;
  hasDependent?: boolean;
  prepaidHealthMonthlyCop?: number;
  mortgageInterestMonthlyCop?: number;
  voluntaryAfcMonthlyCop?: number;
}

export interface Art383ReliefResult {
  dependentDeductionCop: number;
  prepaidHealthDeductionCop: number;
  mortgageDeductionCop: number;
  voluntaryAfcExemptCop: number;
  exempt25RawCop: number;
  exempt25CappedCop: number;
  totalReliefRequestedCop: number;
  totalReliefAppliedCop: number;
  globalCapCop: number;
  taxableBaseCop: number;
  taxableBaseUvt: number;
  withholdingUvt: number;
  withholdingCop: number;
}

/**
 * Depura la base gravable mensual y calcula la retención en la fuente bajo Art. 383 ET
 * con los topes vigentes de la Ley 2277 (790 UVT para renta exenta 25% y 40% / 1.340 UVT global).
 */
export function computeArt383MonthlyWithholding(
  input: Art383ReliefInput,
): Art383ReliefResult {
  const gross = Math.max(0, Math.round(input.grossMonthlyCop));
  const netBeforeTaxCop = Math.max(0, Math.round(input.netBeforeTaxCop));
  const uvt = Math.max(1, Math.round(input.uvtValueCop));

  const dependentDeductionCop = input.hasDependent
    ? Math.min(Math.round(gross * 0.1), DEPENDENT_MAX_MONTHLY_UVT * uvt)
    : 0;

  const rawPrepaid =
    Number.isFinite(input.prepaidHealthMonthlyCop) && (input.prepaidHealthMonthlyCop ?? 0) > 0
      ? Math.round(input.prepaidHealthMonthlyCop ?? 0)
      : 0;
  const prepaidHealthDeductionCop = Math.min(rawPrepaid, PREPAID_HEALTH_MAX_MONTHLY_UVT * uvt);

  const rawMortgage =
    Number.isFinite(input.mortgageInterestMonthlyCop) &&
    (input.mortgageInterestMonthlyCop ?? 0) > 0
      ? Math.round(input.mortgageInterestMonthlyCop ?? 0)
      : 0;
  const mortgageDeductionCop = Math.min(rawMortgage, MORTGAGE_INTEREST_MAX_MONTHLY_UVT * uvt);

  const rawAfc =
    Number.isFinite(input.voluntaryAfcMonthlyCop) && (input.voluntaryAfcMonthlyCop ?? 0) > 0
      ? Math.round(input.voluntaryAfcMonthlyCop ?? 0)
      : 0;
  const voluntaryAfcExemptCop = Math.min(rawAfc, Math.round(gross * 0.3));

  const itemizedReliefCop =
    dependentDeductionCop +
    prepaidHealthDeductionCop +
    mortgageDeductionCop +
    voluntaryAfcExemptCop;

  const baseForExempt25 = Math.max(0, netBeforeTaxCop - itemizedReliefCop);
  const exempt25RawCop = Math.round(baseForExempt25 * 0.25);
  const exempt25MonthlyCapCop = Math.round((EXEMPT_25_ANNUAL_UVT_CAP / 12) * uvt);
  const exempt25CappedCop = Math.min(exempt25RawCop, exempt25MonthlyCapCop);

  const totalReliefRequestedCop = itemizedReliefCop + exempt25CappedCop;
  const fortyPercentCapCop = Math.round(netBeforeTaxCop * 0.4);
  const uvtGlobalMonthlyCapCop = Math.round((GLOBAL_EXEMPT_ANNUAL_UVT_CAP / 12) * uvt);
  const globalCapCop = Math.min(fortyPercentCapCop, uvtGlobalMonthlyCapCop);
  const totalReliefAppliedCop = Math.min(totalReliefRequestedCop, globalCapCop);

  const taxableBaseCop = Math.max(0, netBeforeTaxCop - totalReliefAppliedCop);
  const taxableBaseUvt = taxableBaseCop / uvt;
  const withholdingUvt = computeArt383TaxUvt(taxableBaseUvt);
  const withholdingCop = Math.round(withholdingUvt * uvt);

  return {
    dependentDeductionCop,
    prepaidHealthDeductionCop,
    mortgageDeductionCop,
    voluntaryAfcExemptCop,
    exempt25RawCop,
    exempt25CappedCop,
    totalReliefRequestedCop,
    totalReliefAppliedCop,
    globalCapCop,
    taxableBaseCop,
    taxableBaseUvt: Number(taxableBaseUvt.toFixed(2)),
    withholdingUvt: Number(withholdingUvt.toFixed(2)),
    withholdingCop,
  };
}

/**
 * Liquida aportes a seguridad social (Salud, Pensión, FSP), retención en la fuente (Art. 383 ET
 * con topes de Ley 2277 de 2022) y salario neto mensual y anual estimado en Colombia.
 */
export function calculateSalaryWithholding(
  input: SalaryWithholdingInput,
): SalaryWithholdingResult | null {
  const gross =
    Number.isFinite(input.monthlyGrossSalaryCop) && input.monthlyGrossSalaryCop > 0
      ? Math.round(input.monthlyGrossSalaryCop)
      : 0;
  if (gross <= 0) return null;

  const uvt =
    input.uvtValueCop !== undefined &&
    Number.isFinite(input.uvtValueCop) &&
    input.uvtValueCop > 0
      ? Math.round(input.uvtValueCop)
      : DEFAULT_UVT_2026;

  const contractType = input.contractType;
  const maxIbcCop = SMMLV_2026_COP * MAX_IBC_SMMLV;
  const rawIbc =
    contractType === "integral"
      ? Math.round(gross * INTEGRAL_IBC_FACTOR)
      : gross;
  const ibcCop = Math.min(maxIbcCop, Math.max(SMMLV_2026_COP, rawIbc));

  const healthCop = Math.round(ibcCop * 0.04);
  const pensionCop = Math.round(ibcCop * 0.04);
  const fspRatePercent = calculateFspRatePercent(ibcCop, SMMLV_2026_COP);
  const fspCop = Math.round(ibcCop * (fspRatePercent / 100));
  const totalSocialSecurityCop = healthCop + pensionCop + fspCop;

  const transportAllowanceCop =
    contractType === "ordinario" && gross <= AUXILIO_TRANSPORTE_TOPE_COP
      ? AUXILIO_TRANSPORTE_2026_COP
      : 0;

  // INCRNGO: aportes obligatorios de salud, pensión y FSP restan de la base laboral.
  const netBeforeTaxCop = Math.max(0, gross - totalSocialSecurityCop);

  const relief = computeArt383MonthlyWithholding({
    grossMonthlyCop: gross,
    netBeforeTaxCop,
    uvtValueCop: uvt,
    hasDependent: input.hasDependent,
    prepaidHealthMonthlyCop: input.prepaidHealthMonthlyCop,
    mortgageInterestMonthlyCop: input.mortgageInterestMonthlyCop,
    voluntaryAfcMonthlyCop: input.voluntaryAfcMonthlyCop,
  });

  const effectiveWithholdingPercent =
    gross > 0 ? Number(((relief.withholdingCop / gross) * 100).toFixed(2)) : 0;

  const netMonthlyTakeHomeCop = Math.max(
    0,
    gross + transportAllowanceCop - totalSocialSecurityCop - relief.withholdingCop,
  );

  // Prestaciones anuales directas/cesantías en salario ordinario (1 prima + 1 cesantías + 12% intereses).
  const liquidationBase = gross + transportAllowanceCop;
  const annualOrdinaryBenefitsCop =
    contractType === "ordinario"
      ? Math.round(liquidationBase + liquidationBase + liquidationBase * 0.12)
      : 0;

  const annualTotalNetPackageCop = netMonthlyTakeHomeCop * 12 + annualOrdinaryBenefitsCop;

  return {
    contractType,
    monthlyGrossSalaryCop: gross,
    uvtValueCop: uvt,
    ibcCop,
    healthCop,
    pensionCop,
    fspRatePercent,
    fspCop,
    totalSocialSecurityCop,
    transportAllowanceCop,
    netBeforeTaxCop,
    dependentDeductionCop: relief.dependentDeductionCop,
    prepaidHealthDeductionCop: relief.prepaidHealthDeductionCop,
    mortgageDeductionCop: relief.mortgageDeductionCop,
    voluntaryAfcExemptCop: relief.voluntaryAfcExemptCop,
    exempt25RawCop: relief.exempt25RawCop,
    exempt25CappedCop: relief.exempt25CappedCop,
    totalReliefRequestedCop: relief.totalReliefRequestedCop,
    totalReliefAppliedCop: relief.totalReliefAppliedCop,
    globalCapCop: relief.globalCapCop,
    taxableBaseCop: relief.taxableBaseCop,
    taxableBaseUvt: relief.taxableBaseUvt,
    withholdingUvt: relief.withholdingUvt,
    withholdingCop: relief.withholdingCop,
    effectiveWithholdingPercent,
    netMonthlyTakeHomeCop,
    annualOrdinaryBenefitsCop,
    annualTotalNetPackageCop,
  };
}

/**
 * Compara un salario ordinario frente a un salario integral equivalente (factor 1.30x, con piso
 * legal de 13 SMMLV) para evaluar flujo mensual neto, ahorro en seguridad social y paquete anual.
 */
export function compareOrdinaryVsIntegral(
  input: Omit<SalaryWithholdingInput, "contractType"> & {
    contractType?: SalaryContractType;
  },
): OrdinaryVsIntegralComparison | null {
  const gross =
    Number.isFinite(input.monthlyGrossSalaryCop) && input.monthlyGrossSalaryCop > 0
      ? Math.round(input.monthlyGrossSalaryCop)
      : 0;
  if (gross <= 0) return null;

  const mode = input.contractType ?? "ordinario";
  const ordinarySalaryCop =
    mode === "integral" ? Math.round(gross / 1.3) : gross;
  const isBelowLegalIntegralFloor =
    mode === "ordinario" && ordinarySalaryCop < ORDINARY_FOR_INTEGRAL_MIN_COP;

  const integralComparedSalaryCop =
    mode === "integral"
      ? Math.max(gross, INTEGRAL_MIN_SALARY_2026_COP)
      : Math.max(Math.round(ordinarySalaryCop * 1.3), INTEGRAL_MIN_SALARY_2026_COP);

  const ordinary = calculateSalaryWithholding({
    ...input,
    monthlyGrossSalaryCop: ordinarySalaryCop,
    contractType: "ordinario",
  });
  const integral = calculateSalaryWithholding({
    ...input,
    monthlyGrossSalaryCop: integralComparedSalaryCop,
    contractType: "integral",
  });

  if (!ordinary || !integral) return null;

  const monthlyCashDifferenceCop =
    integral.netMonthlyTakeHomeCop - ordinary.netMonthlyTakeHomeCop;
  const annualNetPackageDifferenceCop =
    integral.annualTotalNetPackageCop - ordinary.annualTotalNetPackageCop;
  const socialSecurityMonthlySavingCop =
    ordinary.totalSocialSecurityCop - integral.totalSocialSecurityCop;

  const recommendedMode: SalaryContractType =
    annualNetPackageDifferenceCop >= 0 ? "integral" : "ordinario";

  return {
    ordinary,
    integral,
    enteredOrdinarySalaryCop: ordinarySalaryCop,
    integralComparedSalaryCop,
    isBelowLegalIntegralFloor,
    monthlyCashDifferenceCop,
    annualNetPackageDifferenceCop,
    socialSecurityMonthlySavingCop,
    recommendedMode,
  };
}
