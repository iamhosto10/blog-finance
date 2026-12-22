import { GMF_4X1000_RATE } from "./cdtVsAccount";
import {
  UVT_BY_TAX_YEAR,
  WEALTH_THRESHOLD_UVT,
  type IncomeTaxYearMode,
} from "./incomeTaxThresholdsHelpers";
import { calculatefinalAmountLulo } from "./utils";

export type CapitalGainAssetType =
  | "vivienda_habitacion"
  | "otro_inmueble"
  | "acciones_etf";

export const CAPITAL_GAINS_RATE_PERCENT = 15;
export const NOTARIAL_WITHHOLDING_RATE = 0.01;
export const HOUSING_EXEMPTION_UVT_LIMIT = 5_000;
export const PATRIMONY_TAX_THRESHOLD_UVT = 72_000;

export interface CapitalGainsInput {
  taxYear: IncomeTaxYearMode;
  assetType: CapitalGainAssetType;
  salePriceCop: number;
  adjustedCostBasisCop: number;
  sellingExpensesCop: number;
  holdingYears: number;
  ordinaryMarginalTaxPercent: number;
  useArt311Exemption: boolean;
  applyNotarial1PercentWithholding: boolean;
  useArt36Exemption: boolean;
  apply4x1000OnProceeds: boolean;
  reinvestAccountEaPercent?: number;
}

export interface CapitalGainsPreset {
  id: string;
  label: string;
  taxYear: IncomeTaxYearMode;
  assetType: CapitalGainAssetType;
  salePriceCop: number;
  adjustedCostBasisCop: number;
  sellingExpensesCop: number;
  holdingYears: number;
  ordinaryMarginalTaxPercent: number;
  useArt311Exemption: boolean;
  applyNotarial1PercentWithholding: boolean;
  useArt36Exemption: boolean;
  apply4x1000OnProceeds: boolean;
}

export interface CapitalGainsResult {
  taxYear: IncomeTaxYearMode;
  uvtCop: number;
  assetType: CapitalGainAssetType;
  isRealEstate: boolean;
  isLongTermCapitalGain: boolean;
  salePriceCop: number;
  adjustedCostBasisCop: number;
  sellingExpensesCop: number;
  grossProfitBeforeExpensesCop: number;
  netGainCop: number;
  exemptionAppliedLabel: string;
  exemptCapCop: number;
  exemptGainCop: number;
  taxableGainCop: number;
  appliedTaxRatePercent: number;
  estimatedTaxPayableCop: number;
  notarialWithholding1PctCop: number;
  balanceDueAtFilingCop: number;
  taxCreditSurplusCop: number;
  gmf4x1000Cop: number;
  netCashAfterTaxAndClosingCop: number;
  effectiveTaxOnSalePercent: number;
  effectiveTaxOnGainPercent: number;
  lessThanTwoYearsPenaltyCop: number;
  art311SavingsCop: number;
  exceedsDeclarationWealth4500Uvt: boolean;
  exceedsPatrimonyTax72kUvt: boolean;
  patrimonyTaxThresholdCop: number;
  reinvestAccountEaPercent: number;
  projectedAnnualYieldInBankCop: number;
}

export const CAPITAL_GAINS_PRESETS: CapitalGainsPreset[] = [
  {
    id: "vivienda-habitacion-afc",
    label: "Casa/Apto vivienda ($450M · 5 años · Art. 311-1)",
    taxYear: "2026_en_2027",
    assetType: "vivienda_habitacion",
    salePriceCop: 450_000_000,
    adjustedCostBasisCop: 280_000_000,
    sellingExpensesCop: 13_500_000,
    holdingYears: 5,
    ordinaryMarginalTaxPercent: 28,
    useArt311Exemption: true,
    applyNotarial1PercentWithholding: true,
    useArt36Exemption: false,
    apply4x1000OnProceeds: true,
  },
  {
    id: "inmueble-inversion",
    label: "Segunda vivienda / lote ($380M · 4 años · 15%)",
    taxYear: "2026_en_2027",
    assetType: "otro_inmueble",
    salePriceCop: 380_000_000,
    adjustedCostBasisCop: 230_000_000,
    sellingExpensesCop: 11_400_000,
    holdingYears: 4,
    ordinaryMarginalTaxPercent: 28,
    useArt311Exemption: false,
    applyNotarial1PercentWithholding: true,
    useArt36Exemption: false,
    apply4x1000OnProceeds: true,
  },
  {
    id: "venta-corta-menos-2-anos",
    label: "Venta antes de 2 años ($320M · Renta ordinaria)",
    taxYear: "2026_en_2027",
    assetType: "otro_inmueble",
    salePriceCop: 320_000_000,
    adjustedCostBasisCop: 245_000_000,
    sellingExpensesCop: 9_600_000,
    holdingYears: 1.4,
    ordinaryMarginalTaxPercent: 28,
    useArt311Exemption: false,
    applyNotarial1PercentWithholding: true,
    useArt36Exemption: false,
    apply4x1000OnProceeds: false,
  },
  {
    id: "acciones-etf-exterior-vs-mgc",
    label: "Acciones / ETFs ($120M · 3 años · 15% vs. MGC)",
    taxYear: "2026_en_2027",
    assetType: "acciones_etf",
    salePriceCop: 120_000_000,
    adjustedCostBasisCop: 75_000_000,
    sellingExpensesCop: 600_000,
    holdingYears: 3,
    ordinaryMarginalTaxPercent: 28,
    useArt311Exemption: false,
    applyNotarial1PercentWithholding: false,
    useArt36Exemption: false,
    apply4x1000OnProceeds: false,
  },
];

function sanitizeCop(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
}

/**
 * Calcula retención notarial (1%), impuesto de ganancia ocasional (15%) o renta ordinaria (<2 años),
 * exención vivienda de habitación (Art. 311-1 ET hasta 5.000 UVT), exención BVC/MGC (Art. 36-1 ET),
 * tope informativo de Impuesto al Patrimonio (72.000 UVT) y saldo neto tras 4x1000 en Colombia.
 */
export function calculateCapitalGainsColombia(
  input: CapitalGainsInput,
): CapitalGainsResult | null {
  const salePriceCop = sanitizeCop(input.salePriceCop);
  if (salePriceCop <= 0) return null;

  const adjustedCostBasisCop = sanitizeCop(input.adjustedCostBasisCop);
  const sellingExpensesCop = sanitizeCop(input.sellingExpensesCop);
  const holdingYears =
    Number.isFinite(input.holdingYears) && input.holdingYears >= 0
      ? Math.min(input.holdingYears, 80)
      : 0;
  const ordinaryMarginalTaxPercent =
    Number.isFinite(input.ordinaryMarginalTaxPercent) &&
    input.ordinaryMarginalTaxPercent >= 0
      ? Math.min(input.ordinaryMarginalTaxPercent, 39)
      : 28;
  const reinvestAccountEaPercent =
    input.reinvestAccountEaPercent !== undefined &&
    Number.isFinite(input.reinvestAccountEaPercent) &&
    input.reinvestAccountEaPercent >= 0
      ? Math.min(input.reinvestAccountEaPercent, 30)
      : 9.5;

  const taxYear: IncomeTaxYearMode =
    input.taxYear === "2025_en_2026" ? "2025_en_2026" : "2026_en_2027";
  const uvtCop = UVT_BY_TAX_YEAR[taxYear].uvtCop;

  const assetType: CapitalGainAssetType =
    input.assetType === "otro_inmueble" || input.assetType === "acciones_etf"
      ? input.assetType
      : "vivienda_habitacion";
  const isRealEstate = assetType !== "acciones_etf";
  const isLongTermCapitalGain = holdingYears >= 2;

  const grossProfitBeforeExpensesCop = Math.max(
    0,
    salePriceCop - adjustedCostBasisCop,
  );
  const netGainCop = Math.max(
    0,
    salePriceCop - adjustedCostBasisCop - sellingExpensesCop,
  );

  const art311CapCop = HOUSING_EXEMPTION_UVT_LIMIT * uvtCop;
  let exemptCapCop = 0;
  let exemptGainCop = 0;
  let appliedTaxRatePercent = CAPITAL_GAINS_RATE_PERCENT;
  let exemptionAppliedLabel = "Sin exención especial";

  if (assetType === "acciones_etf" && input.useArt36Exemption) {
    exemptCapCop = netGainCop;
    exemptGainCop = netGainCop;
    appliedTaxRatePercent = 0;
    exemptionAppliedLabel = "Exento Art. 36-1 ET (BVC / MGC <= 3%)";
  } else if (isLongTermCapitalGain) {
    appliedTaxRatePercent = CAPITAL_GAINS_RATE_PERCENT;
    if (assetType === "vivienda_habitacion" && input.useArt311Exemption) {
      exemptCapCop = art311CapCop;
      exemptGainCop = Math.min(netGainCop, art311CapCop);
      exemptionAppliedLabel = "Exención Art. 311-1 ET (5.000 UVT vivienda en AFC/FPV/hipoteca)";
    }
  } else {
    appliedTaxRatePercent = ordinaryMarginalTaxPercent;
    exemptionAppliedLabel =
      "Tenencia < 2 años: tributa como renta líquida ordinaria (no ganancia ocasional)";
  }

  const taxableGainCop = Math.max(0, netGainCop - exemptGainCop);
  const estimatedTaxPayableCop = Math.round(
    taxableGainCop * (appliedTaxRatePercent / 100),
  );

  const notarialWithholding1PctCop =
    isRealEstate && input.applyNotarial1PercentWithholding
      ? Math.round(salePriceCop * NOTARIAL_WITHHOLDING_RATE)
      : 0;

  const balanceDueAtFilingCop = Math.max(
    0,
    estimatedTaxPayableCop - notarialWithholding1PctCop,
  );
  const taxCreditSurplusCop = Math.max(
    0,
    notarialWithholding1PctCop - estimatedTaxPayableCop,
  );

  const netBeforeGmfCop = Math.max(
    0,
    salePriceCop - sellingExpensesCop - notarialWithholding1PctCop,
  );
  const gmf4x1000Cop = input.apply4x1000OnProceeds
    ? Math.round(netBeforeGmfCop * GMF_4X1000_RATE)
    : 0;

  const netCashAfterTaxAndClosingCop = Math.max(
    0,
    salePriceCop - sellingExpensesCop - estimatedTaxPayableCop - gmf4x1000Cop,
  );

  const effectiveTaxOnSalePercent =
    salePriceCop > 0
      ? Number(((estimatedTaxPayableCop / salePriceCop) * 100).toFixed(2))
      : 0;
  const effectiveTaxOnGainPercent =
    netGainCop > 0
      ? Number(((estimatedTaxPayableCop / netGainCop) * 100).toFixed(2))
      : 0;

  const longTermTaxIfHeldCop = Math.round(
    Math.max(
      0,
      netGainCop -
        (assetType === "vivienda_habitacion" && input.useArt311Exemption
          ? Math.min(netGainCop, art311CapCop)
          : 0),
    ) *
      (CAPITAL_GAINS_RATE_PERCENT / 100),
  );
  const lessThanTwoYearsPenaltyCop =
    !isLongTermCapitalGain && !(assetType === "acciones_etf" && input.useArt36Exemption)
      ? Math.max(0, estimatedTaxPayableCop - longTermTaxIfHeldCop)
      : 0;

  const art311SavingsCop =
    isLongTermCapitalGain &&
    assetType === "vivienda_habitacion" &&
    input.useArt311Exemption
      ? Math.round(exemptGainCop * (CAPITAL_GAINS_RATE_PERCENT / 100))
      : 0;

  const declarationWealthThresholdCop = WEALTH_THRESHOLD_UVT * uvtCop;
  const patrimonyTaxThresholdCop = PATRIMONY_TAX_THRESHOLD_UVT * uvtCop;

  const projectedBankCalc =
    netCashAfterTaxAndClosingCop > 0
      ? calculatefinalAmountLulo(
          reinvestAccountEaPercent,
          12,
          netCashAfterTaxAndClosingCop,
        )
      : null;
  const projectedAnnualYieldInBankCop = projectedBankCalc
    ? Math.max(
        0,
        Math.round(projectedBankCalc.montoFinal - netCashAfterTaxAndClosingCop),
      )
    : 0;

  return {
    taxYear,
    uvtCop,
    assetType,
    isRealEstate,
    isLongTermCapitalGain,
    salePriceCop,
    adjustedCostBasisCop,
    sellingExpensesCop,
    grossProfitBeforeExpensesCop,
    netGainCop,
    exemptionAppliedLabel,
    exemptCapCop,
    exemptGainCop,
    taxableGainCop,
    appliedTaxRatePercent,
    estimatedTaxPayableCop,
    notarialWithholding1PctCop,
    balanceDueAtFilingCop,
    taxCreditSurplusCop,
    gmf4x1000Cop,
    netCashAfterTaxAndClosingCop,
    effectiveTaxOnSalePercent,
    effectiveTaxOnGainPercent,
    lessThanTwoYearsPenaltyCop,
    art311SavingsCop,
    exceedsDeclarationWealth4500Uvt:
      netCashAfterTaxAndClosingCop > declarationWealthThresholdCop,
    exceedsPatrimonyTax72kUvt:
      netCashAfterTaxAndClosingCop > patrimonyTaxThresholdCop,
    patrimonyTaxThresholdCop,
    reinvestAccountEaPercent,
    projectedAnnualYieldInBankCop,
  };
}
