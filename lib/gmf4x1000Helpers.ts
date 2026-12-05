import { GMF_4X1000_RATE } from "./cdtVsAccount";

export const EXEMPT_UVT_LIMIT = 350;
export const DEFAULT_UVT_2026 = 52_374; // DIAN Resolución 000238 (UVT 2026)

export interface UvtPreset {
  year: number;
  valueCop: number;
  label: string;
}

export const UVT_PRESETS: UvtPreset[] = [
  { year: 2026, valueCop: DEFAULT_UVT_2026, label: "UVT 2026 ($52.374)" },
  { year: 2025, valueCop: 49_799, label: "UVT 2025 ($49.799)" },
];

export interface GmfExemptionInput {
  monthlyMovementsCop: number;
  uvtValueCop?: number;
  isMarkedExempt?: boolean;
}

export interface GmfExemptionResult {
  monthlyMovementsCop: number;
  uvtValueCop: number;
  isMarkedExempt: boolean;
  exemptCapCop: number;
  exemptAmountUsedCop: number;
  taxableAmountCop: number;
  gmfToPayMonthlyCop: number;
  gmfToPayAnnualCop: number;
  gmfWithoutExemptionCop: number;
  gmfSavedMonthlyCop: number;
  gmfSavedAnnualCop: number;
  remainingExemptCop: number;
  exceedsCap: boolean;
}

/**
 * Calcula cuánto dinero mensual queda exento del 4x1000 (tope 350 UVT)
 * y cuánto GMF se paga o se ahorra según los retiros/transferencias del mes.
 */
export function calculateGmfExemption(
  input: GmfExemptionInput,
): GmfExemptionResult | null {
  const safeMovements =
    Number.isFinite(input.monthlyMovementsCop) && input.monthlyMovementsCop > 0
      ? Math.round(input.monthlyMovementsCop)
      : 0;
  const safeUvt =
    input.uvtValueCop !== undefined &&
    Number.isFinite(input.uvtValueCop) &&
    input.uvtValueCop > 0
      ? Math.round(input.uvtValueCop)
      : DEFAULT_UVT_2026;

  if (safeMovements <= 0) return null;

  const isMarkedExempt = input.isMarkedExempt ?? true;
  const exemptCapCop = EXEMPT_UVT_LIMIT * safeUvt;
  const gmfWithoutExemptionCop = Math.round(safeMovements * GMF_4X1000_RATE);

  const exemptAmountUsedCop = isMarkedExempt
    ? Math.min(safeMovements, exemptCapCop)
    : 0;
  const taxableAmountCop = isMarkedExempt
    ? Math.max(0, safeMovements - exemptCapCop)
    : safeMovements;
  const gmfToPayMonthlyCop = Math.round(taxableAmountCop * GMF_4X1000_RATE);
  const gmfToPayAnnualCop = gmfToPayMonthlyCop * 12;
  const gmfSavedMonthlyCop = Math.max(
    0,
    gmfWithoutExemptionCop - gmfToPayMonthlyCop,
  );
  const gmfSavedAnnualCop = gmfSavedMonthlyCop * 12;
  const remainingExemptCop = isMarkedExempt
    ? Math.max(0, exemptCapCop - safeMovements)
    : 0;
  const exceedsCap = isMarkedExempt ? safeMovements > exemptCapCop : true;

  return {
    monthlyMovementsCop: safeMovements,
    uvtValueCop: safeUvt,
    isMarkedExempt,
    exemptCapCop,
    exemptAmountUsedCop,
    taxableAmountCop,
    gmfToPayMonthlyCop,
    gmfToPayAnnualCop,
    gmfWithoutExemptionCop,
    gmfSavedMonthlyCop,
    gmfSavedAnnualCop,
    remainingExemptCop,
    exceedsCap,
  };
}

export interface GmfBreakevenInput {
  capitalCop: number;
  currentEaPercent: number;
  targetEaPercent: number;
  horizonDays: number;
  payGmfOnExitToo?: boolean;
  applyRetention7Percent?: boolean;
}

export interface GmfBreakevenResult {
  capitalCop: number;
  currentEaPercent: number;
  targetEaPercent: number;
  horizonDays: number;
  gmfMovesCount: number;
  gmfRateTotalPercent: number;
  gmfDragCop: number;
  currentNetGainCop: number;
  newNetGainCop: number;
  netAdvantageCop: number;
  worthMovingAtHorizon: boolean;
  breakevenDays: number | null;
}

function computeTransferNetPosition(params: {
  capitalCop: number;
  currentEaPercent: number;
  targetEaPercent: number;
  days: number;
  payGmfOnExitToo: boolean;
  retentionMultiplier: number;
}) {
  const {
    capitalCop,
    currentEaPercent,
    targetEaPercent,
    days,
    payGmfOnExitToo,
    retentionMultiplier,
  } = params;

  const currentNetGain =
    capitalCop *
    (Math.pow(1 + currentEaPercent / 100, days / 365) - 1) *
    retentionMultiplier;

  const capitalAfterEntryGmf = capitalCop * (1 - GMF_4X1000_RATE);
  const entryGmfCop = capitalCop - capitalAfterEntryGmf;

  const targetNetGainBeforeExit =
    capitalAfterEntryGmf *
    (Math.pow(1 + targetEaPercent / 100, days / 365) - 1) *
    retentionMultiplier;
  const finalBeforeExitGmf = capitalAfterEntryGmf + targetNetGainBeforeExit;
  const exitGmfCop = payGmfOnExitToo
    ? finalBeforeExitGmf * GMF_4X1000_RATE
    : 0;
  const newNetGain = finalBeforeExitGmf - exitGmfCop - capitalCop;

  return {
    currentNetGain,
    newNetGain,
    gmfDrag: entryGmfCop + exitGmfCop,
  };
}

/**
 * Evalúa si conviene trasladar dinero desde una cuenta actual hacia otra con mayor
 * tasa EA considerando el costo del 4x1000 (entrada y/o salida) y retención del 7%.
 */
export function calculateGmfBreakeven(
  input: GmfBreakevenInput,
): GmfBreakevenResult | null {
  const safeCapital =
    Number.isFinite(input.capitalCop) && input.capitalCop > 0
      ? Math.round(input.capitalCop)
      : 0;
  const safeCurrentEa =
    Number.isFinite(input.currentEaPercent) && input.currentEaPercent >= 0
      ? Math.min(input.currentEaPercent, 60)
      : -1;
  const safeTargetEa =
    Number.isFinite(input.targetEaPercent) && input.targetEaPercent >= 0
      ? Math.min(input.targetEaPercent, 60)
      : -1;
  const safeDays =
    Number.isFinite(input.horizonDays) && input.horizonDays > 0
      ? Math.floor(input.horizonDays)
      : 0;

  if (
    safeCapital <= 0 ||
    safeCurrentEa < 0 ||
    safeTargetEa < 0 ||
    safeDays <= 0
  ) {
    return null;
  }

  const payGmfOnExitToo = input.payGmfOnExitToo ?? false;
  const applyRetention7Percent = input.applyRetention7Percent ?? true;
  const retentionMultiplier = applyRetention7Percent ? 0.93 : 1;

  const gmfMovesCount = payGmfOnExitToo ? 2 : 1;
  const gmfRateTotalPercent = gmfMovesCount * 0.4;

  const horizonPosition = computeTransferNetPosition({
    capitalCop: safeCapital,
    currentEaPercent: safeCurrentEa,
    targetEaPercent: safeTargetEa,
    days: safeDays,
    payGmfOnExitToo,
    retentionMultiplier,
  });

  const currentNetGainCop = Math.round(horizonPosition.currentNetGain);
  const newNetGainCop = Math.round(horizonPosition.newNetGain);
  const gmfDragCop = Math.round(horizonPosition.gmfDrag);
  const netAdvantageCop = newNetGainCop - currentNetGainCop;

  let breakevenDays: number | null = null;
  if (safeTargetEa > safeCurrentEa) {
    for (let day = 1; day <= 3650; day += 1) {
      const pos = computeTransferNetPosition({
        capitalCop: safeCapital,
        currentEaPercent: safeCurrentEa,
        targetEaPercent: safeTargetEa,
        days: day,
        payGmfOnExitToo,
        retentionMultiplier,
      });
      if (pos.newNetGain >= pos.currentNetGain) {
        breakevenDays = day;
        break;
      }
    }
  }

  return {
    capitalCop: safeCapital,
    currentEaPercent: safeCurrentEa,
    targetEaPercent: safeTargetEa,
    horizonDays: safeDays,
    gmfMovesCount,
    gmfRateTotalPercent,
    gmfDragCop,
    currentNetGainCop,
    newNetGainCop,
    netAdvantageCop,
    worthMovingAtHorizon: netAdvantageCop > 0,
    breakevenDays,
  };
}
