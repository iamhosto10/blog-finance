import {
  CDT_RETENTION_RATE,
  GMF_4X1000_RATE,
} from "./cdtVsAccount";
import { FOGAFIN_COVERAGE_LIMIT_COP } from "./emergencyFundFogafin";
import { formatEaPercent, type ProfitabilityBankKey } from "./profitabilityCopy";
import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
  type RankedBankProjection,
} from "./profitabilityRanking";
import { calculatefinalAmountLulo } from "./utils";

export interface CdtLadderPreset {
  id: string;
  label: string;
  description: string;
  capitalCop: number;
  horizonMonths: 12 | 24 | 36;
  liquidSharePercent: number;
  cdt90SharePercent: number;
  cdt180SharePercent: number;
  cdt360SharePercent: number;
  cdt90EaPercent: number;
  cdt180EaPercent: number;
  cdt360EaPercent: number;
  reinvestMaturedCdtsAt360Rate: boolean;
}

export const CDT_LADDER_PRESETS: CdtLadderPreset[] = [
  {
    id: "clasica-25",
    label: "Escalera Clásica 25/25/25/25 ($20M)",
    description:
      "25% en cajita líquida + 75% repartido entre CDTs a 90, 180 y 360 días con liquidez trimestral.",
    capitalCop: 20_000_000,
    horizonMonths: 12,
    liquidSharePercent: 25,
    cdt90SharePercent: 25,
    cdt180SharePercent: 25,
    cdt360SharePercent: 25,
    cdt90EaPercent: 9.8,
    cdt180EaPercent: 10.6,
    cdt360EaPercent: 11.4,
    reinvestMaturedCdtsAt360Rate: true,
  },
  {
    id: "liquidez-40",
    label: "Liquidez Prioritaria 40/20/20/20 ($15M)",
    description:
      "40% disponible 24/7 en cuenta remunerada y 60% escalonado en CDTs para capturar tasa fija.",
    capitalCop: 15_000_000,
    horizonMonths: 12,
    liquidSharePercent: 40,
    cdt90SharePercent: 20,
    cdt180SharePercent: 20,
    cdt360SharePercent: 20,
    cdt90EaPercent: 9.6,
    cdt180EaPercent: 10.4,
    cdt360EaPercent: 11.2,
    reinvestMaturedCdtsAt360Rate: true,
  },
  {
    id: "escalera-pura",
    label: "Solo Escalera CDTs 0/33/33/34 ($36M)",
    description:
      "100% en CDTs escalonados a 90, 180 y 360 días renovando cada vencimiento a tasa de 1 año.",
    capitalCop: 36_000_000,
    horizonMonths: 24,
    liquidSharePercent: 0,
    cdt90SharePercent: 33,
    cdt180SharePercent: 33,
    cdt360SharePercent: 34,
    cdt90EaPercent: 10.0,
    cdt180EaPercent: 10.8,
    cdt360EaPercent: 11.6,
    reinvestMaturedCdtsAt360Rate: true,
  },
  {
    id: "patrimonio-fogafin",
    label: "Capital > $50M (alerta Fogafín · $70M)",
    description:
      "Simula un capital de $70M evaluando diversificación por cobertura Fogafín ($50M por banco).",
    capitalCop: 70_000_000,
    horizonMonths: 12,
    liquidSharePercent: 25,
    cdt90SharePercent: 25,
    cdt180SharePercent: 25,
    cdt360SharePercent: 25,
    cdt90EaPercent: 9.9,
    cdt180EaPercent: 10.7,
    cdt360EaPercent: 11.5,
    reinvestMaturedCdtsAt360Rate: true,
  },
];

export interface CdtLadderInput {
  profitability: Partial<ProfitabilityRatesMap> | null | undefined;
  capitalCop: number;
  horizonMonths: number;
  liquidSharePercent: number;
  cdt90SharePercent: number;
  cdt180SharePercent: number;
  cdt360SharePercent: number;
  cdt90EaPercent: number;
  cdt180EaPercent: number;
  cdt360EaPercent: number;
  reinvestMaturedCdtsAt360Rate?: boolean;
  bankKey?: ProfitabilityBankKey;
  applyAccountGmf4x1000?: boolean;
  applyCdtGmf4x1000?: boolean;
}

export interface CdtLadderTrancheResult {
  id: "liquid" | "cdt90" | "cdt180" | "cdt360";
  label: string;
  initialTermMonths: number;
  sharePercent: number;
  allocatedCapitalCop: number;
  initialEaPercent: number;
  reinvestEaPercent: number;
  grossInterestCop: number;
  retentionCop: number;
  gmf4x1000Cop: number;
  netGainCop: number;
  netFinalCop: number;
  annualizedNetYieldPercent: number;
}

export interface LiquidityMilestone {
  month: number;
  label: string;
  newlyUnlockedCop: number;
  cumulativeAvailableCop: number;
  cumulativeSharePercent: number;
  unlockedTrancheName: string;
}

export interface CdtLadderResult {
  capitalCop: number;
  horizonMonths: number;
  selectedBank: RankedBankProjection;
  availableBanks: RankedBankProjection[];
  reinvestMaturedCdtsAt360Rate: boolean;
  tranches: CdtLadderTrancheResult[];
  ladderSummary: {
    weightedGrossEaPercent: number;
    grossInterestCop: number;
    retentionCop: number;
    gmf4x1000Cop: number;
    netGainCop: number;
    netFinalCop: number;
    effectiveNetEaPercent: number;
  };
  benchmarkAccount100: {
    bankName: string;
    eaPercent: number;
    grossInterestCop: number;
    retentionCop: number;
    gmf4x1000Cop: number;
    netGainCop: number;
    netFinalCop: number;
    effectiveNetEaPercent: number;
  };
  benchmarkCdt360Only: {
    eaPercent: number;
    eaLabel: string;
    grossInterestCop: number;
    retentionCop: number;
    gmf4x1000Cop: number;
    netGainCop: number;
    netFinalCop: number;
    effectiveNetEaPercent: number;
  };
  liquiditySchedule: LiquidityMilestone[];
  winner: "ladder" | "account" | "single_cdt";
  ladderVsAccountDiffCop: number;
  ladderVsSingleCdtDiffCop: number;
  exceedsFogafinLimit: boolean;
}

function clampNonNegative(value: number, fallback = 0): number {
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function simulateCdtSegment(params: {
  principalCop: number;
  eaPercent: number;
  months: number;
  applyGmf4x1000: boolean;
}): {
  grossInterestCop: number;
  retentionCop: number;
  gmf4x1000Cop: number;
  netGainCop: number;
  netFinalCop: number;
} {
  const { principalCop, eaPercent, months, applyGmf4x1000 } = params;
  if (principalCop <= 0 || months <= 0) {
    return {
      grossInterestCop: 0,
      retentionCop: 0,
      gmf4x1000Cop: 0,
      netGainCop: 0,
      netFinalCop: principalCop,
    };
  }

  const eaDecimal = eaPercent / 100;
  const grossFinal = principalCop * Math.pow(1 + eaDecimal, months / 12);
  const grossInterestCop = Math.max(0, Math.round(grossFinal - principalCop));
  const retentionCop = Math.round(grossInterestCop * CDT_RETENTION_RATE);
  const beforeGmf = principalCop + grossInterestCop - retentionCop;
  const gmf4x1000Cop = applyGmf4x1000
    ? Math.round(beforeGmf * GMF_4X1000_RATE)
    : 0;
  const netFinalCop = Math.max(0, beforeGmf - gmf4x1000Cop);

  return {
    grossInterestCop,
    retentionCop,
    gmf4x1000Cop,
    netGainCop: netFinalCop - principalCop,
    netFinalCop,
  };
}

function simulateSteppedCdtTranche(params: {
  principalCop: number;
  initialMonths: number;
  initialEaPercent: number;
  horizonMonths: number;
  reinvestAt360Rate: boolean;
  cdt360EaPercent: number;
  applyGmf4x1000: boolean;
}): {
  grossInterestCop: number;
  retentionCop: number;
  gmf4x1000Cop: number;
  netGainCop: number;
  netFinalCop: number;
  reinvestEaPercent: number;
} {
  const {
    principalCop,
    initialMonths,
    initialEaPercent,
    horizonMonths,
    reinvestAt360Rate,
    cdt360EaPercent,
    applyGmf4x1000,
  } = params;

  if (principalCop <= 0) {
    return {
      grossInterestCop: 0,
      retentionCop: 0,
      gmf4x1000Cop: 0,
      netGainCop: 0,
      netFinalCop: 0,
      reinvestEaPercent: reinvestAt360Rate ? cdt360EaPercent : initialEaPercent,
    };
  }

  const firstPeriodMonths = Math.min(initialMonths, horizonMonths);
  const remainingMonths = Math.max(0, horizonMonths - firstPeriodMonths);
  const reinvestEaPercent = reinvestAt360Rate
    ? cdt360EaPercent
    : initialEaPercent;

  // Primer ciclo del CDT (sin GMF intermedio si se reinvierte en la misma entidad)
  const firstLeg = simulateCdtSegment({
    principalCop,
    eaPercent: initialEaPercent,
    months: firstPeriodMonths,
    applyGmf4x1000: remainingMonths === 0 ? applyGmf4x1000 : false,
  });

  if (remainingMonths === 0) {
    return {
      ...firstLeg,
      reinvestEaPercent,
    };
  }

  const secondLeg = simulateCdtSegment({
    principalCop: firstLeg.netFinalCop,
    eaPercent: reinvestEaPercent,
    months: remainingMonths,
    applyGmf4x1000,
  });

  const grossInterestCop = firstLeg.grossInterestCop + secondLeg.grossInterestCop;
  const retentionCop = firstLeg.retentionCop + secondLeg.retentionCop;
  const gmf4x1000Cop = secondLeg.gmf4x1000Cop;
  const netFinalCop = secondLeg.netFinalCop;

  return {
    grossInterestCop,
    retentionCop,
    gmf4x1000Cop,
    netGainCop: netFinalCop - principalCop,
    netFinalCop,
    reinvestEaPercent,
  };
}

function simulateLiquidBucket(params: {
  principalCop: number;
  eaDecimal: number;
  months: number;
  applyGmf4x1000: boolean;
}): {
  grossInterestCop: number;
  retentionCop: number;
  gmf4x1000Cop: number;
  netGainCop: number;
  netFinalCop: number;
} {
  const { principalCop, eaDecimal, months, applyGmf4x1000 } = params;
  if (principalCop <= 0 || months <= 0) {
    return {
      grossInterestCop: 0,
      retentionCop: 0,
      gmf4x1000Cop: 0,
      netGainCop: 0,
      netFinalCop: principalCop,
    };
  }

  const sim = calculatefinalAmountLulo(eaDecimal * 100, months, principalCop);
  const grossInterestCop = sim
    ? Math.max(0, Math.round(sim.montoBruto - principalCop))
    : 0;
  const retentionCop = sim ? Math.max(0, Math.round(sim.retencion)) : 0;
  const beforeGmf = principalCop + grossInterestCop - retentionCop;
  const gmf4x1000Cop = applyGmf4x1000
    ? Math.round(beforeGmf * GMF_4X1000_RATE)
    : 0;
  const netFinalCop = Math.max(0, beforeGmf - gmf4x1000Cop);

  return {
    grossInterestCop,
    retentionCop,
    gmf4x1000Cop,
    netGainCop: netFinalCop - principalCop,
    netFinalCop,
  };
}

/**
 * Simula una Escalera de CDTs (90, 180 y 360 días) combinada con cajita remunerada EA
 * conectada en vivo a Sanity, frente a 100% cuenta remunerada o 100% CDT único a 360 días.
 */
export function calculateCdtLadder(
  input: CdtLadderInput,
): CdtLadderResult | null {
  const capitalCop =
    Number.isFinite(input.capitalCop) && input.capitalCop > 0
      ? Math.round(input.capitalCop)
      : 0;
  const horizonMonths =
    Number.isFinite(input.horizonMonths) && input.horizonMonths >= 3
      ? Math.min(Math.floor(input.horizonMonths), 60)
      : 0;

  if (capitalCop <= 0 || horizonMonths <= 0) return null;

  const availableBanks = rankProfitabilityBanks({
    profitability: input.profitability,
    capitalCop,
    months: horizonMonths,
    applyGmf4x1000: input.applyAccountGmf4x1000 ?? false,
  });

  if (availableBanks.length === 0) return null;

  const selectedBank =
    (input.bankKey
      ? availableBanks.find((bank) => bank.key === input.bankKey)
      : undefined) ?? availableBanks[0];

  const rawShares = [
    clampNonNegative(input.liquidSharePercent),
    clampNonNegative(input.cdt90SharePercent),
    clampNonNegative(input.cdt180SharePercent),
    clampNonNegative(input.cdt360SharePercent),
  ];
  const rawShareSum = rawShares.reduce((sum, item) => sum + item, 0);
  if (rawShareSum <= 0) return null;

  const normalizedShares = rawShares.map((s) => (s / rawShareSum) * 100);
  const liquidCapital = Math.round((capitalCop * normalizedShares[0]) / 100);
  const cdt90Capital = Math.round((capitalCop * normalizedShares[1]) / 100);
  const cdt180Capital = Math.round((capitalCop * normalizedShares[2]) / 100);
  const cdt360Capital = Math.max(
    0,
    capitalCop - liquidCapital - cdt90Capital - cdt180Capital,
  );

  const cdt90EaPercent = Math.min(clampNonNegative(input.cdt90EaPercent), 35);
  const cdt180EaPercent = Math.min(clampNonNegative(input.cdt180EaPercent), 35);
  const cdt360EaPercent = Math.min(clampNonNegative(input.cdt360EaPercent), 35);
  const reinvestMaturedCdtsAt360Rate =
    input.reinvestMaturedCdtsAt360Rate ?? true;
  const applyAccountGmf4x1000 = input.applyAccountGmf4x1000 ?? false;
  const applyCdtGmf4x1000 = input.applyCdtGmf4x1000 ?? false;

  const liquidSim = simulateLiquidBucket({
    principalCop: liquidCapital,
    eaDecimal: selectedBank.topRateDecimal,
    months: horizonMonths,
    applyGmf4x1000: applyAccountGmf4x1000,
  });

  const cdt90Sim = simulateSteppedCdtTranche({
    principalCop: cdt90Capital,
    initialMonths: 3,
    initialEaPercent: cdt90EaPercent,
    horizonMonths,
    reinvestAt360Rate: reinvestMaturedCdtsAt360Rate,
    cdt360EaPercent,
    applyGmf4x1000: applyCdtGmf4x1000,
  });

  const cdt180Sim = simulateSteppedCdtTranche({
    principalCop: cdt180Capital,
    initialMonths: 6,
    initialEaPercent: cdt180EaPercent,
    horizonMonths,
    reinvestAt360Rate: reinvestMaturedCdtsAt360Rate,
    cdt360EaPercent,
    applyGmf4x1000: applyCdtGmf4x1000,
  });

  const cdt360Sim = simulateSteppedCdtTranche({
    principalCop: cdt360Capital,
    initialMonths: 12,
    initialEaPercent: cdt360EaPercent,
    horizonMonths,
    reinvestAt360Rate: true,
    cdt360EaPercent,
    applyGmf4x1000: applyCdtGmf4x1000,
  });

  const annualYield = (principal: number, netFinal: number) =>
    principal > 0 && netFinal > 0
      ? Number(
          ((Math.pow(netFinal / principal, 12 / horizonMonths) - 1) * 100).toFixed(2),
        )
      : 0;

  const tranches: CdtLadderTrancheResult[] = [
    {
      id: "liquid",
      label: `Cajita líquida (${selectedBank.label})`,
      initialTermMonths: 0,
      sharePercent: Number(normalizedShares[0].toFixed(1)),
      allocatedCapitalCop: liquidCapital,
      initialEaPercent: Number((selectedBank.topRateDecimal * 100).toFixed(2)),
      reinvestEaPercent: Number((selectedBank.topRateDecimal * 100).toFixed(2)),
      ...liquidSim,
      annualizedNetYieldPercent: annualYield(liquidCapital, liquidSim.netFinalCop),
    },
    {
      id: "cdt90",
      label: "Peldaño CDT 90 días (3 meses)",
      initialTermMonths: 3,
      sharePercent: Number(normalizedShares[1].toFixed(1)),
      allocatedCapitalCop: cdt90Capital,
      initialEaPercent: cdt90EaPercent,
      ...cdt90Sim,
      annualizedNetYieldPercent: annualYield(cdt90Capital, cdt90Sim.netFinalCop),
    },
    {
      id: "cdt180",
      label: "Peldaño CDT 180 días (6 meses)",
      initialTermMonths: 6,
      sharePercent: Number(normalizedShares[2].toFixed(1)),
      allocatedCapitalCop: cdt180Capital,
      initialEaPercent: cdt180EaPercent,
      ...cdt180Sim,
      annualizedNetYieldPercent: annualYield(
        cdt180Capital,
        cdt180Sim.netFinalCop,
      ),
    },
    {
      id: "cdt360",
      label: "Peldaño CDT 360 días (12 meses)",
      initialTermMonths: 12,
      sharePercent: Number(normalizedShares[3].toFixed(1)),
      allocatedCapitalCop: cdt360Capital,
      initialEaPercent: cdt360EaPercent,
      ...cdt360Sim,
      annualizedNetYieldPercent: annualYield(
        cdt360Capital,
        cdt360Sim.netFinalCop,
      ),
    },
  ];

  const ladderGross = tranches.reduce((sum, t) => sum + t.grossInterestCop, 0);
  const ladderRetention = tranches.reduce((sum, t) => sum + t.retentionCop, 0);
  const ladderGmf = tranches.reduce((sum, t) => sum + t.gmf4x1000Cop, 0);
  const ladderNetFinal = tranches.reduce((sum, t) => sum + t.netFinalCop, 0);
  const ladderNetGain = ladderNetFinal - capitalCop;

  const weightedGrossEaPercent = Number(
    (
      tranches.reduce(
        (sum, t) => sum + t.allocatedCapitalCop * t.initialEaPercent,
        0,
      ) / capitalCop
    ).toFixed(2),
  );

  // Benchmark 100% Cuenta Remunerada
  const account100Sim = simulateLiquidBucket({
    principalCop: capitalCop,
    eaDecimal: selectedBank.topRateDecimal,
    months: horizonMonths,
    applyGmf4x1000: applyAccountGmf4x1000,
  });

  // Benchmark 100% CDT 360d
  const singleCdtSim = simulateCdtSegment({
    principalCop: capitalCop,
    eaPercent: cdt360EaPercent,
    months: horizonMonths,
    applyGmf4x1000: applyCdtGmf4x1000,
  });

  // Calendario de liquidez en el primer año
  const cdt90AtMonth3 = simulateCdtSegment({
    principalCop: cdt90Capital,
    eaPercent: cdt90EaPercent,
    months: 3,
    applyGmf4x1000: applyCdtGmf4x1000,
  }).netFinalCop;

  const cdt180AtMonth6 = simulateCdtSegment({
    principalCop: cdt180Capital,
    eaPercent: cdt180EaPercent,
    months: 6,
    applyGmf4x1000: applyCdtGmf4x1000,
  }).netFinalCop;

  const cdt360AtMonth12 = simulateCdtSegment({
    principalCop: cdt360Capital,
    eaPercent: cdt360EaPercent,
    months: 12,
    applyGmf4x1000: applyCdtGmf4x1000,
  }).netFinalCop;

  const m0Cum = liquidCapital;
  const m3Cum = m0Cum + cdt90AtMonth3;
  const m6Cum = m3Cum + cdt180AtMonth6;
  const m12Cum = m6Cum + cdt360AtMonth12;

  const liquiditySchedule: LiquidityMilestone[] = [
    {
      month: 0,
      label: "Día 0 (Inmediata)",
      newlyUnlockedCop: liquidCapital,
      cumulativeAvailableCop: m0Cum,
      cumulativeSharePercent: Number(((m0Cum / capitalCop) * 100).toFixed(1)),
      unlockedTrancheName: "Cajita remunerada 24/7",
    },
    {
      month: 3,
      label: "Mes 3 (90 días)",
      newlyUnlockedCop: cdt90AtMonth3,
      cumulativeAvailableCop: m3Cum,
      cumulativeSharePercent: Number(
        (Math.min(100, (m3Cum / capitalCop) * 100)).toFixed(1),
      ),
      unlockedTrancheName: "Vence CDT 90 días",
    },
    {
      month: 6,
      label: "Mes 6 (180 días)",
      newlyUnlockedCop: cdt180AtMonth6,
      cumulativeAvailableCop: m6Cum,
      cumulativeSharePercent: Number(
        (Math.min(100, (m6Cum / capitalCop) * 100)).toFixed(1),
      ),
      unlockedTrancheName: "Vence CDT 180 días",
    },
    {
      month: 12,
      label: "Mes 12 (360 días)",
      newlyUnlockedCop: cdt360AtMonth12,
      cumulativeAvailableCop: m12Cum,
      cumulativeSharePercent: 100,
      unlockedTrancheName: "Vence CDT 360 días",
    },
  ];

  let winner: "ladder" | "account" | "single_cdt" = "ladder";
  if (
    account100Sim.netGainCop > ladderNetGain &&
    account100Sim.netGainCop >= singleCdtSim.netGainCop
  ) {
    winner = "account";
  } else if (
    singleCdtSim.netGainCop > ladderNetGain &&
    singleCdtSim.netGainCop > account100Sim.netGainCop
  ) {
    winner = "single_cdt";
  }

  return {
    capitalCop,
    horizonMonths,
    selectedBank,
    availableBanks,
    reinvestMaturedCdtsAt360Rate,
    tranches,
    ladderSummary: {
      weightedGrossEaPercent,
      grossInterestCop: ladderGross,
      retentionCop: ladderRetention,
      gmf4x1000Cop: ladderGmf,
      netGainCop: ladderNetGain,
      netFinalCop: ladderNetFinal,
      effectiveNetEaPercent: annualYield(capitalCop, ladderNetFinal),
    },
    benchmarkAccount100: {
      bankName: selectedBank.label,
      eaPercent: Number((selectedBank.topRateDecimal * 100).toFixed(2)),
      ...account100Sim,
      effectiveNetEaPercent: annualYield(capitalCop, account100Sim.netFinalCop),
    },
    benchmarkCdt360Only: {
      eaPercent: cdt360EaPercent,
      eaLabel: formatEaPercent(cdt360EaPercent / 100),
      ...singleCdtSim,
      effectiveNetEaPercent: annualYield(capitalCop, singleCdtSim.netFinalCop),
    },
    liquiditySchedule,
    winner,
    ladderVsAccountDiffCop: ladderNetGain - account100Sim.netGainCop,
    ladderVsSingleCdtDiffCop: ladderNetGain - singleCdtSim.netGainCop,
    exceedsFogafinLimit: capitalCop > FOGAFIN_COVERAGE_LIMIT_COP,
  };
}
