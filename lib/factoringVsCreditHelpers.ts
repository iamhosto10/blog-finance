import { GMF_4X1000_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";

export interface FactoringVsCreditInput {
  invoiceAmountCop: number;
  daysToMaturity: number;
  factoringMonthlyRatePercent: number;
  factoringAdvancePercent: number;
  factoringFeePercent: number;
  includeIvaOnFactoringFee: boolean;
  includeGmf: boolean;
  rotativoEaPercent: number;
  rotativoMonthlyAdminCop: number;
  savingsAccountEaPercent?: number;
  commercialOpportunityPercent?: number;
}

export interface FactoringVsCreditPreset {
  id: string;
  label: string;
  description: string;
  invoiceAmountCop: number;
  daysToMaturity: number;
  factoringMonthlyRatePercent: number;
  factoringAdvancePercent: number;
  factoringFeePercent: number;
  includeIvaOnFactoringFee: boolean;
  includeGmf: boolean;
  rotativoEaPercent: number;
  rotativoMonthlyAdminCop: number;
  commercialOpportunityPercent: number;
}

export interface FactoringTermComparisonRow {
  days: number;
  factoringCostCop: number;
  factoringEaPercent: number;
  rotativoCostCop: number;
  rotativoEaPercent: number;
  ownCashCostCop: number;
  cheaperDebtOption: "factoring" | "rotativo" | "tie";
}

export interface FactoringVsCreditResult {
  invoiceAmountCop: number;
  daysToMaturity: number;
  factoringMonthlyRatePercent: number;
  factoringAdvancePercent: number;
  factoringFeePercent: number;
  includeIvaOnFactoringFee: boolean;
  includeGmf: boolean;
  rotativoEaPercent: number;
  rotativoMonthlyAdminCop: number;
  savingsAccountEaPercent: number;
  commercialOpportunityPercent: number;
  advanceGrossCop: number;
  reserveHeldCop: number;
  factoringDiscountCop: number;
  factoringOperativeFeeCop: number;
  factoringFeeIvaCop: number;
  factoringGmfCop: number;
  factoringNetCashTodayCop: number;
  factoringTotalCostCop: number;
  factoringEffectiveEaPercent: number;
  rotativoInterestCop: number;
  rotativoAdminTotalCop: number;
  rotativoGmfCop: number;
  rotativoTotalCostCop: number;
  rotativoEffectiveEaPercent: number;
  ownCashNetOpportunityCostCop: number;
  ownCashGmfCop: number;
  ownCashTotalEconomicCostCop: number;
  winnerDebtOption: "factoring" | "rotativo" | "tie";
  savingsBetweenDebtOptionsCop: number;
  breakevenFactoringMonthlyRatePercent: number | null;
  commercialGrossGainCop: number;
  commercialNetBenefitCop: number;
  termComparison: FactoringTermComparisonRow[];
}

export const IVA_RATE = 0.19;

export const FACTORING_VS_CREDIT_PRESETS: readonly FactoringVsCreditPreset[] = [
  {
    id: "pyme-factura-50m-60d",
    label: "Factura PYME $50M (60 días)",
    description:
      "Factura B2B a 60 días con anticipo del 85%, descuento del 1,8% MV y comisión de 0,6% frente a crédito rotativo al 22,5% EA.",
    invoiceAmountCop: 50_000_000,
    daysToMaturity: 60,
    factoringMonthlyRatePercent: 1.8,
    factoringAdvancePercent: 85,
    factoringFeePercent: 0.6,
    includeIvaOnFactoringFee: true,
    includeGmf: true,
    rotativoEaPercent: 22.5,
    rotativoMonthlyAdminCop: 35_000,
    commercialOpportunityPercent: 3.5,
  },
  {
    id: "proveedor-30d-agil",
    label: "Factura $30M a 30 días (pronto pago)",
    description:
      "Liquidez rápida a 30 días para aprovechar un descuento por pronto pago del 4,5% con proveedores.",
    invoiceAmountCop: 30_000_000,
    daysToMaturity: 30,
    factoringMonthlyRatePercent: 1.5,
    factoringAdvancePercent: 90,
    factoringFeePercent: 0.4,
    includeIvaOnFactoringFee: true,
    includeGmf: true,
    rotativoEaPercent: 23.0,
    rotativoMonthlyAdminCop: 28_000,
    commercialOpportunityPercent: 4.5,
  },
  {
    id: "corporativo-120m-90d",
    label: "Factura $120M a 90 días (gran pagador)",
    description:
      "Pagador AAA con tasa preferencial de factoring (1,15% MV, 90% anticipo) frente a rotativo empresarial al 22% EA.",
    invoiceAmountCop: 120_000_000,
    daysToMaturity: 90,
    factoringMonthlyRatePercent: 1.15,
    factoringAdvancePercent: 90,
    factoringFeePercent: 0.25,
    includeIvaOnFactoringFee: true,
    includeGmf: true,
    rotativoEaPercent: 22.0,
    rotativoMonthlyAdminCop: 45_000,
    commercialOpportunityPercent: 5.0,
  },
  {
    id: "factoring-caro-vs-rotativo",
    label: "Factoring costoso (2,4% MV + 1% comisión)",
    description:
      "Caso típico donde las comisiones fijas y el IVA sobre la comisión encarecen la TEA real del factoring frente al rotativo.",
    invoiceAmountCop: 25_000_000,
    daysToMaturity: 45,
    factoringMonthlyRatePercent: 2.4,
    factoringAdvancePercent: 80,
    factoringFeePercent: 1.0,
    includeIvaOnFactoringFee: true,
    includeGmf: true,
    rotativoEaPercent: 21.5,
    rotativoMonthlyAdminCop: 30_000,
    commercialOpportunityPercent: 2.5,
  },
];

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function computeSingleScenario(
  invoiceAmountCop: number,
  daysToMaturity: number,
  factoringMonthlyRatePercent: number,
  factoringAdvancePercent: number,
  factoringFeePercent: number,
  includeIvaOnFactoringFee: boolean,
  includeGmf: boolean,
  rotativoEaPercent: number,
  rotativoMonthlyAdminCop: number,
  savingsAccountEaPercent: number,
) {
  const months = daysToMaturity / 30;
  const years = daysToMaturity / 365;

  const advanceGrossCop = invoiceAmountCop * (factoringAdvancePercent / 100);
  const reserveHeldCop = Math.max(0, invoiceAmountCop - advanceGrossCop);

  const monthlyRate = factoringMonthlyRatePercent / 100;
  const factoringDiscountCop =
    advanceGrossCop * (Math.pow(1 + monthlyRate, months) - 1);
  const factoringOperativeFeeCop =
    invoiceAmountCop * (factoringFeePercent / 100);
  const factoringFeeIvaCop = includeIvaOnFactoringFee
    ? factoringOperativeFeeCop * IVA_RATE
    : 0;

  const preGmfNetDisbursedCop = Math.max(
    0,
    advanceGrossCop -
      factoringDiscountCop -
      factoringOperativeFeeCop -
      factoringFeeIvaCop,
  );
  const factoringGmfCop = includeGmf
    ? preGmfNetDisbursedCop * GMF_4X1000_RATE
    : 0;
  const factoringNetCashTodayCop = Math.max(
    0,
    preGmfNetDisbursedCop - factoringGmfCop,
  );
  const factoringTotalCostCop =
    factoringDiscountCop +
    factoringOperativeFeeCop +
    factoringFeeIvaCop +
    factoringGmfCop;

  const factoringEffectiveEaPercent =
    factoringNetCashTodayCop > 0
      ? (Math.pow(
          1 + factoringTotalCostCop / factoringNetCashTodayCop,
          1 / years,
        ) -
          1) *
        100
      : 0;

  // Crédito rotativo por exactamente el mismo efectivo neto recibido hoy
  const principalCop = factoringNetCashTodayCop;
  const rotativoRate = rotativoEaPercent / 100;
  const rotativoInterestCop =
    principalCop * (Math.pow(1 + rotativoRate, years) - 1);
  const rotativoAdminTotalCop = rotativoMonthlyAdminCop * months;
  const rotativoGmfCop = includeGmf ? principalCop * GMF_4X1000_RATE : 0;
  const rotativoTotalCostCop =
    rotativoInterestCop + rotativoAdminTotalCop + rotativoGmfCop;
  const rotativoEffectiveEaPercent =
    principalCop > 0
      ? (Math.pow(1 + rotativoTotalCostCop / principalCop, 1 / years) - 1) * 100
      : 0;

  // Reserva líquida propia en cuenta remunerada EA líder (tras retención 7%)
  const ownCashGrossReturnCop =
    principalCop * (Math.pow(1 + savingsAccountEaPercent / 100, years) - 1);
  const ownCashNetOpportunityCostCop =
    ownCashGrossReturnCop * (1 - SAVINGS_RETENTION_RATE);
  const ownCashGmfCop = includeGmf ? principalCop * GMF_4X1000_RATE : 0;
  const ownCashTotalEconomicCostCop =
    ownCashNetOpportunityCostCop + ownCashGmfCop;

  const diff = factoringTotalCostCop - rotativoTotalCostCop;
  const winnerDebtOption: "factoring" | "rotativo" | "tie" =
    Math.abs(diff) < 1_000
      ? "tie"
      : diff < 0
        ? "factoring"
        : "rotativo";

  return {
    advanceGrossCop,
    reserveHeldCop,
    factoringDiscountCop,
    factoringOperativeFeeCop,
    factoringFeeIvaCop,
    factoringGmfCop,
    factoringNetCashTodayCop,
    factoringTotalCostCop,
    factoringEffectiveEaPercent,
    rotativoInterestCop,
    rotativoAdminTotalCop,
    rotativoGmfCop,
    rotativoTotalCostCop,
    rotativoEffectiveEaPercent,
    ownCashNetOpportunityCostCop,
    ownCashGmfCop,
    ownCashTotalEconomicCostCop,
    winnerDebtOption,
    savingsBetweenDebtOptionsCop: Math.abs(diff),
  };
}

/**
 * Compara el costo financiero efectivo del factoring de facturas electrónicas
 * frente a un crédito rotativo empresarial y al uso de reserva líquida propia en cuenta EA.
 */
export function compareFactoringVsCredit(
  input: FactoringVsCreditInput,
): FactoringVsCreditResult {
  const invoiceAmountCop = Math.max(100_000, Number(input.invoiceAmountCop) || 0);
  const daysToMaturity = Math.round(clamp(input.daysToMaturity, 7, 365));
  const factoringMonthlyRatePercent = clamp(
    input.factoringMonthlyRatePercent,
    0,
    15,
  );
  const factoringAdvancePercent = clamp(input.factoringAdvancePercent, 50, 100);
  const factoringFeePercent = clamp(input.factoringFeePercent, 0, 10);
  const includeIvaOnFactoringFee = Boolean(input.includeIvaOnFactoringFee);
  const includeGmf = Boolean(input.includeGmf);
  const rotativoEaPercent = clamp(input.rotativoEaPercent, 0, 80);
  const rotativoMonthlyAdminCop = Math.max(
    0,
    Number(input.rotativoMonthlyAdminCop) || 0,
  );
  const savingsAccountEaPercent = clamp(
    input.savingsAccountEaPercent ?? 9.5,
    0,
    30,
  );
  const commercialOpportunityPercent = clamp(
    input.commercialOpportunityPercent ?? 0,
    0,
    50,
  );

  const base = computeSingleScenario(
    invoiceAmountCop,
    daysToMaturity,
    factoringMonthlyRatePercent,
    factoringAdvancePercent,
    factoringFeePercent,
    includeIvaOnFactoringFee,
    includeGmf,
    rotativoEaPercent,
    rotativoMonthlyAdminCop,
    savingsAccountEaPercent,
  );

  // Punto de equilibrio: tasa mensual MV de factoring que iguala el costo del rotativo
  const atZeroRate = computeSingleScenario(
    invoiceAmountCop,
    daysToMaturity,
    0,
    factoringAdvancePercent,
    factoringFeePercent,
    includeIvaOnFactoringFee,
    includeGmf,
    rotativoEaPercent,
    rotativoMonthlyAdminCop,
    savingsAccountEaPercent,
  );

  let breakevenFactoringMonthlyRatePercent: number | null = null;
  if (atZeroRate.factoringTotalCostCop <= atZeroRate.rotativoTotalCostCop) {
    let low = 0;
    let high = 15;
    for (let i = 0; i < 40; i += 1) {
      const mid = (low + high) / 2;
      const probe = computeSingleScenario(
        invoiceAmountCop,
        daysToMaturity,
        mid,
        factoringAdvancePercent,
        factoringFeePercent,
        includeIvaOnFactoringFee,
        includeGmf,
        rotativoEaPercent,
        rotativoMonthlyAdminCop,
        savingsAccountEaPercent,
      );
      if (probe.factoringTotalCostCop > probe.rotativoTotalCostCop) {
        high = mid;
      } else {
        low = mid;
      }
    }
    breakevenFactoringMonthlyRatePercent = (low + high) / 2;
  }

  const commercialGrossGainCop =
    base.factoringNetCashTodayCop * (commercialOpportunityPercent / 100);
  const bestDebtOptionCostCop = Math.min(
    base.factoringTotalCostCop,
    base.rotativoTotalCostCop,
  );
  const commercialNetBenefitCop = commercialGrossGainCop - bestDebtOptionCostCop;

  const termDays = Array.from(new Set([30, 60, 90, 120])).sort(
    (a, b) => a - b,
  );
  const termComparison: FactoringTermComparisonRow[] = termDays.map((days) => {
    const row = computeSingleScenario(
      invoiceAmountCop,
      days,
      factoringMonthlyRatePercent,
      factoringAdvancePercent,
      factoringFeePercent,
      includeIvaOnFactoringFee,
      includeGmf,
      rotativoEaPercent,
      rotativoMonthlyAdminCop,
      savingsAccountEaPercent,
    );
    return {
      days,
      factoringCostCop: Math.round(row.factoringTotalCostCop),
      factoringEaPercent: row.factoringEffectiveEaPercent,
      rotativoCostCop: Math.round(row.rotativoTotalCostCop),
      rotativoEaPercent: row.rotativoEffectiveEaPercent,
      ownCashCostCop: Math.round(row.ownCashTotalEconomicCostCop),
      cheaperDebtOption: row.winnerDebtOption,
    };
  });

  return {
    invoiceAmountCop: Math.round(invoiceAmountCop),
    daysToMaturity,
    factoringMonthlyRatePercent,
    factoringAdvancePercent,
    factoringFeePercent,
    includeIvaOnFactoringFee,
    includeGmf,
    rotativoEaPercent,
    rotativoMonthlyAdminCop: Math.round(rotativoMonthlyAdminCop),
    savingsAccountEaPercent,
    commercialOpportunityPercent,
    advanceGrossCop: Math.round(base.advanceGrossCop),
    reserveHeldCop: Math.round(base.reserveHeldCop),
    factoringDiscountCop: Math.round(base.factoringDiscountCop),
    factoringOperativeFeeCop: Math.round(base.factoringOperativeFeeCop),
    factoringFeeIvaCop: Math.round(base.factoringFeeIvaCop),
    factoringGmfCop: Math.round(base.factoringGmfCop),
    factoringNetCashTodayCop: Math.round(base.factoringNetCashTodayCop),
    factoringTotalCostCop: Math.round(base.factoringTotalCostCop),
    factoringEffectiveEaPercent: base.factoringEffectiveEaPercent,
    rotativoInterestCop: Math.round(base.rotativoInterestCop),
    rotativoAdminTotalCop: Math.round(base.rotativoAdminTotalCop),
    rotativoGmfCop: Math.round(base.rotativoGmfCop),
    rotativoTotalCostCop: Math.round(base.rotativoTotalCostCop),
    rotativoEffectiveEaPercent: base.rotativoEffectiveEaPercent,
    ownCashNetOpportunityCostCop: Math.round(base.ownCashNetOpportunityCostCop),
    ownCashGmfCop: Math.round(base.ownCashGmfCop),
    ownCashTotalEconomicCostCop: Math.round(base.ownCashTotalEconomicCostCop),
    winnerDebtOption: base.winnerDebtOption,
    savingsBetweenDebtOptionsCop: Math.round(base.savingsBetweenDebtOptionsCop),
    breakevenFactoringMonthlyRatePercent,
    commercialGrossGainCop: Math.round(commercialGrossGainCop),
    commercialNetBenefitCop: Math.round(commercialNetBenefitCop),
    termComparison,
  };
}
