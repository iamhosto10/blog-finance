import { SMMLV_2026_COP } from "./primaAndCesantiasHelpers";

export const VIS_STANDARD_SMMLV = 135;
export const VIS_METRO_SMMLV = 150;
export const VIS_STANDARD_CAP_COP = VIS_STANDARD_SMMLV * SMMLV_2026_COP;
export const VIS_METRO_CAP_COP = VIS_METRO_SMMLV * SMMLV_2026_COP;
export const CAJA_SUBSIDY_30_COP = 30 * SMMLV_2026_COP;
export const CAJA_SUBSIDY_20_COP = 20 * SMMLV_2026_COP;

export type HousingFinancingMode = "hipoteca" | "leasing" | "contado";
export type HousingCondition = "nueva" | "usada";
export type HousingSegmentMode = "auto" | "vis_135" | "vis_150" | "no_vis";
export type HousingSubsidyType =
  | "ninguno"
  | "caja_30"
  | "caja_20"
  | "personalizado";

export interface NotarialHousingInput {
  propertyPriceCop: number;
  financingMode: HousingFinancingMode;
  condition: HousingCondition;
  segmentMode: HousingSegmentMode;
  downPaymentPercent: number;
  beneficenciaRatePercent: number;
  subsidyType: HousingSubsidyType;
  customSubsidyCop?: number;
  cesantiasAvailableCop?: number;
  savingsAvailableCop?: number;
  monthlySavingCapacityCop?: number;
  accountEaPercent?: number;
}

export interface NotarialHousingPreset {
  id: string;
  label: string;
  propertyPriceCop: number;
  financingMode: HousingFinancingMode;
  condition: HousingCondition;
  segmentMode: HousingSegmentMode;
  downPaymentPercent: number;
  beneficenciaRatePercent: number;
  subsidyType: HousingSubsidyType;
  customSubsidyCop: number;
  cesantiasAvailableCop: number;
  savingsAvailableCop: number;
  monthlySavingCapacityCop: number;
}

export interface NotarialHousingResult {
  propertyPriceCop: number;
  financingMode: HousingFinancingMode;
  condition: HousingCondition;
  resolvedSegment: "vis_135" | "vis_150" | "no_vis";
  isVis: boolean;
  effectiveDownPaymentPercent: number;
  loanAmountCop: number;
  grossDownPaymentCop: number;
  subsidyAppliedCop: number;
  subsidyBlockedBecauseNoVis: boolean;
  netDownPaymentAfterSubsidyCop: number;
  notarialCompraventaCop: number;
  notarialHipotecaCop: number;
  beneficenciaCop: number;
  registroCop: number;
  appraisalCop: number;
  titleStudyCop: number;
  totalClosingCostsCop: number;
  closingCostsPercentOfPrice: number;
  sellerNotarialCop: number;
  sellerWithholdingTaxCop: number;
  totalCashNeededCop: number;
  coveredByResourcesCop: number;
  remainingCashGapCop: number;
  monthsToCloseGap: number | null;
  accountNetEaPercent: number;
}

export const NOTARIAL_HOUSING_PRESETS: NotarialHousingPreset[] = [
  {
    id: "vis-subsidio",
    label: "VIS 135 SMMLV ($236M) + Subsidio Caja",
    propertyPriceCop: VIS_STANDARD_CAP_COP,
    financingMode: "hipoteca",
    condition: "nueva",
    segmentMode: "auto",
    downPaymentPercent: 30,
    beneficenciaRatePercent: 1.0,
    subsidyType: "caja_30",
    customSubsidyCop: 0,
    cesantiasAvailableCop: 12_000_000,
    savingsAvailableCop: 10_000_000,
    monthlySavingCapacityCop: 1_200_000,
  },
  {
    id: "no-vis-hipoteca",
    label: "No VIS ($420M) · Hipoteca 70%",
    propertyPriceCop: 420_000_000,
    financingMode: "hipoteca",
    condition: "nueva",
    segmentMode: "no_vis",
    downPaymentPercent: 30,
    beneficenciaRatePercent: 1.0,
    subsidyType: "ninguno",
    customSubsidyCop: 0,
    cesantiasAvailableCop: 28_000_000,
    savingsAvailableCop: 85_000_000,
    monthlySavingCapacityCop: 2_500_000,
  },
  {
    id: "no-vis-leasing",
    label: "No VIS ($550M) · Leasing 80%",
    propertyPriceCop: 550_000_000,
    financingMode: "leasing",
    condition: "usada",
    segmentMode: "no_vis",
    downPaymentPercent: 20,
    beneficenciaRatePercent: 1.0,
    subsidyType: "ninguno",
    customSubsidyCop: 0,
    cesantiasAvailableCop: 30_000_000,
    savingsAvailableCop: 70_000_000,
    monthlySavingCapacityCop: 3_000_000,
  },
  {
    id: "usada-contado",
    label: "Usada de Contado ($300M)",
    propertyPriceCop: 300_000_000,
    financingMode: "contado",
    condition: "usada",
    segmentMode: "no_vis",
    downPaymentPercent: 100,
    beneficenciaRatePercent: 1.0,
    subsidyType: "ninguno",
    customSubsidyCop: 0,
    cesantiasAvailableCop: 40_000_000,
    savingsAvailableCop: 270_000_000,
    monthlySavingCapacityCop: 2_000_000,
  },
];

function clampNonNegative(value: number | undefined): number {
  if (!Number.isFinite(value) || (value ?? 0) < 0) return 0;
  return Math.round(value!);
}

function estimateMonthsToReachTarget(
  targetGapCop: number,
  monthlyContributionCop: number,
  netEaDecimal: number,
): number | null {
  if (targetGapCop <= 0) return 0;
  if (monthlyContributionCop <= 0) return null;

  const monthlyRate = Math.pow(1 + Math.max(0, netEaDecimal), 1 / 12) - 1;
  let balance = 0;
  for (let month = 1; month <= 360; month += 1) {
    balance = balance * (1 + monthlyRate) + monthlyContributionCop;
    if (balance >= targetGapCop) {
      return month;
    }
  }
  return null;
}

/**
 * Estima gastos notariales, boleta fiscal (beneficencia), registro ORIP,
 * avalúo, estudio de títulos y cuota inicial neta para vivienda VIS y No VIS en Colombia.
 */
export function calculateNotarialAndHousingCosts(
  input: NotarialHousingInput,
): NotarialHousingResult | null {
  const propertyPriceCop = clampNonNegative(input.propertyPriceCop);
  if (propertyPriceCop <= 0) return null;

  let resolvedSegment: "vis_135" | "vis_150" | "no_vis";
  if (input.segmentMode === "auto") {
    if (propertyPriceCop <= VIS_STANDARD_CAP_COP) {
      resolvedSegment = "vis_135";
    } else if (propertyPriceCop <= VIS_METRO_CAP_COP) {
      resolvedSegment = "vis_150";
    } else {
      resolvedSegment = "no_vis";
    }
  } else {
    resolvedSegment = input.segmentMode;
  }

  const isVis = resolvedSegment !== "no_vis";

  const rawDownPayment = Number.isFinite(input.downPaymentPercent)
    ? input.downPaymentPercent
    : input.financingMode === "leasing"
      ? 20
      : 30;
  const effectiveDownPaymentPercent =
    input.financingMode === "contado"
      ? 100
      : Math.min(90, Math.max(10, rawDownPayment));

  const grossDownPaymentCop = Math.round(
    propertyPriceCop * (effectiveDownPaymentPercent / 100),
  );
  const loanAmountCop = Math.max(0, propertyPriceCop - grossDownPaymentCop);

  let requestedSubsidyCop = 0;
  if (input.subsidyType === "caja_30") {
    requestedSubsidyCop = CAJA_SUBSIDY_30_COP;
  } else if (input.subsidyType === "caja_20") {
    requestedSubsidyCop = CAJA_SUBSIDY_20_COP;
  } else if (input.subsidyType === "personalizado") {
    requestedSubsidyCop = clampNonNegative(input.customSubsidyCop);
  }

  const subsidyBlockedBecauseNoVis = !isVis && requestedSubsidyCop > 0;
  const subsidyAppliedCop = isVis
    ? Math.min(grossDownPaymentCop, requestedSubsidyCop)
    : 0;
  const netDownPaymentAfterSubsidyCop = Math.max(
    0,
    grossDownPaymentCop - subsidyAppliedCop,
  );

  // Derechos notariales compraventa (50% comprador + IVA 19% + copias/hojas)
  const deedBuyerRate = isVis ? 0.0015 : 0.0027;
  const copiesAndAuthCop = 180_000;
  const notarialCompraventaCop = Math.round(
    propertyPriceCop * deedBuyerRate * 1.19 + copiesAndAuthCop,
  );

  // Constitución de hipoteca en notaría (100% comprador + IVA 19%)
  const mortgageNotaryRate = isVis ? 0.0027 : 0.0054;
  const notarialHipotecaCop =
    input.financingMode === "hipoteca" && loanAmountCop > 0
      ? Math.round(loanAmountCop * mortgageNotaryRate * 1.19)
      : 0;

  // Boleta fiscal / Beneficencia departamental (0.5% - 1.2% según departamento)
  const beneficenciaRate = Number.isFinite(input.beneficenciaRatePercent)
    ? Math.min(2.0, Math.max(0.3, input.beneficenciaRatePercent))
    : 1.0;
  const beneficenciaCop = Math.round(
    propertyPriceCop * (beneficenciaRate / 100),
  );

  // Registro ORIP (0.50% compraventa + 0.50% hipoteca estándar; tarifa reducida VIS)
  const registryRate = isVis ? 0.0025 : 0.005;
  const registroCompraventa = Math.round(propertyPriceCop * registryRate);
  const registroHipoteca =
    input.financingMode === "hipoteca" && loanAmountCop > 0
      ? Math.round(loanAmountCop * registryRate)
      : 0;
  const registroCop = registroCompraventa + registroHipoteca;

  // Avalúo comercial y estudio de títulos bancarios
  const requiresBankUnderwriting = input.financingMode !== "contado";
  const appraisalCop = requiresBankUnderwriting
    ? Math.min(1_200_000, Math.max(420_000, Math.round(propertyPriceCop * 0.001)))
    : 0;
  const titleStudyCop = requiresBankUnderwriting
    ? Math.min(
        1_100_000,
        Math.max(380_000, Math.round(propertyPriceCop * 0.0012)),
      )
    : 0;

  const totalClosingCostsCop =
    notarialCompraventaCop +
    notarialHipotecaCop +
    beneficenciaCop +
    registroCop +
    appraisalCop +
    titleStudyCop;

  const closingCostsPercentOfPrice = Number(
    ((totalClosingCostsCop / propertyPriceCop) * 100).toFixed(2),
  );

  const sellerNotarialCop = notarialCompraventaCop;
  const sellerWithholdingTaxCop =
    input.condition === "usada" ? Math.round(propertyPriceCop * 0.01) : 0;

  const totalCashNeededCop =
    netDownPaymentAfterSubsidyCop + totalClosingCostsCop;

  const availableResourcesCop =
    clampNonNegative(input.cesantiasAvailableCop) +
    clampNonNegative(input.savingsAvailableCop);
  const coveredByResourcesCop = Math.min(
    totalCashNeededCop,
    availableResourcesCop,
  );
  const remainingCashGapCop = Math.max(
    0,
    totalCashNeededCop - availableResourcesCop,
  );

  const rawEaPercent =
    Number.isFinite(input.accountEaPercent) && (input.accountEaPercent ?? 0) > 0
      ? input.accountEaPercent!
      : 9.5;
  const accountNetEaDecimal = (rawEaPercent / 100) * 0.93;
  const accountNetEaPercent = Number((accountNetEaDecimal * 100).toFixed(2));

  const monthsToCloseGap = estimateMonthsToReachTarget(
    remainingCashGapCop,
    clampNonNegative(input.monthlySavingCapacityCop),
    accountNetEaDecimal,
  );

  return {
    propertyPriceCop,
    financingMode: input.financingMode,
    condition: input.condition,
    resolvedSegment,
    isVis,
    effectiveDownPaymentPercent,
    loanAmountCop,
    grossDownPaymentCop,
    subsidyAppliedCop,
    subsidyBlockedBecauseNoVis,
    netDownPaymentAfterSubsidyCop,
    notarialCompraventaCop,
    notarialHipotecaCop,
    beneficenciaCop,
    registroCop,
    appraisalCop,
    titleStudyCop,
    totalClosingCostsCop,
    closingCostsPercentOfPrice,
    sellerNotarialCop,
    sellerWithholdingTaxCop,
    totalCashNeededCop,
    coveredByResourcesCop,
    remainingCashGapCop,
    monthsToCloseGap,
    accountNetEaPercent,
  };
}
