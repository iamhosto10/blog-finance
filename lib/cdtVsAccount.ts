import { formatEaPercent, type ProfitabilityBankKey } from "./profitabilityCopy";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
  type RankedBankProjection,
} from "./profitabilityRanking";

export const CDT_RETENTION_RATE = 0.04;
export const SAVINGS_RETENTION_RATE = 0.07;
export const GMF_4X1000_RATE = 0.004;

export interface CdtVsAccountInput {
  profitability: Partial<ProfitabilityRatesMap> | null | undefined;
  capitalCop: number;
  months: number;
  cdtEaPercent: number;
  bankKey?: ProfitabilityBankKey;
  applyAccountGmf4x1000?: boolean;
  applyCdtGmf4x1000?: boolean;
}

export interface CdtProjection {
  eaPercent: number;
  eaLabel: string;
  grossInterestCop: number;
  retentionCop: number;
  gmf4x1000Cop: number;
  netGainCop: number;
  netFinalCop: number;
  annualizedNetYieldPercent: number;
}

export interface CdtVsAccountComparison {
  capitalCop: number;
  months: number;
  selectedBank: RankedBankProjection;
  availableBanks: RankedBankProjection[];
  cdt: CdtProjection;
  winner: "account" | "cdt" | "tie";
  differenceCop: number;
  breakevenCdtEaPercent: number;
}

export function compareCdtVsAccount(
  options: CdtVsAccountInput,
): CdtVsAccountComparison | null {
  const {
    profitability,
    capitalCop,
    months,
    cdtEaPercent,
    bankKey,
    applyAccountGmf4x1000 = false,
    applyCdtGmf4x1000 = false,
  } = options;

  const safeCapital = Number.isFinite(capitalCop) && capitalCop > 0 ? capitalCop : 0;
  const safeMonths = Number.isFinite(months) && months > 0 ? Math.floor(months) : 0;
  const safeCdtEaPercent =
    Number.isFinite(cdtEaPercent) && cdtEaPercent >= 0 ? cdtEaPercent : 0;

  if (safeCapital <= 0 || safeMonths <= 0) return null;

  const availableBanks = rankProfitabilityBanks({
    profitability,
    capitalCop: safeCapital,
    months: safeMonths,
    applyGmf4x1000: applyAccountGmf4x1000,
  });

  if (availableBanks.length === 0) return null;

  const selectedBank =
    (bankKey ? availableBanks.find((bank) => bank.key === bankKey) : undefined) ??
    availableBanks[0];

  const cdtEaDecimal = safeCdtEaPercent / 100;
  const cdtGrossFinal = safeCapital * Math.pow(1 + cdtEaDecimal, safeMonths / 12);
  const cdtGrossInterestCop = Math.max(0, Math.round(cdtGrossFinal - safeCapital));
  const cdtRetentionCop = Math.round(cdtGrossInterestCop * CDT_RETENTION_RATE);
  const cdtBeforeGmf = safeCapital + cdtGrossInterestCop - cdtRetentionCop;
  const cdtGmf4x1000Cop = applyCdtGmf4x1000
    ? Math.round(cdtBeforeGmf * GMF_4X1000_RATE)
    : 0;
  const cdtNetFinalCop = Math.max(0, cdtBeforeGmf - cdtGmf4x1000Cop);
  const cdtNetGainCop = cdtNetFinalCop - safeCapital;
  const cdtAnnualizedNetYieldPercent =
    cdtNetFinalCop > 0
      ? (Math.pow(cdtNetFinalCop / safeCapital, 12 / safeMonths) - 1) * 100
      : 0;

  const targetBeforeCdtGmf = applyCdtGmf4x1000
    ? selectedBank.netFinalCop / (1 - GMF_4X1000_RATE)
    : selectedBank.netFinalCop;
  const grossGainNeededForTie = Math.max(
    0,
    (targetBeforeCdtGmf - safeCapital) / (1 - CDT_RETENTION_RATE),
  );
  const breakevenCdtEaPercent =
    (Math.pow(1 + grossGainNeededForTie / safeCapital, 12 / safeMonths) - 1) * 100;

  const diff = selectedBank.netGainCop - cdtNetGainCop;
  let winner: "account" | "cdt" | "tie" = "tie";
  if (diff > 0) winner = "account";
  else if (diff < 0) winner = "cdt";

  return {
    capitalCop: safeCapital,
    months: safeMonths,
    selectedBank,
    availableBanks,
    cdt: {
      eaPercent: safeCdtEaPercent,
      eaLabel: formatEaPercent(cdtEaDecimal),
      grossInterestCop: cdtGrossInterestCop,
      retentionCop: cdtRetentionCop,
      gmf4x1000Cop: cdtGmf4x1000Cop,
      netGainCop: cdtNetGainCop,
      netFinalCop: cdtNetFinalCop,
      annualizedNetYieldPercent: cdtAnnualizedNetYieldPercent,
    },
    winner,
    differenceCop: Math.abs(diff),
    breakevenCdtEaPercent,
  };
}
