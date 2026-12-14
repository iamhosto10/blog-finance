import { CDT_RETENTION_RATE, GMF_4X1000_RATE } from "./cdtVsAccount";
import type { ProfitabilityBankKey } from "./profitabilityCopy";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
  type RankedBankProjection,
} from "./profitabilityRanking";
import { calculatefinalAmountLulo } from "./utils";

export const DEFAULT_COLOMBIA_IPC_PERCENT = 5.2;
export const INFLATION_IPC_SCENARIOS_CO = [4.0, 5.2, 6.5, 8.0];
export const REAL_RETURN_HORIZONS_MONTHS = [6, 12, 24, 36, 60];

export type RealReturnVehicleId = "cuenta_remunerada" | "cdt" | "fic";

export interface RealReturnVehicleProjection {
  id: RealReturnVehicleId;
  title: string;
  subtitle: string;
  grossEaPercent: number;
  adminFeeEaPercent: number;
  retentionRatePercent: number;
  grossInterestCop: number;
  adminFeeCop: number;
  retentionCop: number;
  gmf4x1000Cop: number;
  nominalNetFinalCop: number;
  nominalNetGainCop: number;
  effectiveNetEaPercent: number;
  /** Poder adquisitivo del saldo neto final medido en pesos de hoy (ajustado por IPC). */
  purchasingPowerFinalCop: number;
  /** Ganancia o pérdida real en pesos de hoy frente al capital inicial. */
  realPurchasingPowerDeltaCop: number;
  /** Tasa real efectiva anual mediante la ecuación de Fisher: (1 + neta) / (1 + IPC) - 1. */
  realFisherEaPercent: number;
  beatsInflation: boolean;
}

export interface RealReturnComparisonInput {
  profitability: Partial<ProfitabilityRatesMap> | null | undefined;
  capitalCop: number;
  months: number;
  annualInflationPercent: number;
  cdtEaPercent: number;
  ficGrossEaPercent: number;
  ficAdminFeePercent?: number;
  bankKey?: ProfitabilityBankKey;
  applyGmf4x1000?: boolean;
}

export interface RealReturnComparisonResult {
  capitalCop: number;
  months: number;
  annualInflationPercent: number;
  inflationFactor: number;
  applyGmf4x1000: boolean;
  selectedBank: RankedBankProjection;
  availableBanks: RankedBankProjection[];
  vehicles: RealReturnVehicleProjection[];
  winner: RealReturnVehicleProjection;
  cashIdlePurchasingPowerCop: number;
  cashIdleRealLossCop: number;
  /** Tasa bruta mínima estimada en CDT (retención 4%) para empatar la inflación con este plazo y 4x1000. */
  breakevenGrossCdtEaForInflationPercent: number;
}

/**
 * Calcula la tasa real efectiva anual con la fórmula exacta de Fisher:
 * (1 + i_real) = (1 + i_nominal_neta) / (1 + pi_inflacion).
 */
export function computeFisherRealEaPercent(
  effectiveNetEaPercent: number,
  annualInflationPercent: number,
): number {
  const netDecimal = effectiveNetEaPercent / 100;
  const inflationDecimal = annualInflationPercent / 100;
  if (1 + inflationDecimal <= 0) return effectiveNetEaPercent;
  return ((1 + netDecimal) / (1 + inflationDecimal) - 1) * 100;
}

function buildVehicleProjection(params: {
  id: RealReturnVehicleId;
  title: string;
  subtitle: string;
  capitalCop: number;
  months: number;
  grossEaPercent: number;
  adminFeeEaPercent: number;
  retentionRatePercent: number;
  grossInterestCop: number;
  adminFeeCop: number;
  retentionCop: number;
  applyGmf4x1000: boolean;
  annualInflationPercent: number;
  inflationFactor: number;
}): RealReturnVehicleProjection {
  const beforeGmf = Math.max(
    0,
    params.capitalCop + params.grossInterestCop - params.adminFeeCop - params.retentionCop,
  );
  const gmf4x1000Cop = params.applyGmf4x1000
    ? Math.round(beforeGmf * GMF_4X1000_RATE)
    : 0;
  const nominalNetFinalCop = Math.max(0, beforeGmf - gmf4x1000Cop);
  const nominalNetGainCop = nominalNetFinalCop - params.capitalCop;

  const effectiveNetEaPercent =
    nominalNetFinalCop > 0
      ? (Math.pow(nominalNetFinalCop / params.capitalCop, 12 / params.months) - 1) * 100
      : -100;

  const purchasingPowerFinalCop = Math.round(nominalNetFinalCop / params.inflationFactor);
  const realPurchasingPowerDeltaCop = purchasingPowerFinalCop - params.capitalCop;
  const realFisherEaPercent = computeFisherRealEaPercent(
    effectiveNetEaPercent,
    params.annualInflationPercent,
  );

  return {
    id: params.id,
    title: params.title,
    subtitle: params.subtitle,
    grossEaPercent: params.grossEaPercent,
    adminFeeEaPercent: params.adminFeeEaPercent,
    retentionRatePercent: params.retentionRatePercent,
    grossInterestCop: params.grossInterestCop,
    adminFeeCop: params.adminFeeCop,
    retentionCop: params.retentionCop,
    gmf4x1000Cop,
    nominalNetFinalCop,
    nominalNetGainCop,
    effectiveNetEaPercent,
    purchasingPowerFinalCop,
    realPurchasingPowerDeltaCop,
    realFisherEaPercent,
    beatsInflation: realFisherEaPercent > 0.005,
  };
}

/**
 * Compara la rentabilidad real después de inflación (IPC Colombia), retención en la fuente,
 * comisión de administración (en FIC) y 4x1000 entre Cuenta Remunerada, CDT y FIC Conservador.
 */
export function compareRealReturnInstruments(
  input: RealReturnComparisonInput,
): RealReturnComparisonResult | null {
  const safeCapital =
    Number.isFinite(input.capitalCop) && input.capitalCop > 0
      ? Math.round(input.capitalCop)
      : 0;
  const safeMonths =
    Number.isFinite(input.months) && input.months > 0 ? Math.floor(input.months) : 0;
  const safeInflation =
    Number.isFinite(input.annualInflationPercent) && input.annualInflationPercent >= 0
      ? Math.min(input.annualInflationPercent, 40)
      : -1;
  const safeCdtEa =
    Number.isFinite(input.cdtEaPercent) && input.cdtEaPercent >= 0
      ? Math.min(input.cdtEaPercent, 40)
      : -1;
  const safeFicGrossEa =
    Number.isFinite(input.ficGrossEaPercent) && input.ficGrossEaPercent >= 0
      ? Math.min(input.ficGrossEaPercent, 40)
      : -1;
  const safeFicFee =
    Number.isFinite(input.ficAdminFeePercent) && (input.ficAdminFeePercent ?? 0) >= 0
      ? Math.min(input.ficAdminFeePercent ?? 1.2, 10)
      : 1.2;

  if (
    safeCapital <= 0 ||
    safeMonths <= 0 ||
    safeInflation < 0 ||
    safeCdtEa < 0 ||
    safeFicGrossEa < 0
  ) {
    return null;
  }

  const applyGmf4x1000 = Boolean(input.applyGmf4x1000);
  const availableBanks = rankProfitabilityBanks({
    profitability: input.profitability,
    capitalCop: safeCapital,
    months: safeMonths,
    applyGmf4x1000,
  });
  if (availableBanks.length === 0) return null;

  const selectedBank =
    (input.bankKey
      ? availableBanks.find((bank) => bank.key === input.bankKey)
      : undefined) ?? availableBanks[0];

  const inflationFactor = Math.pow(1 + safeInflation / 100, safeMonths / 12);

  // 1. Cuenta Remunerada (usando el cálculo de retención diaria UVT de Sanity)
  const cuentaVehicle = buildVehicleProjection({
    id: "cuenta_remunerada",
    title: `Cuenta Remunerada · ${selectedBank.label}`,
    subtitle: `${selectedBank.topRateLabel} · Liquidez diaria · Retefuente 7% sobre umbral UVT`,
    capitalCop: safeCapital,
    months: safeMonths,
    grossEaPercent: Number((selectedBank.topRateDecimal * 100).toFixed(2)),
    adminFeeEaPercent: 0,
    retentionRatePercent: 7,
    grossInterestCop: selectedBank.grossInterestCop,
    adminFeeCop: 0,
    retentionCop: selectedBank.retentionCop,
    applyGmf4x1000,
    annualInflationPercent: safeInflation,
    inflationFactor,
  });

  // 2. CDT Bancario (retención 4% sobre rendimientos)
  const cdtGrossFinal = safeCapital * Math.pow(1 + safeCdtEa / 100, safeMonths / 12);
  const cdtGrossInterestCop = Math.max(0, Math.round(cdtGrossFinal - safeCapital));
  const cdtRetentionCop = Math.round(cdtGrossInterestCop * CDT_RETENTION_RATE);
  const cdtVehicle = buildVehicleProjection({
    id: "cdt",
    title: "CDT Bancario",
    subtitle: `${safeCdtEa.toFixed(2)}% EA · Plazo fijo · Retefuente 4%`,
    capitalCop: safeCapital,
    months: safeMonths,
    grossEaPercent: safeCdtEa,
    adminFeeEaPercent: 0,
    retentionRatePercent: 4,
    grossInterestCop: cdtGrossInterestCop,
    adminFeeCop: 0,
    retentionCop: cdtRetentionCop,
    applyGmf4x1000,
    annualInflationPercent: safeInflation,
    inflationFactor,
  });

  // 3. FIC Conservador (comisión anual descontada de la rentabilidad + retención 7% sobre ganancia neta de comisión)
  const ficGrossFinal = safeCapital * Math.pow(1 + safeFicGrossEa / 100, safeMonths / 12);
  const ficGrossInterestCop = Math.max(0, Math.round(ficGrossFinal - safeCapital));
  const ficEffectiveAfterFeePercent = Math.max(0, safeFicGrossEa - safeFicFee);
  const ficAfterFeeFinal =
    safeCapital * Math.pow(1 + ficEffectiveAfterFeePercent / 100, safeMonths / 12);
  const ficAdminFeeCop = Math.max(0, Math.round(ficGrossFinal - ficAfterFeeFinal));
  const ficGainAfterFee = Math.max(0, ficGrossInterestCop - ficAdminFeeCop);
  const ficCalc = calculatefinalAmountLulo(ficEffectiveAfterFeePercent, safeMonths, safeCapital);
  const ficRetentionCop = ficCalc
    ? Math.max(0, Math.min(ficGainAfterFee, ficCalc.retencion))
    : Math.round(ficGainAfterFee * 0.07);

  const ficVehicle = buildVehicleProjection({
    id: "fic",
    title: "FIC Conservador",
    subtitle: `${safeFicGrossEa.toFixed(2)}% EA bruta · Comisión ${safeFicFee.toFixed(2)}% · Retefuente 7%`,
    capitalCop: safeCapital,
    months: safeMonths,
    grossEaPercent: safeFicGrossEa,
    adminFeeEaPercent: safeFicFee,
    retentionRatePercent: 7,
    grossInterestCop: ficGrossInterestCop,
    adminFeeCop: ficAdminFeeCop,
    retentionCop: ficRetentionCop,
    applyGmf4x1000,
    annualInflationPercent: safeInflation,
    inflationFactor,
  });

  const vehicles = [cuentaVehicle, cdtVehicle, ficVehicle];
  const winner = [...vehicles].sort(
    (a, b) => b.realPurchasingPowerDeltaCop - a.realPurchasingPowerDeltaCop,
  )[0];

  const cashIdlePurchasingPowerCop = Math.round(safeCapital / inflationFactor);
  const cashIdleRealLossCop = safeCapital - cashIdlePurchasingPowerCop;

  const targetNominalFactorForInflation = applyGmf4x1000
    ? inflationFactor / (1 - GMF_4X1000_RATE)
    : inflationFactor;
  const requiredGrossGainFactor = Math.max(
    0,
    (targetNominalFactorForInflation - 1) / (1 - CDT_RETENTION_RATE),
  );
  const breakevenGrossCdtEaForInflationPercent =
    (Math.pow(1 + requiredGrossGainFactor, 12 / safeMonths) - 1) * 100;

  return {
    capitalCop: safeCapital,
    months: safeMonths,
    annualInflationPercent: safeInflation,
    inflationFactor,
    applyGmf4x1000,
    selectedBank,
    availableBanks,
    vehicles,
    winner,
    cashIdlePurchasingPowerCop,
    cashIdleRealLossCop,
    breakevenGrossCdtEaForInflationPercent,
  };
}
