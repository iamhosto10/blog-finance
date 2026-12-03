import { calcularAmortizacionFrancesa } from "./utils";

export interface DebtBuyoutInput {
  saldoActualCop: number;
  tasaActualEaPercent: number;
  tasaNuevaEaPercent: number;
  plazoMeses: number;
  costoMensualActualCop?: number;
  costoMensualNuevoCop?: number;
}

export interface DebtBuyoutResult {
  saldoActualCop: number;
  tasaActualEaPercent: number;
  tasaNuevaEaPercent: number;
  plazoMeses: number;
  cuotaActualMensualCop: number;
  cuotaNuevaMensualCop: number;
  interesTotalActualCop: number;
  interesTotalNuevoCop: number;
  totalPagadoActualCop: number;
  totalPagadoNuevoCop: number;
  ahorroMensualCuotaCop: number;
  ahorroInteresesCop: number;
  ahorroNetoTotalCop: number;
  reduccionTasaPuntos: number;
  porcentajeAhorroIntereses: number;
  convieneCompraCartera: boolean;
}

function simulateFixedLoanTotal(
  saldoCop: number,
  tasaEaPercent: number,
  plazoMeses: number,
  costoMensualCop: number,
): { cuotaMensualCop: number; interesTotalCop: number; totalPagadoCop: number } {
  if (tasaEaPercent === 0) {
    const cuotaBase = saldoCop / plazoMeses;
    const cuotaMensualCop = Math.round(cuotaBase + costoMensualCop);
    return {
      cuotaMensualCop,
      interesTotalCop: 0,
      totalPagadoCop: Math.round(saldoCop + costoMensualCop * plazoMeses),
    };
  }

  const plan = calcularAmortizacionFrancesa(
    saldoCop,
    tasaEaPercent / 100,
    plazoMeses,
    costoMensualCop,
  );
  const cuotaMensualCop = plan.tabla[0]?.cuotaTotal ?? 0;
  return {
    cuotaMensualCop,
    interesTotalCop: plan.total.totalinteresMensual,
    totalPagadoCop: plan.total.totalcuotaTotal,
  };
}

/**
 * Compara mantener una tarjeta o crédito actual frente a una compra de cartera
 * en Colombia con conversión EA -> MV y costos mensuales fijos (cuota de manejo/seguro).
 */
export function simulateDebtBuyout(
  input: DebtBuyoutInput,
): DebtBuyoutResult | null {
  const saldoActualCop =
    Number.isFinite(input.saldoActualCop) && input.saldoActualCop > 0
      ? Math.round(input.saldoActualCop)
      : 0;
  const plazoMeses =
    Number.isFinite(input.plazoMeses) && input.plazoMeses >= 2
      ? Math.min(Math.floor(input.plazoMeses), 120)
      : 0;
  const tasaActualEaPercent =
    Number.isFinite(input.tasaActualEaPercent) && input.tasaActualEaPercent >= 0
      ? Math.min(input.tasaActualEaPercent, 100)
      : -1;
  const tasaNuevaEaPercent =
    Number.isFinite(input.tasaNuevaEaPercent) && input.tasaNuevaEaPercent >= 0
      ? Math.min(input.tasaNuevaEaPercent, 100)
      : -1;

  if (
    saldoActualCop <= 0 ||
    plazoMeses < 2 ||
    tasaActualEaPercent < 0 ||
    tasaNuevaEaPercent < 0
  ) {
    return null;
  }

  const costoMensualActualCop =
    Number.isFinite(input.costoMensualActualCop) &&
    (input.costoMensualActualCop ?? 0) > 0
      ? Math.round(input.costoMensualActualCop!)
      : 0;
  const costoMensualNuevoCop =
    Number.isFinite(input.costoMensualNuevoCop) &&
    (input.costoMensualNuevoCop ?? 0) > 0
      ? Math.round(input.costoMensualNuevoCop!)
      : 0;

  const currentLoan = simulateFixedLoanTotal(
    saldoActualCop,
    tasaActualEaPercent,
    plazoMeses,
    costoMensualActualCop,
  );
  const newLoan = simulateFixedLoanTotal(
    saldoActualCop,
    tasaNuevaEaPercent,
    plazoMeses,
    costoMensualNuevoCop,
  );

  const ahorroMensualCuotaCop =
    currentLoan.cuotaMensualCop - newLoan.cuotaMensualCop;
  const ahorroInteresesCop =
    currentLoan.interesTotalCop - newLoan.interesTotalCop;
  const ahorroNetoTotalCop =
    currentLoan.totalPagadoCop - newLoan.totalPagadoCop;
  const reduccionTasaPuntos = Number(
    (tasaActualEaPercent - tasaNuevaEaPercent).toFixed(2),
  );
  const porcentajeAhorroIntereses =
    currentLoan.interesTotalCop > 0
      ? Number(
          ((ahorroInteresesCop / currentLoan.interesTotalCop) * 100).toFixed(1),
        )
      : 0;

  return {
    saldoActualCop,
    tasaActualEaPercent,
    tasaNuevaEaPercent,
    plazoMeses,
    cuotaActualMensualCop: currentLoan.cuotaMensualCop,
    cuotaNuevaMensualCop: newLoan.cuotaMensualCop,
    interesTotalActualCop: currentLoan.interesTotalCop,
    interesTotalNuevoCop: newLoan.interesTotalCop,
    totalPagadoActualCop: currentLoan.totalPagadoCop,
    totalPagadoNuevoCop: newLoan.totalPagadoCop,
    ahorroMensualCuotaCop,
    ahorroInteresesCop,
    ahorroNetoTotalCop,
    reduccionTasaPuntos,
    porcentajeAhorroIntereses,
    convieneCompraCartera: ahorroNetoTotalCop > 0,
  };
}

export type HousingModality = "hipotecario" | "leasing" | "vis";

export interface HousingClosingPlanInput {
  valorViviendaCop: number;
  modalidad: HousingModality;
  cuotaInicialPorcentaje: number;
  subsidioCop?: number;
  cesantiasYAhorroCop?: number;
  porcentajeGastosCierre?: number;
  tasaInteresAnualPercent: number;
  plazoAnios: number;
  ahorroMensualCop?: number;
}

export interface HousingClosingPlanResult {
  valorViviendaCop: number;
  modalidad: HousingModality;
  cuotaInicialPorcentaje: number;
  cuotaInicialTotalCop: number;
  subsidioAplicadoCop: number;
  cesantiasYAhorroCop: number;
  cuotaInicialPendienteCop: number;
  gastosCierreEstimadosCop: number;
  efectivoTotalNecesarioCop: number;
  montoAFinanciarCop: number;
  porcentajeFinanciacion: number;
  cuotaMensualEstimadaCop: number;
  ingresoHogarRecomendadoCop: number;
  mesesParaCompletarMeta: number | null;
}

/**
 * Estima la ruta real de compra de vivienda en Colombia: cuota inicial,
 * descuento de subsidio y cesantías, gastos de cierre/escrituración y cuota mensual.
 */
export function calculateHousingClosingPlan(
  input: HousingClosingPlanInput,
): HousingClosingPlanResult | null {
  const valorViviendaCop =
    Number.isFinite(input.valorViviendaCop) && input.valorViviendaCop > 0
      ? Math.round(input.valorViviendaCop)
      : 0;
  const cuotaInicialPorcentaje =
    Number.isFinite(input.cuotaInicialPorcentaje) &&
    input.cuotaInicialPorcentaje >= 5 &&
    input.cuotaInicialPorcentaje <= 90
      ? input.cuotaInicialPorcentaje
      : 0;
  const tasaInteresAnualPercent =
    Number.isFinite(input.tasaInteresAnualPercent) &&
    input.tasaInteresAnualPercent >= 0
      ? Math.min(input.tasaInteresAnualPercent, 45)
      : -1;
  const plazoAnios =
    Number.isFinite(input.plazoAnios) &&
    input.plazoAnios >= 1 &&
    input.plazoAnios <= 30
      ? Math.floor(input.plazoAnios)
      : 0;

  if (
    valorViviendaCop <= 0 ||
    cuotaInicialPorcentaje <= 0 ||
    tasaInteresAnualPercent < 0 ||
    plazoAnios <= 0
  ) {
    return null;
  }

  const subsidioCop =
    Number.isFinite(input.subsidioCop) && (input.subsidioCop ?? 0) > 0
      ? Math.round(input.subsidioCop!)
      : 0;
  const cesantiasYAhorroCop =
    Number.isFinite(input.cesantiasYAhorroCop) &&
    (input.cesantiasYAhorroCop ?? 0) > 0
      ? Math.round(input.cesantiasYAhorroCop!)
      : 0;
  const porcentajeGastosCierre =
    Number.isFinite(input.porcentajeGastosCierre) &&
    (input.porcentajeGastosCierre ?? 0) >= 0
      ? Math.min(input.porcentajeGastosCierre!, 10)
      : 2.5;

  const cuotaInicialTotalCop = Math.round(
    (valorViviendaCop * cuotaInicialPorcentaje) / 100,
  );
  // El subsidio complementa la cuota inicial o reduce el valor a financiar hasta cubrir la inicial.
  const subsidioAplicadoCop = Math.min(subsidioCop, valorViviendaCop);
  const montoAFinanciarCop = Math.max(
    0,
    valorViviendaCop - cuotaInicialTotalCop - Math.max(0, subsidioAplicadoCop - cuotaInicialTotalCop),
  );
  const cuotaInicialPendienteCop = Math.max(
    0,
    cuotaInicialTotalCop - subsidioAplicadoCop - cesantiasYAhorroCop,
  );
  const gastosCierreEstimadosCop = Math.round(
    (valorViviendaCop * porcentajeGastosCierre) / 100,
  );
  const efectivoTotalNecesarioCop =
    cuotaInicialPendienteCop + gastosCierreEstimadosCop;

  const meses = plazoAnios * 12;
  const tasaMensual = tasaInteresAnualPercent / 100 / 12;
  let cuotaMensualEstimadaCop = 0;

  if (montoAFinanciarCop > 0) {
    if (tasaMensual === 0) {
      cuotaMensualEstimadaCop = Math.round(montoAFinanciarCop / meses);
    } else {
      cuotaMensualEstimadaCop = Math.round(
        (montoAFinanciarCop * tasaMensual) /
          (1 - Math.pow(1 + tasaMensual, -meses)),
      );
    }
  }

  // Regla prudencial del 30% del ingreso neto mensual del hogar para cuota habitacional.
  const ingresoHogarRecomendadoCop =
    cuotaMensualEstimadaCop > 0
      ? Math.round(cuotaMensualEstimadaCop / 0.3)
      : 0;

  const ahorroMensualCop =
    Number.isFinite(input.ahorroMensualCop) && (input.ahorroMensualCop ?? 0) > 0
      ? Math.round(input.ahorroMensualCop!)
      : 0;
  const mesesParaCompletarMeta =
    efectivoTotalNecesarioCop === 0
      ? 0
      : ahorroMensualCop > 0
        ? Math.ceil(efectivoTotalNecesarioCop / ahorroMensualCop)
        : null;

  return {
    valorViviendaCop,
    modalidad: input.modalidad,
    cuotaInicialPorcentaje,
    cuotaInicialTotalCop,
    subsidioAplicadoCop,
    cesantiasYAhorroCop,
    cuotaInicialPendienteCop,
    gastosCierreEstimadosCop,
    efectivoTotalNecesarioCop,
    montoAFinanciarCop,
    porcentajeFinanciacion: Number(
      ((montoAFinanciarCop / valorViviendaCop) * 100).toFixed(1),
    ),
    cuotaMensualEstimadaCop,
    ingresoHogarRecomendadoCop,
    mesesParaCompletarMeta,
  };
}
