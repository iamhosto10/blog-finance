import {
  UVT_BY_TAX_YEAR,
  type IncomeTaxYearMode,
} from "./incomeTaxThresholdsHelpers";
import {
  EXEMPT_25_ANNUAL_UVT_CAP,
  GLOBAL_EXEMPT_ANNUAL_UVT_CAP,
} from "./salaryWithholdingHelpers";
import { SAVINGS_RETENTION_RATE } from "./cdtVsAccount";

export type RstActivityGroup =
  | "tiendas_peluquerias"
  | "comercio_servicios"
  | "profesiones_liberales"
  | "expendio_comidas";

export type TaxpayerEntityType = "persona_natural" | "sas";

export type TaxRegimeWinner = "rst" | "ordinario" | "tie";

export const RST_MAX_ANNUAL_INCOME_UVT = 100_000;
export const RST_ELECTRONIC_PAYMENT_DISCOUNT_RATE = 0.005;
export const SAS_ORDINARY_CORPORATE_TAX_RATE = 0.35;

export interface RstActivityBracket {
  maxUvt: number;
  ratePercent: number;
}

export interface RstActivityConfig {
  id: RstActivityGroup;
  label: string;
  shortLabel: string;
  description: string;
  brackets: RstActivityBracket[];
}

/**
 * Tarifas consolidadas vigentes del Régimen Simple de Tributación (Art. 908 ET,
 * incluyendo Ley 2277 de 2022 y Sentencia C-540 de 2023 para profesiones liberales).
 */
export const RST_ACTIVITY_CONFIGS: Record<RstActivityGroup, RstActivityConfig> = {
  profesiones_liberales: {
    id: "profesiones_liberales",
    label: "Consultoría, tecnología y profesiones liberales",
    shortLabel: "Consultoría / Profesiones",
    description:
      "Servicios profesionales, consultoría, ingeniería, medicina, derecho, software y diseño (Sentencia C-540/2023).",
    brackets: [
      { maxUvt: 6_000, ratePercent: 5.9 },
      { maxUvt: 15_000, ratePercent: 7.3 },
      { maxUvt: 30_000, ratePercent: 12.0 },
      { maxUvt: 100_000, ratePercent: 14.5 },
    ],
  },
  comercio_servicios: {
    id: "comercio_servicios",
    label: "Comercio al por mayor/detal y servicios técnicos",
    shortLabel: "Comercio y servicios",
    description:
      "Actividades comerciales, e-commerce, servicios técnicos, mecánicos, construcción y electricidad.",
    brackets: [
      { maxUvt: 6_000, ratePercent: 1.6 },
      { maxUvt: 15_000, ratePercent: 2.0 },
      { maxUvt: 30_000, ratePercent: 3.5 },
      { maxUvt: 100_000, ratePercent: 4.5 },
    ],
  },
  tiendas_peluquerias: {
    id: "tiendas_peluquerias",
    label: "Tiendas pequeñas, minimercados y peluquerías",
    shortLabel: "Tiendas / Peluquerías",
    description:
      "Tiendas de barrio, minimercados, micromercados y peluquerías con tarifas preferenciales RST.",
    brackets: [
      { maxUvt: 6_000, ratePercent: 1.2 },
      { maxUvt: 15_000, ratePercent: 2.8 },
      { maxUvt: 30_000, ratePercent: 4.4 },
      { maxUvt: 100_000, ratePercent: 5.6 },
    ],
  },
  expendio_comidas: {
    id: "expendio_comidas",
    label: "Restaurantes, cafeterías y transporte",
    shortLabel: "Comidas / Transporte",
    description:
      "Expendio de comidas y bebidas (restaurantes, bares, panaderías) y actividades de transporte.",
    brackets: [
      { maxUvt: 6_000, ratePercent: 3.1 },
      { maxUvt: 15_000, ratePercent: 3.4 },
      { maxUvt: 30_000, ratePercent: 4.0 },
      { maxUvt: 100_000, ratePercent: 4.5 },
    ],
  },
};

export interface SimpleVsOrdinaryInput {
  taxYear: IncomeTaxYearMode;
  entityType: TaxpayerEntityType;
  activityGroup: RstActivityGroup;
  annualGrossIncomeCop: number;
  annualDeductibleCostsCop: number;
  annualSocialSecurityIncrngoCop: number;
  annualEmployerPensionPaidCop: number;
  electronicPaymentsSharePercent: number;
  annualGmf4x1000PaidCop: number;
  averageWithholdingRatePercent: number;
  annualIcaRatePerMil: number;
  savingsAccountEaPercent?: number;
}

export interface SimpleVsOrdinaryPreset {
  id: string;
  label: string;
  taxYear: IncomeTaxYearMode;
  entityType: TaxpayerEntityType;
  activityGroup: RstActivityGroup;
  annualGrossIncomeCop: number;
  annualDeductibleCostsCop: number;
  annualSocialSecurityIncrngoCop: number;
  annualEmployerPensionPaidCop: number;
  electronicPaymentsSharePercent: number;
  annualGmf4x1000PaidCop: number;
  averageWithholdingRatePercent: number;
  annualIcaRatePerMil: number;
}

export const SIMPLE_VS_ORDINARY_PRESETS: SimpleVsOrdinaryPreset[] = [
  {
    id: "consultor-120m",
    label: "Consultor / Tech $120M/año (PN)",
    taxYear: "2026_en_2027",
    entityType: "persona_natural",
    activityGroup: "profesiones_liberales",
    annualGrossIncomeCop: 120_000_000,
    annualDeductibleCostsCop: 12_000_000,
    annualSocialSecurityIncrngoCop: 13_680_000,
    annualEmployerPensionPaidCop: 0,
    electronicPaymentsSharePercent: 95,
    annualGmf4x1000PaidCop: 480_000,
    averageWithholdingRatePercent: 11,
    annualIcaRatePerMil: 9.66,
  },
  {
    id: "comercio-350m-sas",
    label: "Comercio / E-commerce $350M (SAS)",
    taxYear: "2026_en_2027",
    entityType: "sas",
    activityGroup: "comercio_servicios",
    annualGrossIncomeCop: 350_000_000,
    annualDeductibleCostsCop: 245_000_000,
    annualSocialSecurityIncrngoCop: 0,
    annualEmployerPensionPaidCop: 6_300_000,
    electronicPaymentsSharePercent: 85,
    annualGmf4x1000PaidCop: 1_400_000,
    averageWithholdingRatePercent: 2.5,
    annualIcaRatePerMil: 11.04,
  },
  {
    id: "tienda-200m",
    label: "Tienda / Minimercado $200M",
    taxYear: "2026_en_2027",
    entityType: "persona_natural",
    activityGroup: "tiendas_peluquerias",
    annualGrossIncomeCop: 200_000_000,
    annualDeductibleCostsCop: 152_000_000,
    annualSocialSecurityIncrngoCop: 6_840_000,
    annualEmployerPensionPaidCop: 2_520_000,
    electronicPaymentsSharePercent: 60,
    annualGmf4x1000PaidCop: 800_000,
    averageWithholdingRatePercent: 2.5,
    annualIcaRatePerMil: 4.14,
  },
  {
    id: "profesional-280m-bajos-costos",
    label: "Profesional $280M pocos costos (PN)",
    taxYear: "2026_en_2027",
    entityType: "persona_natural",
    activityGroup: "profesiones_liberales",
    annualGrossIncomeCop: 280_000_000,
    annualDeductibleCostsCop: 18_000_000,
    annualSocialSecurityIncrngoCop: 31_920_000,
    annualEmployerPensionPaidCop: 0,
    electronicPaymentsSharePercent: 100,
    annualGmf4x1000PaidCop: 1_120_000,
    averageWithholdingRatePercent: 11,
    annualIcaRatePerMil: 9.66,
  },
];

export interface RstRegimeBreakdown {
  eligible: boolean;
  maxEligibleIncomeCop: number;
  appliedRatePercent: number;
  grossConsolidatedTaxCop: number;
  employerPensionCreditCop: number;
  electronicPaymentsDiscountCop: number;
  gmfCreditCop: number;
  bestAlternativeCreditLabel: "0,5% pagos electrónicos" | "Descuento GMF (4x1000)";
  bestAlternativeCreditCop: number;
  netAnnualTaxCop: number;
  bimonthlyAdvanceCop: number;
  effectiveRateOnGrossPercent: number;
  monthlyWithholdingAvoidedCop: number;
}

export interface OrdinaryRegimeBreakdown {
  strategyLabel: string;
  taxableBaseCop: number;
  taxableBaseUvt: number;
  incomeTaxCop: number;
  icaTaxCop: number;
  totalAnnualTaxCop: number;
  withheldDuringYearCop: number;
  balanceDueOrRefundCop: number;
  effectiveRateOnGrossPercent: number;
}

export interface SimpleVsOrdinaryResult {
  taxYear: IncomeTaxYearMode;
  uvtCop: number;
  entityType: TaxpayerEntityType;
  activityGroup: RstActivityGroup;
  annualGrossIncomeCop: number;
  annualGrossIncomeUvt: number;
  netAccountingProfitCop: number;
  rst: RstRegimeBreakdown;
  ordinary: OrdinaryRegimeBreakdown;
  winner: TaxRegimeWinner;
  annualTaxSavingsCop: number;
  cashflowYieldOnAvoidedWithholdingCop: number;
  breakevenCostsRatioPercent: number | null;
}

function clampNonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
}

function clampPercent(value: number, max = 100): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(max, value);
}

/**
 * Calcula el impuesto anual de renta para personas naturales residentes bajo la
 * tabla progresiva del Art. 241 del Estatuto Tributario (en UVT).
 */
export function computeArt241AnnualTaxUvt(taxableAnnualUvt: number): number {
  if (!Number.isFinite(taxableAnnualUvt) || taxableAnnualUvt <= 1_090) return 0;
  if (taxableAnnualUvt <= 1_700) {
    return (taxableAnnualUvt - 1_090) * 0.19;
  }
  if (taxableAnnualUvt <= 4_100) {
    return (taxableAnnualUvt - 1_700) * 0.28 + 116;
  }
  if (taxableAnnualUvt <= 8_670) {
    return (taxableAnnualUvt - 4_100) * 0.33 + 788;
  }
  if (taxableAnnualUvt <= 18_970) {
    return (taxableAnnualUvt - 8_670) * 0.35 + 2_296;
  }
  if (taxableAnnualUvt <= 31_000) {
    return (taxableAnnualUvt - 18_970) * 0.37 + 5_901;
  }
  return (taxableAnnualUvt - 31_000) * 0.39 + 10_352;
}

/**
 * Determina la tarifa simple consolidada Art. 908 ET aplicable según grupo y UVT de ingresos brutos.
 */
export function resolveRstRatePercent(
  activityGroup: RstActivityGroup,
  annualGrossIncomeUvt: number,
): number {
  const config = RST_ACTIVITY_CONFIGS[activityGroup];
  const safeUvt = Math.max(0, annualGrossIncomeUvt);
  for (const bracket of config.brackets) {
    if (safeUvt <= bracket.maxUvt) {
      return bracket.ratePercent;
    }
  }
  return config.brackets[config.brackets.length - 1].ratePercent;
}

function computeOrdinaryTaxForCosts(params: {
  entityType: TaxpayerEntityType;
  uvtCop: number;
  grossIncomeCop: number;
  deductibleCostsCop: number;
  socialSecurityIncrngoCop: number;
  gmf4x1000PaidCop: number;
  icaRatePerMil: number;
  withheldDuringYearCop: number;
}): OrdinaryRegimeBreakdown {
  const {
    entityType,
    uvtCop,
    grossIncomeCop,
    deductibleCostsCop,
    socialSecurityIncrngoCop,
    gmf4x1000PaidCop,
    icaRatePerMil,
    withheldDuringYearCop,
  } = params;

  const icaTaxCop = Math.round(grossIncomeCop * (icaRatePerMil / 1000));
  const halfGmfDeductibleCop = Math.round(gmf4x1000PaidCop * 0.5);

  if (entityType === "sas") {
    const taxableBaseCop = Math.max(
      0,
      grossIncomeCop - deductibleCostsCop - icaTaxCop - halfGmfDeductibleCop,
    );
    const incomeTaxCop = Math.round(taxableBaseCop * SAS_ORDINARY_CORPORATE_TAX_RATE);
    const totalAnnualTaxCop = incomeTaxCop + icaTaxCop;
    return {
      strategyLabel: "Sociedad SAS (Tarifa general 35% + ICA)",
      taxableBaseCop,
      taxableBaseUvt: uvtCop > 0 ? taxableBaseCop / uvtCop : 0,
      incomeTaxCop,
      icaTaxCop,
      totalAnnualTaxCop,
      withheldDuringYearCop,
      balanceDueOrRefundCop: incomeTaxCop - withheldDuringYearCop,
      effectiveRateOnGrossPercent:
        grossIncomeCop > 0 ? (totalAnnualTaxCop / grossIncomeCop) * 100 : 0,
    };
  }

  // Persona Natural: en la cédula general (Ley 2277) los trabajadores independientes
  // deben elegir entre depurar costos/gastos procedentes O tomar renta exenta del 25% (tope 790 UVT).
  // El simulador evalúa ambas opciones y elige automáticamente la de menor impuesto legal.
  const netAfterIncrngoCop = Math.max(0, grossIncomeCop - socialSecurityIncrngoCop);

  const taxableWithCostsCop = Math.max(
    0,
    netAfterIncrngoCop - deductibleCostsCop - icaTaxCop - halfGmfDeductibleCop,
  );
  const taxWithCostsCop = Math.round(
    computeArt241AnnualTaxUvt(taxableWithCostsCop / uvtCop) * uvtCop,
  );

  // Opción sin costos procedentes pero con renta exenta del 25% (tope 790 UVT) + 50% GMF (tope global 40% / 1.340 UVT)
  const netAfterIcaCop = Math.max(0, netAfterIncrngoCop - icaTaxCop);
  const globalCapCop = Math.min(
    netAfterIcaCop * 0.4,
    GLOBAL_EXEMPT_ANNUAL_UVT_CAP * uvtCop,
  );
  const exempt25Cop = Math.min(
    netAfterIcaCop * 0.25,
    EXEMPT_25_ANNUAL_UVT_CAP * uvtCop,
  );
  const reliefAppliedCop = Math.min(
    globalCapCop,
    exempt25Cop + halfGmfDeductibleCop,
  );
  const taxableWithExempt25Cop = Math.max(0, netAfterIcaCop - reliefAppliedCop);
  const taxWithExempt25Cop = Math.round(
    computeArt241AnnualTaxUvt(taxableWithExempt25Cop / uvtCop) * uvtCop,
  );

  const useCostsOption = taxWithCostsCop <= taxWithExempt25Cop;
  const taxableBaseCop = useCostsOption ? taxableWithCostsCop : taxableWithExempt25Cop;
  const incomeTaxCop = useCostsOption ? taxWithCostsCop : taxWithExempt25Cop;
  const totalAnnualTaxCop = incomeTaxCop + icaTaxCop;

  return {
    strategyLabel: useCostsOption
      ? "PN Depuración con costos procedentes + ICA (Art. 241 ET)"
      : "PN Renta exenta 25% (tope 790 UVT) + ICA (Art. 241 ET)",
    taxableBaseCop,
    taxableBaseUvt: uvtCop > 0 ? taxableBaseCop / uvtCop : 0,
    incomeTaxCop,
    icaTaxCop,
    totalAnnualTaxCop,
    withheldDuringYearCop,
    balanceDueOrRefundCop: incomeTaxCop - withheldDuringYearCop,
    effectiveRateOnGrossPercent:
      grossIncomeCop > 0 ? (totalAnnualTaxCop / grossIncomeCop) * 100 : 0,
  };
}

/**
 * Compara impuesto total anual, flujo de caja y retenciones entre el Régimen Simple (RST)
 * y el Régimen Ordinario en Colombia para personas naturales y sociedades SAS.
 */
export function compareSimpleVsOrdinaryTax(
  input: SimpleVsOrdinaryInput,
): SimpleVsOrdinaryResult {
  const yearConfig = UVT_BY_TAX_YEAR[input.taxYear];
  const uvtCop = yearConfig.uvtCop;
  const annualGrossIncomeCop = clampNonNegative(input.annualGrossIncomeCop);
  const annualDeductibleCostsCop = Math.min(
    annualGrossIncomeCop,
    clampNonNegative(input.annualDeductibleCostsCop),
  );
  const annualSocialSecurityIncrngoCop =
    input.entityType === "persona_natural"
      ? clampNonNegative(input.annualSocialSecurityIncrngoCop)
      : 0;
  const annualEmployerPensionPaidCop = clampNonNegative(
    input.annualEmployerPensionPaidCop,
  );
  const electronicPaymentsSharePercent = clampPercent(
    input.electronicPaymentsSharePercent,
    100,
  );
  const annualGmf4x1000PaidCop = clampNonNegative(input.annualGmf4x1000PaidCop);
  const averageWithholdingRatePercent = clampPercent(
    input.averageWithholdingRatePercent,
    35,
  );
  const annualIcaRatePerMil = clampPercent(input.annualIcaRatePerMil, 20);
  const savingsAccountEaPercent = clampPercent(
    input.savingsAccountEaPercent ?? 9.5,
    30,
  );

  const annualGrossIncomeUvt = uvtCop > 0 ? annualGrossIncomeCop / uvtCop : 0;
  const maxEligibleIncomeCop = RST_MAX_ANNUAL_INCOME_UVT * uvtCop;
  const eligible = annualGrossIncomeUvt <= RST_MAX_ANNUAL_INCOME_UVT;

  const appliedRatePercent = resolveRstRatePercent(
    input.activityGroup,
    annualGrossIncomeUvt,
  );
  const grossConsolidatedTaxCop = Math.round(
    annualGrossIncomeCop * (appliedRatePercent / 100),
  );

  // En el RST el ICA consolidado suele representar aprox. 0.4% - 1.1% dentro de la tarifa simple;
  // el descuento por pensión empleador y pagos electrónicos/GMF aplica contra el componente nacional.
  const estimatedIcaShareInsideRstCop = Math.round(
    annualGrossIncomeCop * (Math.min(annualIcaRatePerMil, appliedRatePercent * 10) / 1000),
  );
  const nationalSimpleComponentCop = Math.max(
    0,
    grossConsolidatedTaxCop - estimatedIcaShareInsideRstCop,
  );

  const employerPensionCreditCop = Math.min(
    nationalSimpleComponentCop,
    annualEmployerPensionPaidCop,
  );
  const remainingNationalTaxCop = Math.max(
    0,
    nationalSimpleComponentCop - employerPensionCreditCop,
  );

  // Art. 912 ET: el contribuyente elige entre el 0,5% de los pagos recibidos por medios electrónicos
  // O descontar el GMF (4x1000) efectivamente pagado (no acumulables).
  const electronicPaymentsDiscountCop = Math.round(
    annualGrossIncomeCop *
      (electronicPaymentsSharePercent / 100) *
      RST_ELECTRONIC_PAYMENT_DISCOUNT_RATE,
  );
  const gmfCreditCop = annualGmf4x1000PaidCop;
  const useElectronicDiscount = electronicPaymentsDiscountCop >= gmfCreditCop;
  const bestAlternativeCreditLabel = useElectronicDiscount
    ? "0,5% pagos electrónicos"
    : "Descuento GMF (4x1000)";
  const bestAlternativeCreditCop = Math.min(
    remainingNationalTaxCop,
    useElectronicDiscount ? electronicPaymentsDiscountCop : gmfCreditCop,
  );

  const netAnnualTaxCop = Math.max(
    0,
    grossConsolidatedTaxCop - employerPensionCreditCop - bestAlternativeCreditCop,
  );
  const bimonthlyAdvanceCop = Math.round(netAnnualTaxCop / 6);

  const withheldDuringYearCop = Math.round(
    annualGrossIncomeCop * (averageWithholdingRatePercent / 100),
  );
  const monthlyWithholdingAvoidedCop = Math.round(withheldDuringYearCop / 12);

  const rst: RstRegimeBreakdown = {
    eligible,
    maxEligibleIncomeCop,
    appliedRatePercent,
    grossConsolidatedTaxCop,
    employerPensionCreditCop,
    electronicPaymentsDiscountCop,
    gmfCreditCop,
    bestAlternativeCreditLabel,
    bestAlternativeCreditCop,
    netAnnualTaxCop,
    bimonthlyAdvanceCop,
    effectiveRateOnGrossPercent:
      annualGrossIncomeCop > 0
        ? (netAnnualTaxCop / annualGrossIncomeCop) * 100
        : 0,
    monthlyWithholdingAvoidedCop,
  };

  const ordinary = computeOrdinaryTaxForCosts({
    entityType: input.entityType,
    uvtCop,
    grossIncomeCop: annualGrossIncomeCop,
    deductibleCostsCop: annualDeductibleCostsCop,
    socialSecurityIncrngoCop: annualSocialSecurityIncrngoCop,
    gmf4x1000PaidCop: annualGmf4x1000PaidCop,
    icaRatePerMil: annualIcaRatePerMil,
    withheldDuringYearCop,
  });

  // Diferencia neta de flujo financiero en cuenta EA líder al no sufrir retenciones mensuales
  // (estimado sobre el capital promedio no retenido durante ~6 meses frente a los anticipos bimestrales).
  const netEaDecimal =
    (savingsAccountEaPercent / 100) * (1 - SAVINGS_RETENTION_RATE);
  const averageFreedLiquidityCop = Math.max(
    0,
    (withheldDuringYearCop - netAnnualTaxCop) * 0.45,
  );
  const cashflowYieldOnAvoidedWithholdingCop = Math.round(
    averageFreedLiquidityCop * netEaDecimal,
  );

  let winner: TaxRegimeWinner = "tie";
  if (!eligible) {
    winner = "ordinario";
  } else if (rst.netAnnualTaxCop < ordinary.totalAnnualTaxCop) {
    winner = "rst";
  } else if (ordinary.totalAnnualTaxCop < rst.netAnnualTaxCop) {
    winner = "ordinario";
  }

  const annualTaxSavingsCop = eligible
    ? Math.abs(ordinary.totalAnnualTaxCop - rst.netAnnualTaxCop)
    : 0;

  // Búsqueda binaria del % de costos sobre ingresos donde el Ordinario empata con el RST
  let breakevenCostsRatioPercent: number | null = null;
  if (eligible && annualGrossIncomeCop > 0) {
    const lowOrd = computeOrdinaryTaxForCosts({
      entityType: input.entityType,
      uvtCop,
      grossIncomeCop: annualGrossIncomeCop,
      deductibleCostsCop: 0,
      socialSecurityIncrngoCop: annualSocialSecurityIncrngoCop,
      gmf4x1000PaidCop: annualGmf4x1000PaidCop,
      icaRatePerMil: annualIcaRatePerMil,
      withheldDuringYearCop,
    });
    const highOrd = computeOrdinaryTaxForCosts({
      entityType: input.entityType,
      uvtCop,
      grossIncomeCop: annualGrossIncomeCop,
      deductibleCostsCop: annualGrossIncomeCop,
      socialSecurityIncrngoCop: annualSocialSecurityIncrngoCop,
      gmf4x1000PaidCop: annualGmf4x1000PaidCop,
      icaRatePerMil: annualIcaRatePerMil,
      withheldDuringYearCop,
    });
    if (
      lowOrd.totalAnnualTaxCop > rst.netAnnualTaxCop &&
      highOrd.totalAnnualTaxCop <= rst.netAnnualTaxCop
    ) {
      let lo = 0;
      let hi = 100;
      for (let i = 0; i < 22; i += 1) {
        const mid = (lo + hi) / 2;
        const midOrd = computeOrdinaryTaxForCosts({
          entityType: input.entityType,
          uvtCop,
          grossIncomeCop: annualGrossIncomeCop,
          deductibleCostsCop: Math.round(annualGrossIncomeCop * (mid / 100)),
          socialSecurityIncrngoCop: annualSocialSecurityIncrngoCop,
          gmf4x1000PaidCop: annualGmf4x1000PaidCop,
          icaRatePerMil: annualIcaRatePerMil,
          withheldDuringYearCop,
        });
        if (midOrd.totalAnnualTaxCop > rst.netAnnualTaxCop) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      breakevenCostsRatioPercent = Number(((lo + hi) / 2).toFixed(1));
    }
  }

  return {
    taxYear: input.taxYear,
    uvtCop,
    entityType: input.entityType,
    activityGroup: input.activityGroup,
    annualGrossIncomeCop,
    annualGrossIncomeUvt,
    netAccountingProfitCop: Math.max(
      0,
      annualGrossIncomeCop -
        annualDeductibleCostsCop -
        annualSocialSecurityIncrngoCop,
    ),
    rst,
    ordinary,
    winner,
    annualTaxSavingsCop,
    cashflowYieldOnAvoidedWithholdingCop,
    breakevenCostsRatioPercent,
  };
}
