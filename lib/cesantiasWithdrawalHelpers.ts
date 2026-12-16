import {
  rankProfitabilityBanks,
  type ProfitabilityRatesMap,
} from "./profitabilityRanking";
import { calcularAmortizacionFrancesa, calculatefinalAmountLulo } from "./utils";

export type CesantiasWithdrawalPurpose = "vivienda" | "educacion" | "desempleo";

export interface CesantiasWithdrawalInput {
  purpose: CesantiasWithdrawalPurpose;
  cesantiasBalanceCop: number;
  withdrawalAmountCop: number;
  fundEaPercent: number;
  alternativeLoanEaPercent: number;
  horizonMonths: number;
  monthlyExpensesCop?: number;
  profitability?: Partial<ProfitabilityRatesMap> | null;
}

export interface CesantiasWithdrawalResult {
  purpose: CesantiasWithdrawalPurpose;
  cesantiasBalanceCop: number;
  withdrawalAmountCop: number;
  remainingInFundCop: number;
  fundEaPercent: number;
  alternativeLoanEaPercent: number;
  horizonMonths: number;
  fundProjectedFinalCop: number;
  fundProjectedGainCop: number;
  remainingFundProjectedCop: number;
  // Escenario vivienda / educación (evitar crédito o reducir hipoteca)
  avoidedLoanInterestCop: number;
  monthlyInstallmentAvoidedCop: number;
  netAdvantageVsFundCop: number;
  // Escenario desempleo (cobertura de gastos y liquidez en cuenta remunerada)
  monthlyExpensesCop: number;
  monthsOfExpensesCovered: number;
  bestBankName: string;
  bestBankSlug: string;
  bestBankEaPercent: number;
  remuneratedAccountFinalCop: number;
  remuneratedAccountNetGainCop: number;
  recommendationHeadline: string;
  recommendationDetail: string;
}

export interface CesantiasWithdrawalPreset {
  id: string;
  label: string;
  purpose: CesantiasWithdrawalPurpose;
  cesantiasBalanceCop: number;
  withdrawalAmountCop: number;
  fundEaPercent: number;
  alternativeLoanEaPercent: number;
  horizonMonths: number;
  monthlyExpensesCop: number;
}

export const CESANTIAS_WITHDRAWAL_PRESETS: CesantiasWithdrawalPreset[] = [
  {
    id: "cuota-inicial-vivienda",
    label: "Vivienda · Retirar $18M para cuota inicial",
    purpose: "vivienda",
    cesantiasBalanceCop: 22_000_000,
    withdrawalAmountCop: 18_000_000,
    fundEaPercent: 7.5,
    alternativeLoanEaPercent: 12.5,
    horizonMonths: 120,
    monthlyExpensesCop: 3_000_000,
  },
  {
    id: "abono-hipoteca",
    label: "Vivienda · Liberar $12M de hipoteca",
    purpose: "vivienda",
    cesantiasBalanceCop: 12_000_000,
    withdrawalAmountCop: 12_000_000,
    fundEaPercent: 7.5,
    alternativeLoanEaPercent: 13.5,
    horizonMonths: 84,
    monthlyExpensesCop: 3_000_000,
  },
  {
    id: "matricula-educacion",
    label: "Educación · Matrícula $6.5M vs. crédito",
    purpose: "educacion",
    cesantiasBalanceCop: 9_000_000,
    withdrawalAmountCop: 6_500_000,
    fundEaPercent: 7.5,
    alternativeLoanEaPercent: 21.0,
    horizonMonths: 24,
    monthlyExpensesCop: 2_500_000,
  },
  {
    id: "desempleo-reserva",
    label: "Desempleo · Reserva $10M en cuenta EA",
    purpose: "desempleo",
    cesantiasBalanceCop: 10_000_000,
    withdrawalAmountCop: 10_000_000,
    fundEaPercent: 7.0,
    alternativeLoanEaPercent: 12.0,
    horizonMonths: 12,
    monthlyExpensesCop: 2_500_000,
  },
];

export const CESANTIAS_PURPOSE_META: Record<
  CesantiasWithdrawalPurpose,
  {
    label: string;
    shortTitle: string;
    defaultLoanLabel: string;
    requirements: string[];
  }
> = {
  vivienda: {
    label: "Compra, mejora de vivienda o pago de hipoteca",
    shortTitle: "Vivienda / Hipoteca",
    defaultLoanLabel: "Tasa EA del crédito hipotecario o leasing evitado (%)",
    requirements: [
      "Carta del empleador dirigida al fondo de cesantías verificando el uso para vivienda.",
      "Promesa de compraventa, certificado de tradición y libertad o certificación de saldo hipotecario.",
      "Para mejora locativa: cotización/contrato de obra y certificado de propiedad del inmueble (tuyo o cónyuge).",
    ],
  },
  educacion: {
    label: "Educación superior (tuya, cónyuge o hijos)",
    shortTitle: "Educación Superior",
    defaultLoanLabel: "Tasa EA del crédito educativo o tarjeta evitada (%)",
    requirements: [
      "Orden de matrícula vigente expedida por institución de educación superior aprobada (o SENA / exterior).",
      "Registro civil o declaración si es para cónyuge, compañero permanente o hijos.",
      "El fondo gira el valor directamente a la entidad educativa (o al trabajador en programas específicos permitidos).",
    ],
  },
  desempleo: {
    label: "Terminación de contrato o desempleo",
    shortTitle: "Desempleo / Liquidez",
    defaultLoanLabel: "Tasa EA estimada de referencia (%)",
    requirements: [
      "Carta de terminación del contrato laboral expedida por el empleador o acta de liquidación.",
      "Documento de identidad y solicitud en línea o presencial ante tu fondo (Porvenir, Protección, Colfondos, FNA).",
      "Al quedar en tu cuenta, evalúa proteger tu reserva en cuenta remunerada EA exenta del 4x1000.",
    ],
  },
};

function sanitizePositive(value: number | undefined, fallback = 0): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return fallback;
  }
  return value;
}

/**
 * Simula el impacto financiero de retirar parcial o totalmente las cesantías en
 * Colombia para vivienda, educación o desempleo, comparándolo frente a dejar el
 * saldo en el fondo de cesantías y frente a las cuentas remuneradas EA en vivo.
 */
export function simulateCesantiasWithdrawal(
  input: CesantiasWithdrawalInput,
): CesantiasWithdrawalResult | null {
  const cesantiasBalanceCop = Math.round(sanitizePositive(input.cesantiasBalanceCop));
  if (cesantiasBalanceCop <= 0) return null;

  const requestedWithdrawal = Math.round(sanitizePositive(input.withdrawalAmountCop));
  if (requestedWithdrawal <= 0) return null;

  const withdrawalAmountCop = Math.min(requestedWithdrawal, cesantiasBalanceCop);
  const remainingInFundCop = Math.max(0, cesantiasBalanceCop - withdrawalAmountCop);

  const fundEaPercent = Math.min(sanitizePositive(input.fundEaPercent, 7.5), 30);
  const alternativeLoanEaPercent = Math.min(
    sanitizePositive(input.alternativeLoanEaPercent, 12.5),
    60,
  );
  const horizonMonths = Math.max(
    3,
    Math.min(Math.round(sanitizePositive(input.horizonMonths, 60)), 240),
  );
  const monthlyExpensesCop = Math.max(
    100_000,
    Math.round(sanitizePositive(input.monthlyExpensesCop, 2_500_000)),
  );

  const fundFactor = Math.pow(1 + fundEaPercent / 100, horizonMonths / 12);
  const lumpSumFundFinalCop = Math.round(withdrawalAmountCop * fundFactor);
  const lumpSumFundGainCop = Math.max(0, lumpSumFundFinalCop - withdrawalAmountCop);
  const remainingFundProjectedCop = Math.round(remainingInFundCop * fundFactor);

  let avoidedLoanInterestCop = 0;
  let monthlyInstallmentAvoidedCop = 0;
  let fundProjectedFinalCop = lumpSumFundFinalCop;
  let fundProjectedGainCop = lumpSumFundGainCop;

  if (input.purpose !== "desempleo") {
    if (alternativeLoanEaPercent === 0) {
      monthlyInstallmentAvoidedCop = Math.round(withdrawalAmountCop / horizonMonths);
      avoidedLoanInterestCop = 0;
    } else {
      const amortization = calcularAmortizacionFrancesa(
        withdrawalAmountCop,
        alternativeLoanEaPercent / 100,
        horizonMonths,
        0,
      );
      monthlyInstallmentAvoidedCop = amortization.tabla[0]?.cuotaTotal ?? 0;
      avoidedLoanInterestCop = amortization.total.totalinteresMensual;
    }

    // Comparación justa (mismo flujo amortizable mes a mes): interés equivalente
    // generado en el fondo sobre el capital decreciente frente al crédito evitado.
    if (fundEaPercent > 0) {
      const fundEquivalent = calcularAmortizacionFrancesa(
        withdrawalAmountCop,
        fundEaPercent / 100,
        horizonMonths,
        0,
      );
      fundProjectedGainCop = fundEquivalent.total.totalinteresMensual;
      fundProjectedFinalCop = withdrawalAmountCop + fundProjectedGainCop;
    } else {
      fundProjectedGainCop = 0;
      fundProjectedFinalCop = withdrawalAmountCop;
    }
  }

  const netAdvantageVsFundCop = avoidedLoanInterestCop - fundProjectedGainCop;

  const rankedBanks = rankProfitabilityBanks({
    profitability: input.profitability,
    capitalCop: withdrawalAmountCop,
    months: horizonMonths,
  });
  const topBank = rankedBanks[0];
  const bestBankName = topBank?.label ?? "Cuenta Remunerada Líder";
  const bestBankSlug = topBank?.key ?? "calculadora-de-rentabilidad";
  const bestBankEaPercent = topBank ? topBank.topRateDecimal * 100 : 9.5;
  const fallbackAccountSim = topBank
    ? null
    : calculatefinalAmountLulo(bestBankEaPercent, horizonMonths, withdrawalAmountCop);
  const remuneratedAccountFinalCop =
    topBank?.netFinalCop ?? fallbackAccountSim?.montoFinal ?? withdrawalAmountCop;
  const remuneratedAccountNetGainCop = Math.max(
    0,
    remuneratedAccountFinalCop - withdrawalAmountCop,
  );

  const monthsOfExpensesCovered =
    Math.round((withdrawalAmountCop / monthlyExpensesCop) * 10) / 10;

  let recommendationHeadline = "";
  let recommendationDetail = "";

  if (input.purpose === "vivienda") {
    if (netAdvantageVsFundCop > 0) {
      recommendationHeadline =
        "Conviene usar tus cesantías en vivienda o abono a hipoteca";
      recommendationDetail = `Evitas financiar ${withdrawalAmountCop.toLocaleString("es-CO")} COP al ${alternativeLoanEaPercent.toFixed(1)}% EA y ahorras ${avoidedLoanInterestCop.toLocaleString("es-CO")} COP en intereses, superando lo que rentaría ese monto en el fondo (${fundEaPercent.toFixed(1)}% EA).`;
    } else {
      recommendationHeadline =
        "Tu fondo de cesantías compite fuerte frente a la tasa del crédito";
      recommendationDetail = `Si tu crédito es de tasa muy baja (ej. subsidiada o <= ${fundEaPercent.toFixed(1)}% EA), evalúa conservar parte del saldo en el fondo o usar solo lo necesario para completar cuota inicial.`;
    }
  } else if (input.purpose === "educacion") {
    if (netAdvantageVsFundCop > 0) {
      recommendationHeadline =
        "Conviene retirar cesantías antes que endeudarte para estudiar";
      recommendationDetail = `Pagar la matrícula con cesantías evita pagar ${avoidedLoanInterestCop.toLocaleString("es-CO")} COP en intereses de crédito educativo o tarjeta al ${alternativeLoanEaPercent.toFixed(1)}% EA.`;
    } else {
      recommendationHeadline =
        "Evalúa financiación sin interés antes de tocar tus cesantías";
      recommendationDetail =
        "Si consigues financiación al 0% o tasa inferior al rendimiento de tu fondo, te conviene mantener el capital creciendo.";
    }
  } else {
    recommendationHeadline = `Tienes ${monthsOfExpensesCovered} meses de respaldo para tus gastos básicos`;
    recommendationDetail = `Si ya tienes carta de terminación y retiras tu saldo, mover la reserva que no uses este mes a ${bestBankName} (${bestBankEaPercent.toFixed(2)}% EA) genera aprox. ${remuneratedAccountNetGainCop.toLocaleString("es-CO")} COP netos tras retención del 7% en ${horizonMonths} meses.`;
  }

  return {
    purpose: input.purpose,
    cesantiasBalanceCop,
    withdrawalAmountCop,
    remainingInFundCop,
    fundEaPercent,
    alternativeLoanEaPercent,
    horizonMonths,
    fundProjectedFinalCop,
    fundProjectedGainCop,
    remainingFundProjectedCop,
    avoidedLoanInterestCop,
    monthlyInstallmentAvoidedCop,
    netAdvantageVsFundCop,
    monthlyExpensesCop,
    monthsOfExpensesCovered,
    bestBankName,
    bestBankSlug,
    bestBankEaPercent,
    remuneratedAccountFinalCop,
    remuneratedAccountNetGainCop,
    recommendationHeadline,
    recommendationDetail,
  };
}
