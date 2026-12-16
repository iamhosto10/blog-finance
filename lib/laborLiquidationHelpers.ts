import {
  AUXILIO_TRANSPORTE_2026_COP,
  AUXILIO_TRANSPORTE_TOPE_COP,
  SMMLV_2026_COP,
} from "./primaAndCesantiasHelpers";
import { calculatefinalAmountLulo } from "./utils";

export const TEN_SMMLV_2026_COP = SMMLV_2026_COP * 10; // $17.509.050 COP
export const INDEMNITY_WITHHOLDING_THRESHOLD_2026_COP = 204 * 52_374; // 204 UVT 2026 (~$10.684.296 COP)

export type LaborContractType = "indefinido" | "fijo";
export type TerminationReason = "sin_justa_causa" | "renuncia" | "mutuo_acuerdo";

export interface LaborLiquidationInput {
  salaryCop: number;
  variableSalaryCop?: number;
  includeTransportAllowance?: boolean;
  contractType: LaborContractType;
  terminationReason: TerminationReason;
  daysWorkedTotal: number;
  remainingFixedDays?: number;
  pendingSalaryDays: number;
  daysWorkedPrima: number;
  daysWorkedCesantias: number;
  daysWorkedVacation: number;
  accountEaPercent?: number;
}

export interface LaborLiquidationResult {
  salaryCop: number;
  variableSalaryCop: number;
  eligibleForTransportAllowance: boolean;
  transportAllowanceIncludedCop: number;
  liquidationBaseCop: number;
  indemnityBaseSalaryCop: number;
  isHighSalaryTier: boolean;
  contractType: LaborContractType;
  terminationReason: TerminationReason;
  daysWorkedTotal: number;
  pendingSalaryCop: number;
  primaServiciosCop: number;
  cesantiasCop: number;
  interesesCesantiasCop: number;
  vacacionesCop: number;
  totalPrestacionesYSalarioCop: number;
  indemnityDays: number;
  indemnityCop: number;
  totalLiquidationCop: number;
  mayApplyArt4013Withholding: boolean;
  accountEaPercent: number;
  sixMonthsNetGainCop: number;
  twelveMonthsNetGainCop: number;
  estimatedRunwayMonths: number;
}

export interface LaborLiquidationPreset {
  id: string;
  label: string;
  salaryCop: number;
  variableSalaryCop: number;
  includeTransportAllowance: boolean;
  contractType: LaborContractType;
  terminationReason: TerminationReason;
  daysWorkedTotal: number;
  remainingFixedDays: number;
  pendingSalaryDays: number;
  daysWorkedPrima: number;
  daysWorkedCesantias: number;
  daysWorkedVacation: number;
}

export const LABOR_LIQUIDATION_PRESETS: LaborLiquidationPreset[] = [
  {
    id: "despido-3-anos",
    label: "Despido sin justa causa (3 años · $3,5M)",
    salaryCop: 3_500_000,
    variableSalaryCop: 0,
    includeTransportAllowance: true,
    contractType: "indefinido",
    terminationReason: "sin_justa_causa",
    daysWorkedTotal: 1080,
    remainingFixedDays: 0,
    pendingSalaryDays: 15,
    daysWorkedPrima: 120,
    daysWorkedCesantias: 240,
    daysWorkedVacation: 240,
  },
  {
    id: "renuncia-smmlv",
    label: "Renuncia voluntaria (1 SMMLV · 1 año)",
    salaryCop: SMMLV_2026_COP,
    variableSalaryCop: 0,
    includeTransportAllowance: true,
    contractType: "indefinido",
    terminationReason: "renuncia",
    daysWorkedTotal: 360,
    remainingFixedDays: 0,
    pendingSalaryDays: 15,
    daysWorkedPrima: 90,
    daysWorkedCesantias: 270,
    daysWorkedVacation: 270,
  },
  {
    id: "ejecutivo-10smmlv",
    label: "Salario >= 10 SMMLV (5 años · $18M)",
    salaryCop: 18_000_000,
    variableSalaryCop: 0,
    includeTransportAllowance: false,
    contractType: "indefinido",
    terminationReason: "sin_justa_causa",
    daysWorkedTotal: 1800,
    remainingFixedDays: 0,
    pendingSalaryDays: 15,
    daysWorkedPrima: 150,
    daysWorkedCesantias: 300,
    daysWorkedVacation: 300,
  },
  {
    id: "fijo-anticipado",
    label: "Término fijo terminado antes (90 días rest.)",
    salaryCop: 4_200_000,
    variableSalaryCop: 0,
    includeTransportAllowance: false,
    contractType: "fijo",
    terminationReason: "sin_justa_causa",
    daysWorkedTotal: 270,
    remainingFixedDays: 90,
    pendingSalaryDays: 10,
    daysWorkedPrima: 90,
    daysWorkedCesantias: 270,
    daysWorkedVacation: 270,
  },
];

function clampInt(value: number | undefined, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value!)));
}

/**
 * Calcula la liquidación laboral en Colombia (CST + Ley 789/2002):
 * salarios pendientes, prima proporcional, cesantías e intereses (12%),
 * vacaciones no disfrutadas (sin auxilio de transporte) e indemnización Art. 64 CST.
 */
export function calculateLaborLiquidation(
  input: LaborLiquidationInput,
): LaborLiquidationResult | null {
  const salaryCop =
    Number.isFinite(input.salaryCop) && input.salaryCop > 0
      ? Math.round(input.salaryCop)
      : 0;
  if (salaryCop <= 0) return null;

  const variableSalaryCop =
    Number.isFinite(input.variableSalaryCop) && (input.variableSalaryCop ?? 0) > 0
      ? Math.round(input.variableSalaryCop ?? 0)
      : 0;

  const eligibleForTransportAllowance = salaryCop <= AUXILIO_TRANSPORTE_TOPE_COP;
  const includeTransportAllowance =
    input.includeTransportAllowance ?? eligibleForTransportAllowance;
  const transportAllowanceIncludedCop = includeTransportAllowance
    ? AUXILIO_TRANSPORTE_2026_COP
    : 0;

  const indemnityBaseSalaryCop = salaryCop + variableSalaryCop;
  const liquidationBaseCop = indemnityBaseSalaryCop + transportAllowanceIncludedCop;
  const isHighSalaryTier = indemnityBaseSalaryCop >= TEN_SMMLV_2026_COP;

  const daysWorkedTotal = clampInt(input.daysWorkedTotal, 1, 18_000, 360);
  const remainingFixedDays = clampInt(input.remainingFixedDays, 0, 1_800, 0);
  const pendingSalaryDays = clampInt(input.pendingSalaryDays, 0, 30, 0);
  const daysWorkedPrima = clampInt(input.daysWorkedPrima, 0, 180, 0);
  const daysWorkedCesantias = clampInt(input.daysWorkedCesantias, 0, 360, 0);
  const daysWorkedVacation = clampInt(input.daysWorkedVacation, 0, 1_080, 0);

  const pendingSalaryCop = Math.round(
    ((salaryCop + transportAllowanceIncludedCop) / 30) * pendingSalaryDays,
  );
  const primaServiciosCop = Math.round((liquidationBaseCop * daysWorkedPrima) / 360);
  const cesantiasCop = Math.round((liquidationBaseCop * daysWorkedCesantias) / 360);
  const interesesCesantiasCop = Math.round(
    (cesantiasCop * daysWorkedCesantias * 0.12) / 360,
  );
  // Las vacaciones se liquidan sobre el salario ordinario (sin auxilio de transporte).
  const vacacionesCop = Math.round((indemnityBaseSalaryCop * daysWorkedVacation) / 720);

  let indemnityDays = 0;
  if (input.terminationReason === "sin_justa_causa") {
    if (input.contractType === "fijo") {
      indemnityDays = remainingFixedDays;
    } else if (daysWorkedTotal <= 360) {
      indemnityDays = isHighSalaryTier ? 20 : 30;
    } else {
      const extraYears = (daysWorkedTotal - 360) / 360;
      indemnityDays = isHighSalaryTier
        ? 20 + extraYears * 15
        : 30 + extraYears * 20;
    }
  }

  const roundedIndemnityDays = Math.round(indemnityDays * 100) / 100;
  const indemnityCop = Math.round((indemnityBaseSalaryCop / 30) * indemnityDays);

  const totalPrestacionesYSalarioCop =
    pendingSalaryCop +
    primaServiciosCop +
    cesantiasCop +
    interesesCesantiasCop +
    vacacionesCop;
  const totalLiquidationCop = totalPrestacionesYSalarioCop + indemnityCop;

  const mayApplyArt4013Withholding =
    indemnityCop > 0 && indemnityBaseSalaryCop > INDEMNITY_WITHHOLDING_THRESHOLD_2026_COP;

  const accountEaPercent =
    Number.isFinite(input.accountEaPercent) && (input.accountEaPercent ?? 0) > 0
      ? Math.min(Number(input.accountEaPercent), 40)
      : 9.5;

  const sixMonthsCalc =
    totalLiquidationCop > 0
      ? calculatefinalAmountLulo(accountEaPercent, 6, totalLiquidationCop)
      : null;
  const twelveMonthsCalc =
    totalLiquidationCop > 0
      ? calculatefinalAmountLulo(accountEaPercent, 12, totalLiquidationCop)
      : null;

  const sixMonthsNetGainCop = sixMonthsCalc
    ? Math.max(0, Math.round(sixMonthsCalc.montoFinal - totalLiquidationCop))
    : 0;
  const twelveMonthsNetGainCop = twelveMonthsCalc
    ? Math.max(0, Math.round(twelveMonthsCalc.montoFinal - totalLiquidationCop))
    : 0;

  // Estimado de meses de colchón cubriendo ~70% del salario mensual del trabajador.
  const monthlyEssentialExpensesCop = Math.max(1, Math.round(salaryCop * 0.7));
  const estimatedRunwayMonths =
    Math.round((totalLiquidationCop / monthlyEssentialExpensesCop) * 10) / 10;

  return {
    salaryCop,
    variableSalaryCop,
    eligibleForTransportAllowance,
    transportAllowanceIncludedCop,
    liquidationBaseCop,
    indemnityBaseSalaryCop,
    isHighSalaryTier,
    contractType: input.contractType,
    terminationReason: input.terminationReason,
    daysWorkedTotal,
    pendingSalaryCop,
    primaServiciosCop,
    cesantiasCop,
    interesesCesantiasCop,
    vacacionesCop,
    totalPrestacionesYSalarioCop,
    indemnityDays: roundedIndemnityDays,
    indemnityCop,
    totalLiquidationCop,
    mayApplyArt4013Withholding,
    accountEaPercent,
    sixMonthsNetGainCop,
    twelveMonthsNetGainCop,
    estimatedRunwayMonths,
  };
}
