import { CDT_RETENTION_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import {
  UVT_BY_TAX_YEAR,
  type IncomeTaxYearMode,
} from "./incomeTaxThresholdsHelpers";
import { computeArt241AnnualTaxUvt } from "./simpleTaxRegimeHelpers";

export type DividendRecipientType =
  | "pn_residente"
  | "sociedad_nacional"
  | "no_residente";

export type DividendOriginType = "no_gravados" | "gravados" | "exterior";

export const DIVIDEND_ZERO_WITHHOLDING_UVT = 1_090;
export const DIVIDEND_RESIDENT_WITHHOLDING_RATE = 0.15;
export const DIVIDEND_TAX_CREDIT_RATE = 0.19;
export const DIVIDEND_CORPORATE_TAX_RATE = 0.35;
export const DIVIDEND_LOCAL_COMPANY_WITHHOLDING_RATE = 0.1;
export const DIVIDEND_NON_RESIDENT_RATE = 0.2;

export interface DividendTaxInput {
  taxYear: IncomeTaxYearMode;
  recipientType: DividendRecipientType;
  dividendOrigin: DividendOriginType;
  grossDividendCop: number;
  otherTaxableIncomeCop: number;
  foreignWithholdingPercent: number;
  savingsAccountEaPercent?: number;
}

export interface DividendTaxPreset {
  id: string;
  label: string;
  description: string;
  taxYear: IncomeTaxYearMode;
  recipientType: DividendRecipientType;
  dividendOrigin: DividendOriginType;
  grossDividendCop: number;
  otherTaxableIncomeCop: number;
  foreignWithholdingPercent: number;
}

export interface DividendTaxResult {
  taxYear: IncomeTaxYearMode;
  uvtCop: number;
  recipientType: DividendRecipientType;
  dividendOrigin: DividendOriginType;
  grossDividendCop: number;
  grossDividendUvt: number;
  otherTaxableIncomeCop: number;
  corporateTax35Cop: number;
  netDividendAfterCorporateCop: number;
  netDividendAfterCorporateUvt: number;
  withholdingAtSourceCop: number;
  marginalArt241TaxCop: number;
  taxCredit19Art254_1Cop: number;
  foreignTaxCreditAppliedCop: number;
  finalIncomeTaxOnDividendCop: number;
  totalCombinedTaxCop: number;
  declarationBalanceCop: number;
  effectiveCombinedTaxRatePercent: number;
  netPocketDividendCop: number;
  zeroWithholdingThresholdCop: number;
  exceeds1090Uvt: boolean;
  savingsAccountEaPercent: number;
  projected12mSavingsGainCop: number;
  projected12mCdtGainCop: number;
  summaryRuleLabel: string;
}

export const DIVIDEND_TAX_PRESETS: readonly DividendTaxPreset[] = [
  {
    id: "socio-sas-120m",
    label: "Socio SAS $120M (no gravados)",
    description:
      "Utilidades que ya pagaron renta en la SAS ($120M) + $96M de salario neto en renta ordinaria (Ley 2277).",
    taxYear: "2026_en_2027",
    recipientType: "pn_residente",
    dividendOrigin: "no_gravados",
    grossDividendCop: 120_000_000,
    otherTaxableIncomeCop: 96_000_000,
    foreignWithholdingPercent: 0,
  },
  {
    id: "dividendo-bajo-1090uvt",
    label: "Dividendo $45M (<1.090 UVT · 0% retención)",
    description:
      "Distribución por debajo de 1.090 UVT sin retención del 15% al pago; mide si suma base al tener otros ingresos.",
    taxYear: "2026_en_2027",
    recipientType: "pn_residente",
    dividendOrigin: "no_gravados",
    grossDividendCop: 45_000_000,
    otherTaxableIncomeCop: 40_000_000,
    foreignWithholdingPercent: 0,
  },
  {
    id: "dividendo-gravado-150m",
    label: "Utilidad gravada $150M (Art. 49 par. 2)",
    description:
      "Utilidades que no tributaron en la empresa: pagan 35% Art. 240 y sobre el 65% restante aplica tabla Art. 242.",
    taxYear: "2026_en_2027",
    recipientType: "pn_residente",
    dividendOrigin: "gravados",
    grossDividendCop: 150_000_000,
    otherTaxableIncomeCop: 75_000_000,
    foreignWithholdingPercent: 0,
  },
  {
    id: "dividendos-exterior-60m",
    label: "Dividendos exterior / EE. UU. ($60M)",
    description:
      "Residente fiscal colombiano recibiendo dividendos del exterior con 15% de retención en origen y descuento Art. 254 ET.",
    taxYear: "2026_en_2027",
    recipientType: "pn_residente",
    dividendOrigin: "exterior",
    grossDividendCop: 60_000_000,
    otherTaxableIncomeCop: 80_000_000,
    foreignWithholdingPercent: 15,
  },
] as const;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Calcula retención en la fuente al pago, impuesto definitivo en renta (Art. 241 + descuento 19% Art. 254-1)
 * y saldo neto en bolsillo para dividendos en Colombia bajo la Ley 2277 de 2022.
 */
export function calculateDividendTaxColombia(
  input: DividendTaxInput,
): DividendTaxResult | null {
  if (!Number.isFinite(input.grossDividendCop) || input.grossDividendCop <= 0) {
    return null;
  }

  const uvtCop = UVT_BY_TAX_YEAR[input.taxYear].uvtCop;
  const grossDividendCop = Math.round(
    clamp(input.grossDividendCop, 100_000, 10_000_000_000),
  );
  const otherTaxableIncomeCop = Math.round(
    clamp(input.otherTaxableIncomeCop || 0, 0, 10_000_000_000),
  );
  const foreignWithholdingPercent =
    input.dividendOrigin === "exterior"
      ? clamp(input.foreignWithholdingPercent, 0, 45)
      : 0;
  const savingsAccountEaPercent = clamp(input.savingsAccountEaPercent ?? 9.5, 0, 30);

  const zeroWithholdingThresholdCop = Math.round(
    DIVIDEND_ZERO_WITHHOLDING_UVT * uvtCop,
  );
  const grossDividendUvt = Number((grossDividendCop / uvtCop).toFixed(2));

  // Paso 1: Si son dividendos gravados nacionales (Art. 49 par. 2 ET), aplican 35% Art. 240 primero.
  const corporateTax35Cop =
    input.dividendOrigin === "gravados"
      ? Math.round(grossDividendCop * DIVIDEND_CORPORATE_TAX_RATE)
      : 0;
  const netDividendAfterCorporateCop = grossDividendCop - corporateTax35Cop;
  const netDividendAfterCorporateUvt = Number(
    (netDividendAfterCorporateCop / uvtCop).toFixed(2),
  );
  const exceeds1090Uvt =
    netDividendAfterCorporateUvt > DIVIDEND_ZERO_WITHHOLDING_UVT;

  let withholdingAtSourceCop = 0;
  let marginalArt241TaxCop = 0;
  let taxCredit19Art254_1Cop = 0;
  let foreignTaxCreditAppliedCop = 0;
  let finalIncomeTaxOnDividendCop = 0;
  let summaryRuleLabel = "";

  if (input.recipientType === "sociedad_nacional") {
    // Art. 242-1 ET: 10% trasladable sobre no gravados (o 35% + 10% sobre remanente en gravados).
    const transferableWithholding =
      input.dividendOrigin === "exterior"
        ? Math.round(grossDividendCop * (foreignWithholdingPercent / 100))
        : Math.round(
            netDividendAfterCorporateCop * DIVIDEND_LOCAL_COMPANY_WITHHOLDING_RATE,
          );
    withholdingAtSourceCop = corporateTax35Cop + transferableWithholding;

    if (input.dividendOrigin === "exterior") {
      // Sociedad nacional tributa al 35% con descuento del impuesto exterior hasta ese límite.
      const localCorpTax = Math.round(grossDividendCop * DIVIDEND_CORPORATE_TAX_RATE);
      foreignTaxCreditAppliedCop = Math.min(localCorpTax, transferableWithholding);
      finalIncomeTaxOnDividendCop = Math.max(0, localCorpTax - foreignTaxCreditAppliedCop);
      summaryRuleLabel =
        "Dividendos del exterior en sociedad nacional: renta 35% Art. 240 menos crédito tributario exterior Art. 254 ET.";
    } else {
      finalIncomeTaxOnDividendCop = transferableWithholding;
      summaryRuleLabel =
        "Art. 242-1 ET: retención trasladable del 10% entre sociedades nacionales (se imputa al accionista persona natural final).";
    }
  } else if (input.recipientType === "no_residente") {
    // Art. 245 ET: tarifa definitiva del 20% sobre no gravados (o 35% + 20% sobre el 65% si son gravados).
    const nonResident20Tax = Math.round(
      netDividendAfterCorporateCop * DIVIDEND_NON_RESIDENT_RATE,
    );
    withholdingAtSourceCop = corporateTax35Cop + nonResident20Tax;
    finalIncomeTaxOnDividendCop = nonResident20Tax;
    summaryRuleLabel =
      "Art. 245 ET (no residentes): retención definitiva del 20% (tras 35% previo si son dividendos gravados).";
  } else {
    // Persona natural residente: integra tabla progresiva Art. 241 (Art. 331 ET)
    const otherUvt = otherTaxableIncomeCop / uvtCop;
    const combinedUvt = (otherTaxableIncomeCop + netDividendAfterCorporateCop) / uvtCop;
    const taxOnlyOtherCop = Math.round(computeArt241AnnualTaxUvt(otherUvt) * uvtCop);
    const taxCombinedCop = Math.round(computeArt241AnnualTaxUvt(combinedUvt) * uvtCop);
    marginalArt241TaxCop = Math.max(0, taxCombinedCop - taxOnlyOtherCop);

    if (input.dividendOrigin === "exterior") {
      const foreignWithheldCop = Math.round(
        grossDividendCop * (foreignWithholdingPercent / 100),
      );
      withholdingAtSourceCop = foreignWithheldCop;
      foreignTaxCreditAppliedCop = Math.min(marginalArt241TaxCop, foreignWithheldCop);
      finalIncomeTaxOnDividendCop = Math.max(
        0,
        marginalArt241TaxCop - foreignTaxCreditAppliedCop,
      );
      summaryRuleLabel =
        "Dividendos del exterior (PN residente): integran renta ordinaria Art. 241 con descuento tributario por retención exterior (Art. 254 ET).";
    } else {
      // Art. 242 ET: retención 15% sobre exceso de 1.090 UVT + descuento Art. 254-1 del 19% sobre exceso de 1.090 UVT
      const excessOver1090Cop = Math.max(
        0,
        netDividendAfterCorporateCop - zeroWithholdingThresholdCop,
      );
      const resident15Withholding = Math.round(
        excessOver1090Cop * DIVIDEND_RESIDENT_WITHHOLDING_RATE,
      );
      withholdingAtSourceCop = corporateTax35Cop + resident15Withholding;
      taxCredit19Art254_1Cop = Math.round(
        excessOver1090Cop * DIVIDEND_TAX_CREDIT_RATE,
      );
      finalIncomeTaxOnDividendCop = Math.max(
        0,
        marginalArt241TaxCop - taxCredit19Art254_1Cop,
      );
      summaryRuleLabel =
        "Ley 2277 (Art. 242 + 254-1 ET): integra tabla Art. 241 con descuento del 19% sobre el exceso de 1.090 UVT y retención anticipada del 15%.";
    }
  }

  const totalCombinedTaxCop =
    input.dividendOrigin === "exterior"
      ? finalIncomeTaxOnDividendCop + foreignTaxCreditAppliedCop
      : corporateTax35Cop + finalIncomeTaxOnDividendCop;

  const declarationBalanceCop =
    input.dividendOrigin === "exterior"
      ? finalIncomeTaxOnDividendCop
      : totalCombinedTaxCop - withholdingAtSourceCop;

  const netPocketDividendCop = Math.max(
    0,
    grossDividendCop - totalCombinedTaxCop,
  );
  const effectiveCombinedTaxRatePercent = Number(
    ((totalCombinedTaxCop / grossDividendCop) * 100).toFixed(2),
  );

  // Rendimiento proyectado a 12 meses del dividendo neto en cuenta EA líder vs CDT 360d
  const projected12mSavingsGainCop = Math.round(
    netPocketDividendCop *
      (savingsAccountEaPercent / 100) *
      (1 - SAVINGS_RETENTION_RATE),
  );
  const cdtReferenceEa = Math.max(savingsAccountEaPercent + 0.5, 10.0);
  const projected12mCdtGainCop = Math.round(
    netPocketDividendCop * (cdtReferenceEa / 100) * (1 - CDT_RETENTION_RATE),
  );

  return {
    taxYear: input.taxYear,
    uvtCop,
    recipientType: input.recipientType,
    dividendOrigin: input.dividendOrigin,
    grossDividendCop,
    grossDividendUvt,
    otherTaxableIncomeCop,
    corporateTax35Cop,
    netDividendAfterCorporateCop,
    netDividendAfterCorporateUvt,
    withholdingAtSourceCop,
    marginalArt241TaxCop,
    taxCredit19Art254_1Cop,
    foreignTaxCreditAppliedCop,
    finalIncomeTaxOnDividendCop,
    totalCombinedTaxCop,
    declarationBalanceCop,
    effectiveCombinedTaxRatePercent,
    netPocketDividendCop,
    zeroWithholdingThresholdCop,
    exceeds1090Uvt,
    savingsAccountEaPercent,
    projected12mSavingsGainCop,
    projected12mCdtGainCop,
    summaryRuleLabel,
  };
}
