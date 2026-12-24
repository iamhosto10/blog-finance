import { GMF_4X1000_RATE, SAVINGS_RETENTION_RATE } from "./cdtVsAccount";
import { DEFAULT_ETF_TRM_COP } from "./etfInvestmentHelpers";
import { DEFAULT_UVT_2026, EXEMPT_UVT_LIMIT } from "./gmf4x1000Helpers";

export type RemittanceChannelId =
  | "global66"
  | "wise"
  | "payoneer"
  | "traditional_bank";

export type RemittanceFrequency = "monthly" | "one_time";

export interface RemittanceChannelConfig {
  id: RemittanceChannelId;
  name: string;
  shortLabel: string;
  fxSpreadPercent: number;
  percentFee: number;
  fixedFeeUsd: number;
  incomingLocalBankFeeUsd: number;
  appliesGmfOnWithdrawal: boolean;
  settlementHint: string;
}

export interface RemittanceInput {
  grossUsdAmount: number;
  trmCop: number;
  frequency: RemittanceFrequency;
  applyGmf4x1000: boolean;
  use350UvtExemption: boolean;
  uvtValueCop?: number;
  savingsAccountEaPercent?: number;
  channels?: Partial<Record<RemittanceChannelId, Partial<RemittanceChannelConfig>>>;
}

export interface RemittancePreset {
  id: string;
  label: string;
  description: string;
  grossUsdAmount: number;
  frequency: RemittanceFrequency;
  applyGmf4x1000: boolean;
  use350UvtExemption: boolean;
}

export interface RemittanceChannelResult {
  id: RemittanceChannelId;
  name: string;
  shortLabel: string;
  settlementHint: string;
  fxSpreadPercent: number;
  percentFee: number;
  fixedFeeUsd: number;
  incomingLocalBankFeeUsd: number;
  effectiveTrmCop: number;
  grossCopAtTrm: number;
  fxSpreadLossCop: number;
  fixedAndWireFeeCop: number;
  percentFeeCop: number;
  gmf4x1000Cop: number;
  totalCostCop: number;
  allInCostPercent: number;
  netReceivedCop: number;
  annualNetCop: number;
  annualTotalCostCop: number;
  oneYearSavingsInterestCop: number;
}

export interface RemittanceComparisonResult {
  grossUsdAmount: number;
  trmCop: number;
  frequency: RemittanceFrequency;
  transfersPerYear: number;
  grossCopAtTrm: number;
  exemptCapCop: number;
  savingsAccountEaPercent: number;
  channels: RemittanceChannelResult[];
  winner: RemittanceChannelResult;
  traditionalBank: RemittanceChannelResult;
  savingsVsTraditionalPerTransferCop: number;
  annualSavingsVsTraditionalCop: number;
}

/**
 * Perfiles de referencia habituales en Colombia para recibir USD del exterior.
 * Los valores son editables en la interfaz para ajustar tarifas reales del usuario.
 */
export const DEFAULT_REMITTANCE_CHANNELS: readonly RemittanceChannelConfig[] = [
  {
    id: "global66",
    name: "Global66 / Billetera Multimoneda",
    shortLabel: "Global66",
    fxSpreadPercent: 0.7,
    percentFee: 0.0,
    fixedFeeUsd: 0,
    incomingLocalBankFeeUsd: 0,
    appliesGmfOnWithdrawal: true,
    settlementHint: "Acreditación rápida a cuenta local o gasto con tarjeta multimoneda",
  },
  {
    id: "wise",
    name: "Wise + Transferencia a Colombia",
    shortLabel: "Wise",
    fxSpreadPercent: 0.45,
    percentFee: 0.55,
    fixedFeeUsd: 3.5,
    incomingLocalBankFeeUsd: 0,
    appliesGmfOnWithdrawal: true,
    settlementHint: "Tipo de cambio cercano a TRM + comisión transparente por envío",
  },
  {
    id: "payoneer",
    name: "Payoneer / Plataforma Freelance",
    shortLabel: "Payoneer",
    fxSpreadPercent: 2.5,
    percentFee: 0.5,
    fixedFeeUsd: 1.5,
    incomingLocalBankFeeUsd: 0,
    appliesGmfOnWithdrawal: true,
    settlementHint: "Útil para marketplaces USD; spread cambiario moderado al retirar",
  },
  {
    id: "traditional_bank",
    name: "Giro SWIFT a Banco Tradicional",
    shortLabel: "Banco SWIFT",
    fxSpreadPercent: 3.8,
    percentFee: 0.0,
    fixedFeeUsd: 25,
    incomingLocalBankFeeUsd: 12,
    appliesGmfOnWithdrawal: true,
    settlementHint: "Spread bancario sobre TRM + comisión SWIFT / banco intermediario",
  },
] as const;

export const REMITTANCE_PRESETS: readonly RemittancePreset[] = [
  {
    id: "freelancer-2500",
    label: "Freelancer $2.500 USD/mes",
    description: "Desarrollador, diseñador o consultor remoto con cobro mensual.",
    grossUsdAmount: 2_500,
    frequency: "monthly",
    applyGmf4x1000: true,
    use350UvtExemption: true,
  },
  {
    id: "senior-5000",
    label: "Contrato Senior $5.000 USD/mes",
    description: "Ingreso mensual superior al tope de 350 UVT donde el 4x1000 empieza a pesar.",
    grossUsdAmount: 5_000,
    frequency: "monthly",
    applyGmf4x1000: true,
    use350UvtExemption: true,
  },
  {
    id: "proyecto-800",
    label: "Proyecto puntual $800 USD",
    description: "Cobro único de factura o consultoría internacional.",
    grossUsdAmount: 800,
    frequency: "one_time",
    applyGmf4x1000: true,
    use350UvtExemption: true,
  },
  {
    id: "remesa-400",
    label: "Remesa familiar $400 USD/mes",
    description: "Envío mensual recurrente dentro del tope exento de 350 UVT.",
    grossUsdAmount: 400,
    frequency: "monthly",
    applyGmf4x1000: true,
    use350UvtExemption: true,
  },
] as const;

function clampNonNegative(value: number, max = Number.MAX_SAFE_INTEGER): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(value, max);
}

function evaluateRemittanceChannel(params: {
  config: RemittanceChannelConfig;
  grossUsdAmount: number;
  trmCop: number;
  transfersPerYear: number;
  applyGmf4x1000: boolean;
  use350UvtExemption: boolean;
  exemptCapCop: number;
  savingsAccountEaPercent: number;
}): RemittanceChannelResult {
  const {
    config,
    grossUsdAmount,
    trmCop,
    transfersPerYear,
    applyGmf4x1000,
    use350UvtExemption,
    exemptCapCop,
    savingsAccountEaPercent,
  } = params;

  const spreadPct = clampNonNegative(config.fxSpreadPercent, 25);
  const percentFee = clampNonNegative(config.percentFee, 20);
  const fixedFeeUsd = clampNonNegative(config.fixedFeeUsd, grossUsdAmount);
  const incomingBankFeeUsd = clampNonNegative(
    config.incomingLocalBankFeeUsd,
    Math.max(0, grossUsdAmount - fixedFeeUsd),
  );

  // Al recibir USD y convertir a COP, un spread del X% reduce la tasa recibida frente a la TRM.
  const effectiveTrmCop = Math.max(1, trmCop * (1 - spreadPct / 100));
  const grossCopAtTrm = Math.round(grossUsdAmount * trmCop);

  const totalFixedFeesUsd = Math.min(
    grossUsdAmount,
    fixedFeeUsd + incomingBankFeeUsd,
  );
  const usdAfterFixedFees = Math.max(0, grossUsdAmount - totalFixedFeesUsd);
  const percentFeeUsd = usdAfterFixedFees * (percentFee / 100);
  const usdConverted = Math.max(0, usdAfterFixedFees - percentFeeUsd);

  const copBeforeGmf = Math.round(usdConverted * effectiveTrmCop);
  const fixedAndWireFeeCop = Math.round(totalFixedFeesUsd * trmCop);
  const percentFeeCop = Math.round(percentFeeUsd * trmCop);

  // La pérdida cambiaria se calcula sobre los USD efectivamente convertidos frente a TRM oficial.
  const fxSpreadLossCop = Math.max(
    0,
    Math.round(usdConverted * (trmCop - effectiveTrmCop)),
  );

  let gmf4x1000Cop = 0;
  if (applyGmf4x1000 && config.appliesGmfOnWithdrawal && copBeforeGmf > 0) {
    const taxableCop = use350UvtExemption
      ? Math.max(0, copBeforeGmf - exemptCapCop)
      : copBeforeGmf;
    gmf4x1000Cop = Math.round(taxableCop * GMF_4X1000_RATE);
  }

  const netReceivedCop = Math.max(0, copBeforeGmf - gmf4x1000Cop);
  const totalCostCop = Math.max(0, grossCopAtTrm - netReceivedCop);
  const allInCostPercent =
    grossCopAtTrm > 0 ? (totalCostCop / grossCopAtTrm) * 100 : 0;

  const annualNetCop = netReceivedCop * transfersPerYear;
  const annualTotalCostCop = totalCostCop * transfersPerYear;

  const eaDecimal = clampNonNegative(savingsAccountEaPercent, 50) / 100;
  const grossInterestOneYear = netReceivedCop * eaDecimal;
  const oneYearSavingsInterestCop = Math.round(
    grossInterestOneYear * (1 - SAVINGS_RETENTION_RATE),
  );

  return {
    id: config.id,
    name: config.name,
    shortLabel: config.shortLabel,
    settlementHint: config.settlementHint,
    fxSpreadPercent: spreadPct,
    percentFee,
    fixedFeeUsd,
    incomingLocalBankFeeUsd: incomingBankFeeUsd,
    effectiveTrmCop,
    grossCopAtTrm,
    fxSpreadLossCop,
    fixedAndWireFeeCop,
    percentFeeCop,
    gmf4x1000Cop,
    totalCostCop,
    allInCostPercent,
    netReceivedCop,
    annualNetCop,
    annualTotalCostCop,
    oneYearSavingsInterestCop,
  };
}

/**
 * Compara canales para recibir pagos internacionales o remesas en USD hacia Colombia,
 * midiendo spread sobre TRM, comisión fija/SWIFT, tarifa porcentual y 4x1000 (tope 350 UVT).
 */
export function compareFreelanceRemittances(
  input: RemittanceInput,
): RemittanceComparisonResult {
  const safeUsd = clampNonNegative(input.grossUsdAmount || 1_000, 1_000_000) || 100;
  const safeTrm =
    Number.isFinite(input.trmCop) && input.trmCop > 500
      ? input.trmCop
      : DEFAULT_ETF_TRM_COP;
  const safeUvt =
    input.uvtValueCop && Number.isFinite(input.uvtValueCop) && input.uvtValueCop > 0
      ? input.uvtValueCop
      : DEFAULT_UVT_2026;
  const exemptCapCop = EXEMPT_UVT_LIMIT * safeUvt;
  const transfersPerYear = input.frequency === "monthly" ? 12 : 1;
  const savingsAccountEaPercent =
    input.savingsAccountEaPercent &&
    Number.isFinite(input.savingsAccountEaPercent) &&
    input.savingsAccountEaPercent > 0
      ? input.savingsAccountEaPercent
      : 9.5;

  const evaluated = DEFAULT_REMITTANCE_CHANNELS.map((baseConfig) => {
    const override = input.channels?.[baseConfig.id];
    const merged: RemittanceChannelConfig = override
      ? { ...baseConfig, ...override }
      : baseConfig;
    return evaluateRemittanceChannel({
      config: merged,
      grossUsdAmount: safeUsd,
      trmCop: safeTrm,
      transfersPerYear,
      applyGmf4x1000: input.applyGmf4x1000,
      use350UvtExemption: input.use350UvtExemption,
      exemptCapCop,
      savingsAccountEaPercent,
    });
  });

  const sortedByNet = [...evaluated].sort(
    (a, b) => b.netReceivedCop - a.netReceivedCop,
  );
  const winner = sortedByNet[0];
  const traditionalBank =
    evaluated.find((item) => item.id === "traditional_bank") ??
    sortedByNet[sortedByNet.length - 1];

  const savingsVsTraditionalPerTransferCop = Math.max(
    0,
    winner.netReceivedCop - traditionalBank.netReceivedCop,
  );
  const annualSavingsVsTraditionalCop =
    savingsVsTraditionalPerTransferCop * transfersPerYear;

  return {
    grossUsdAmount: safeUsd,
    trmCop: safeTrm,
    frequency: input.frequency,
    transfersPerYear,
    grossCopAtTrm: Math.round(safeUsd * safeTrm),
    exemptCapCop,
    savingsAccountEaPercent,
    channels: evaluated,
    winner,
    traditionalBank,
    savingsVsTraditionalPerTransferCop,
    annualSavingsVsTraditionalCop,
  };
}
