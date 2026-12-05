export type UsdSpreadProfileId = "traditional_card" | "no_fee_card" | "dcc_cop";

export interface UsdPaymentPreset {
  id: string;
  label: string;
  usdAmount: number;
  isRecurringMonthly: boolean;
}

export interface UsdSpreadProfile {
  id: UsdSpreadProfileId;
  label: string;
  bankSpreadPercent: number;
  intlFeePercent: number;
  description: string;
}

export interface UsdPurchaseComparisonInput {
  usdAmount: number;
  trmCop: number;
  bankSpreadPercent: number;
  intlFeePercent: number;
  multicurrencySpreadPercent?: number;
  multicurrencyFeePercent?: number;
  monthlyRecurring?: boolean;
}

export interface UsdMethodBreakdown {
  effectiveTrmCop: number;
  subtotalCop: number;
  feeCop: number;
  totalCop: number;
  extraCostCop: number;
  extraPercent: number;
}

export interface UsdPurchaseComparisonResult {
  usdAmount: number;
  trmCop: number;
  trmBaseCop: number;
  monthlyRecurring: boolean;
  traditionalCard: UsdMethodBreakdown;
  multicurrencyOption: UsdMethodBreakdown;
  savingsPerPurchaseCop: number;
  annualSavingsCop: number;
  winner: "multicurrency" | "card" | "tie";
}

export const USD_PAYMENT_PRESETS: readonly UsdPaymentPreset[] = [
  {
    id: "suscripcion",
    label: "Suscripción $20 USD/mes",
    usdAmount: 20,
    isRecurringMonthly: true,
  },
  {
    id: "compra_online",
    label: "Compra online $150 USD",
    usdAmount: 150,
    isRecurringMonthly: false,
  },
  {
    id: "viaje",
    label: "Tiquete / Hotel $600 USD",
    usdAmount: 600,
    isRecurringMonthly: false,
  },
  {
    id: "software_remesa",
    label: "Software / Remesa $1.200 USD",
    usdAmount: 1200,
    isRecurringMonthly: false,
  },
];

export const USD_SPREAD_PROFILES: readonly UsdSpreadProfile[] = [
  {
    id: "traditional_card",
    label: "Tarjeta tradicional",
    bankSpreadPercent: 2.5,
    intlFeePercent: 1.5,
    description:
      "Tasa bancaria promedio sobre la TRM (~2,5%) más comisión por compra internacional (~1,5%).",
  },
  {
    id: "no_fee_card",
    label: "Sin comisión intl.",
    bankSpreadPercent: 2.0,
    intlFeePercent: 0,
    description:
      "Tarjetas sin recargo internacional explícito, pero con margen cambiario bancario (~2,0% sobre TRM).",
  },
  {
    id: "dcc_cop",
    label: "DCC (Pagar en COP)",
    bankSpreadPercent: 6.0,
    intlFeePercent: 0,
    description:
      "Aceptar la conversión automática a pesos (DCC) en datáfonos o sitios del exterior suele costar entre 4% y 8% extra.",
  },
];

function clampPercent(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(value, 25);
}

function buildMethodBreakdown(
  usdAmount: number,
  trmCop: number,
  trmBaseCop: number,
  spreadPercent: number,
  feePercent: number,
): UsdMethodBreakdown {
  const safeSpread = clampPercent(spreadPercent);
  const safeFee = clampPercent(feePercent);
  const quotedRate = trmCop * (1 + safeSpread / 100);
  const subtotalCop = Math.round(usdAmount * quotedRate);
  const feeCop = Math.round(subtotalCop * (safeFee / 100));
  const totalCop = subtotalCop + feeCop;
  const extraCostCop = totalCop - trmBaseCop;
  const extraPercent = trmBaseCop > 0 ? (extraCostCop / trmBaseCop) * 100 : 0;
  const effectiveTrmCop = usdAmount > 0 ? totalCop / usdAmount : trmCop;

  return {
    effectiveTrmCop,
    subtotalCop,
    feeCop,
    totalCop,
    extraCostCop,
    extraPercent,
  };
}

/**
 * Compara el costo real en COP de pagar una compra o suscripción en USD con una tarjeta
 * colombiana tradicional (TRM + spread bancario + comisión internacional) frente a una
 * alternativa multimoneda de menor spread.
 */
export function compareUsdPurchaseCosts(
  input: UsdPurchaseComparisonInput,
): UsdPurchaseComparisonResult | null {
  const safeUsd =
    Number.isFinite(input.usdAmount) && input.usdAmount > 0
      ? input.usdAmount
      : 0;
  const safeTrm =
    Number.isFinite(input.trmCop) && input.trmCop > 0 ? input.trmCop : 0;

  if (safeUsd <= 0 || safeTrm <= 0) return null;

  const trmBaseCop = Math.round(safeUsd * safeTrm);
  const traditionalCard = buildMethodBreakdown(
    safeUsd,
    safeTrm,
    trmBaseCop,
    input.bankSpreadPercent,
    input.intlFeePercent,
  );
  const multicurrencyOption = buildMethodBreakdown(
    safeUsd,
    safeTrm,
    trmBaseCop,
    input.multicurrencySpreadPercent ?? 0.7,
    input.multicurrencyFeePercent ?? 0,
  );

  const rawSavings = traditionalCard.totalCop - multicurrencyOption.totalCop;
  const monthlyRecurring = Boolean(input.monthlyRecurring);
  const winner =
    rawSavings > 0 ? "multicurrency" : rawSavings < 0 ? "card" : "tie";

  return {
    usdAmount: safeUsd,
    trmCop: safeTrm,
    trmBaseCop,
    monthlyRecurring,
    traditionalCard,
    multicurrencyOption,
    savingsPerPurchaseCop: Math.abs(rawSavings),
    annualSavingsCop: monthlyRecurring
      ? Math.abs(rawSavings) * 12
      : Math.abs(rawSavings),
    winner,
  };
}
