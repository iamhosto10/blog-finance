import { calculatefinalAmountLulo } from "./utils";

/** Valores legales vigentes en Colombia para 2026 (Decretos 1469 y 1470 de 2025). */
export const SMMLV_2026_COP = 1_750_905;
export const AUXILIO_TRANSPORTE_2026_COP = 249_095;
export const AUXILIO_TRANSPORTE_TOPE_COP = SMMLV_2026_COP * 2; // $3.501.810 COP

export interface PrimaCesantiasInput {
  salaryCop: number;
  variableSalaryCop?: number;
  includeTransportAllowance?: boolean;
  transportAllowanceCop?: number;
  daysWorkedPrima: number;
  daysWorkedCesantias: number;
  accountEaPercent?: number;
}

export interface PrimaCesantiasResult {
  salaryCop: number;
  variableSalaryCop: number;
  transportAllowanceIncludedCop: number;
  liquidationBaseCop: number;
  eligibleForTransportAllowance: boolean;
  daysWorkedPrima: number;
  daysWorkedCesantias: number;
  primaServiciosCop: number;
  cesantiasCop: number;
  interesesCesantiasCop: number;
  totalPrestacionesCop: number;
  directCashPocketCop: number;
  accountEaPercent: number;
  primaSixMonthsNetGainCop: number;
  primaTwelveMonthsNetGainCop: number;
}

export interface PrimaCesantiasPreset {
  id: string;
  label: string;
  salaryCop: number;
  variableSalaryCop: number;
  includeTransportAllowance: boolean;
  daysWorkedPrima: number;
  daysWorkedCesantias: number;
}

export const PRIMA_CESANTIAS_PRESETS: PrimaCesantiasPreset[] = [
  {
    id: "smmlv-2026",
    label: "1 SMMLV 2026 ($1.750.905 + auxilio)",
    salaryCop: SMMLV_2026_COP,
    variableSalaryCop: 0,
    includeTransportAllowance: true,
    daysWorkedPrima: 180,
    daysWorkedCesantias: 360,
  },
  {
    id: "dos-smmlv",
    label: "Salario $3.000.000 + auxilio",
    salaryCop: 3_000_000,
    variableSalaryCop: 0,
    includeTransportAllowance: true,
    daysWorkedPrima: 180,
    daysWorkedCesantias: 360,
  },
  {
    id: "profesional-5m",
    label: "Salario $5.000.000 (sin auxilio)",
    salaryCop: 5_000_000,
    variableSalaryCop: 0,
    includeTransportAllowance: false,
    daysWorkedPrima: 180,
    daysWorkedCesantias: 360,
  },
  {
    id: "medio-semestre",
    label: "Ingreso reciente (90 días trabajados)",
    salaryCop: 2_800_000,
    variableSalaryCop: 0,
    includeTransportAllowance: true,
    daysWorkedPrima: 90,
    daysWorkedCesantias: 90,
  },
];

/**
 * Liquida Prima de Servicios (Art. 306 CST), Cesantías (Art. 249 CST) e
 * Intereses a las Cesantías (Ley 52 de 1975) bajo reglas laborales de Colombia,
 * y estima el rendimiento neto de guardar la prima en una cuenta remunerada EA.
 */
export function calculatePrimaAndCesantias(
  input: PrimaCesantiasInput,
): PrimaCesantiasResult | null {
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
  const rawAllowance =
    Number.isFinite(input.transportAllowanceCop) &&
    (input.transportAllowanceCop ?? 0) >= 0
      ? Math.round(input.transportAllowanceCop ?? AUXILIO_TRANSPORTE_2026_COP)
      : AUXILIO_TRANSPORTE_2026_COP;
  const transportAllowanceIncludedCop = includeTransportAllowance
    ? rawAllowance
    : 0;

  const daysWorkedPrima = Number.isFinite(input.daysWorkedPrima)
    ? Math.max(0, Math.min(180, Math.round(input.daysWorkedPrima)))
    : 180;
  const daysWorkedCesantias = Number.isFinite(input.daysWorkedCesantias)
    ? Math.max(0, Math.min(360, Math.round(input.daysWorkedCesantias)))
    : 360;

  const liquidationBaseCop =
    salaryCop + variableSalaryCop + transportAllowanceIncludedCop;

  const primaServiciosCop = Math.round(
    (liquidationBaseCop * daysWorkedPrima) / 360,
  );
  const cesantiasCop = Math.round(
    (liquidationBaseCop * daysWorkedCesantias) / 360,
  );
  const interesesCesantiasCop = Math.round(
    (cesantiasCop * daysWorkedCesantias * 0.12) / 360,
  );

  const totalPrestacionesCop =
    primaServiciosCop + cesantiasCop + interesesCesantiasCop;
  const directCashPocketCop = primaServiciosCop + interesesCesantiasCop;

  const accountEaPercent =
    Number.isFinite(input.accountEaPercent) && (input.accountEaPercent ?? 0) >= 0
      ? Math.min(input.accountEaPercent ?? 9.5, 40)
      : 9.5;

  const sixMonthsCalc =
    directCashPocketCop > 0
      ? calculatefinalAmountLulo(accountEaPercent, 6, directCashPocketCop)
      : null;
  const twelveMonthsCalc =
    directCashPocketCop > 0
      ? calculatefinalAmountLulo(accountEaPercent, 12, directCashPocketCop)
      : null;

  const primaSixMonthsNetGainCop = sixMonthsCalc
    ? Math.max(0, sixMonthsCalc.montoFinal - directCashPocketCop)
    : 0;
  const primaTwelveMonthsNetGainCop = twelveMonthsCalc
    ? Math.max(0, twelveMonthsCalc.montoFinal - directCashPocketCop)
    : 0;

  return {
    salaryCop,
    variableSalaryCop,
    transportAllowanceIncludedCop,
    liquidationBaseCop,
    eligibleForTransportAllowance,
    daysWorkedPrima,
    daysWorkedCesantias,
    primaServiciosCop,
    cesantiasCop,
    interesesCesantiasCop,
    totalPrestacionesCop,
    directCashPocketCop,
    accountEaPercent,
    primaSixMonthsNetGainCop,
    primaTwelveMonthsNetGainCop,
  };
}
