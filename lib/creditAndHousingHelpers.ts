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

export interface ExtraCapitalPaymentInput {
  montoPrestamoCop: number;
  tasaEaPercent: number;
  plazoMeses: number;
  abonoExtraMensualCop: number;
}

export interface ExtraCapitalPaymentResult {
  montoPrestamoCop: number;
  tasaEaPercent: number;
  plazoOriginalMeses: number;
  abonoExtraMensualCop: number;
  cuotaBaseMensualCop: number;
  interesTotalBaseCop: number;
  totalPagadoBaseCop: number;
  reduccionPlazo: {
    mesesReales: number;
    mesesAhorrados: number;
    aniosAhorrados: number;
    desembolsoMensualCop: number;
    interesTotalCop: number;
    totalPagadoCop: number;
    ahorroInteresesCop: number;
    porcentajeAhorroIntereses: number;
  };
  reduccionCuota: {
    mesesReales: number;
    cuotaMes1Cop: number;
    cuotaMitadPlazoCop: number;
    cuotaFinalCop: number;
    interesTotalCop: number;
    totalPagadoCop: number;
    ahorroInteresesCop: number;
    porcentajeAhorroIntereses: number;
  };
  ventajaPlazoSobreCuotaCop: number;
}

function calcFixedMonthlyPayment(
  principal: number,
  monthlyRate: number,
  months: number,
): number {
  if (months <= 0 || principal <= 0) return 0;
  if (monthlyRate === 0) return principal / months;
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

/**
 * Simula el impacto de abonos extraordinarios mensuales a capital comparando
 * reducción de plazo frente a reducción de cuota en Colombia (conversión EA -> MV).
 */
export function simulateExtraCapitalPayments(
  input: ExtraCapitalPaymentInput,
): ExtraCapitalPaymentResult | null {
  const montoPrestamoCop =
    Number.isFinite(input.montoPrestamoCop) && input.montoPrestamoCop > 0
      ? Math.round(input.montoPrestamoCop)
      : 0;
  const tasaEaPercent =
    Number.isFinite(input.tasaEaPercent) && input.tasaEaPercent >= 0
      ? Math.min(input.tasaEaPercent, 100)
      : -1;
  const plazoOriginalMeses =
    Number.isFinite(input.plazoMeses) && input.plazoMeses >= 2
      ? Math.min(Math.floor(input.plazoMeses), 360)
      : 0;
  const abonoExtraMensualCop =
    Number.isFinite(input.abonoExtraMensualCop) &&
    input.abonoExtraMensualCop >= 0
      ? Math.round(input.abonoExtraMensualCop)
      : -1;

  if (
    montoPrestamoCop <= 0 ||
    tasaEaPercent < 0 ||
    plazoOriginalMeses < 2 ||
    abonoExtraMensualCop < 0
  ) {
    return null;
  }

  const i = Math.pow(1 + tasaEaPercent / 100, 1 / 12) - 1;
  const cuotaBase = calcFixedMonthlyPayment(
    montoPrestamoCop,
    i,
    plazoOriginalMeses,
  );

  // Escenario base sin abonos extra
  let saldoBase = montoPrestamoCop;
  let interesBaseAcc = 0;
  let totalPagadoBaseAcc = 0;
  for (let mes = 1; mes <= plazoOriginalMeses; mes++) {
    const interes = saldoBase * i;
    const capital = Math.min(saldoBase, cuotaBase - interes);
    saldoBase -= capital;
    interesBaseAcc += interes;
    totalPagadoBaseAcc += interes + capital;
  }
  const interesTotalBaseCop = Math.round(interesBaseAcc);
  const totalPagadoBaseCop = Math.round(totalPagadoBaseAcc);

  // Escenario 1: Reducción de plazo (cuota base + abono extra fijo mientras haya saldo)
  let saldoPlazo = montoPrestamoCop;
  let mesesPlazo = 0;
  let interesPlazoAcc = 0;
  let totalPlazoAcc = 0;
  while (saldoPlazo > 0.5 && mesesPlazo < plazoOriginalMeses) {
    mesesPlazo += 1;
    const interes = saldoPlazo * i;
    const capitalObjetivo = Math.max(0, cuotaBase - interes) + abonoExtraMensualCop;
    const capitalPagado = Math.min(saldoPlazo, capitalObjetivo);
    saldoPlazo -= capitalPagado;
    interesPlazoAcc += interes;
    totalPlazoAcc += interes + capitalPagado;
  }
  const interesPlazoCop = Math.round(interesPlazoAcc);
  const ahorroInteresesPlazoCop = Math.max(
    0,
    interesTotalBaseCop - interesPlazoCop,
  );

  // Escenario 2: Reducción de cuota (se recalcula la cuota obligatoria sobre el saldo restante)
  let saldoCuota = montoPrestamoCop;
  let mesesCuota = 0;
  let interesCuotaAcc = 0;
  let totalCuotaAcc = 0;
  let cuotaMes1Cop = Math.round(cuotaBase);
  let cuotaMitadPlazoCop = Math.round(cuotaBase);
  let cuotaFinalCop = Math.round(cuotaBase);
  const midpointMonth = Math.ceil(plazoOriginalMeses / 2);

  for (let mes = 1; mes <= plazoOriginalMeses; mes++) {
    if (saldoCuota <= 0.5) break;
    mesesCuota += 1;
    const mesesRestantes = plazoOriginalMeses - mes + 1;
    const cuotaProgramada = calcFixedMonthlyPayment(
      saldoCuota,
      i,
      mesesRestantes,
    );
    const interes = saldoCuota * i;
    const capitalBase = Math.max(0, cuotaProgramada - interes);
    const capitalPagado = Math.min(
      saldoCuota,
      capitalBase + abonoExtraMensualCop,
    );
    saldoCuota -= capitalPagado;
    interesCuotaAcc += interes;
    totalCuotaAcc += interes + capitalPagado;

    const cuotaProgramadaRedondeada = Math.round(cuotaProgramada);
    if (mes === 1) cuotaMes1Cop = cuotaProgramadaRedondeada;
    if (mes <= midpointMonth) cuotaMitadPlazoCop = cuotaProgramadaRedondeada;
    cuotaFinalCop = cuotaProgramadaRedondeada;
  }

  const interesCuotaCop = Math.round(interesCuotaAcc);
  const ahorroInteresesCuotaCop = Math.max(
    0,
    interesTotalBaseCop - interesCuotaCop,
  );
  const mesesAhorrados = Math.max(0, plazoOriginalMeses - mesesPlazo);

  return {
    montoPrestamoCop,
    tasaEaPercent,
    plazoOriginalMeses,
    abonoExtraMensualCop,
    cuotaBaseMensualCop: Math.round(cuotaBase),
    interesTotalBaseCop,
    totalPagadoBaseCop,
    reduccionPlazo: {
      mesesReales: mesesPlazo,
      mesesAhorrados,
      aniosAhorrados: Number((mesesAhorrados / 12).toFixed(1)),
      desembolsoMensualCop: Math.round(cuotaBase + abonoExtraMensualCop),
      interesTotalCop: interesPlazoCop,
      totalPagadoCop: Math.round(totalPlazoAcc),
      ahorroInteresesCop: ahorroInteresesPlazoCop,
      porcentajeAhorroIntereses:
        interesTotalBaseCop > 0
          ? Number(
              ((ahorroInteresesPlazoCop / interesTotalBaseCop) * 100).toFixed(1),
            )
          : 0,
    },
    reduccionCuota: {
      mesesReales: mesesCuota,
      cuotaMes1Cop,
      cuotaMitadPlazoCop,
      cuotaFinalCop,
      interesTotalCop: interesCuotaCop,
      totalPagadoCop: Math.round(totalCuotaAcc),
      ahorroInteresesCop: ahorroInteresesCuotaCop,
      porcentajeAhorroIntereses:
        interesTotalBaseCop > 0
          ? Number(
              ((ahorroInteresesCuotaCop / interesTotalBaseCop) * 100).toFixed(1),
            )
          : 0,
    },
    ventajaPlazoSobreCuotaCop: Math.max(
      0,
      ahorroInteresesPlazoCop - ahorroInteresesCuotaCop,
    ),
  };
}

export interface PesosVsUvrInput {
  montoPrestamoCop: number;
  plazoAnios: number;
  tasaPesosEaPercent: number;
  tasaUvrSpreadEaPercent: number;
  inflacionAnualPercent: number;
}

export interface PesosVsUvrResult {
  montoPrestamoCop: number;
  plazoMeses: number;
  tasaPesosEaPercent: number;
  tasaUvrSpreadEaPercent: number;
  inflacionAnualPercent: number;
  tasaUvrEfectivaTotalEaPercent: number;
  cuotaPesosMensualCop: number;
  interesTotalPesosCop: number;
  totalPagadoPesosCop: number;
  saldoAno5PesosCop: number;
  cuotaInicialUvrCop: number;
  cuotaMitadPlazoUvrCop: number;
  cuotaFinalUvrCop: number;
  interesTotalUvrCop: number;
  totalPagadoUvrCop: number;
  saldoAno5UvrCop: number;
  diferenciaCuotaInicialCop: number;
  diferenciaTotalPagadoCop: number;
  mesCruceCuota: number | null;
  convienePesosFijos: boolean;
}

/**
 * Compara un crédito hipotecario o leasing en Pesos Cuota Fija frente a
 * UVR (tasa real sobre UVR + inflación proyectada anual IPC) en Colombia.
 */
export function comparePesosVsUvr(
  input: PesosVsUvrInput,
): PesosVsUvrResult | null {
  const montoPrestamoCop =
    Number.isFinite(input.montoPrestamoCop) && input.montoPrestamoCop > 0
      ? Math.round(input.montoPrestamoCop)
      : 0;
  const plazoAnios =
    Number.isFinite(input.plazoAnios) &&
    input.plazoAnios >= 1 &&
    input.plazoAnios <= 30
      ? Math.floor(input.plazoAnios)
      : 0;
  const tasaPesosEaPercent =
    Number.isFinite(input.tasaPesosEaPercent) && input.tasaPesosEaPercent >= 0
      ? Math.min(input.tasaPesosEaPercent, 45)
      : -1;
  const tasaUvrSpreadEaPercent =
    Number.isFinite(input.tasaUvrSpreadEaPercent) &&
    input.tasaUvrSpreadEaPercent >= 0
      ? Math.min(input.tasaUvrSpreadEaPercent, 35)
      : -1;
  const inflacionAnualPercent =
    Number.isFinite(input.inflacionAnualPercent) &&
    input.inflacionAnualPercent >= 0
      ? Math.min(input.inflacionAnualPercent, 30)
      : -1;

  if (
    montoPrestamoCop <= 0 ||
    plazoAnios <= 0 ||
    tasaPesosEaPercent < 0 ||
    tasaUvrSpreadEaPercent < 0 ||
    inflacionAnualPercent < 0
  ) {
    return null;
  }

  const plazoMeses = plazoAnios * 12;
  const ano5Mes = Math.min(60, plazoMeses);
  const midpointMes = Math.ceil(plazoMeses / 2);

  // Pesos Cuota Fija
  const iPesos = Math.pow(1 + tasaPesosEaPercent / 100, 1 / 12) - 1;
  const cuotaPesos = calcFixedMonthlyPayment(
    montoPrestamoCop,
    iPesos,
    plazoMeses,
  );
  let saldoPesos = montoPrestamoCop;
  let totalPagadoPesosAcc = 0;
  let interesTotalPesosAcc = 0;
  let saldoAno5PesosCop = 0;

  for (let mes = 1; mes <= plazoMeses; mes++) {
    const interes = saldoPesos * iPesos;
    const capital = Math.min(saldoPesos, cuotaPesos - interes);
    saldoPesos = Math.max(0, saldoPesos - capital);
    interesTotalPesosAcc += interes;
    totalPagadoPesosAcc += interes + capital;
    if (mes === ano5Mes) {
      saldoAno5PesosCop = Math.round(saldoPesos);
    }
  }

  // UVR: cuota fija en UVR ajustada mensualmente por inflación IPC
  const iUvrReal = Math.pow(1 + tasaUvrSpreadEaPercent / 100, 1 / 12) - 1;
  const iInflacion = Math.pow(1 + inflacionAnualPercent / 100, 1 / 12) - 1;
  const cuotaEnUvr = calcFixedMonthlyPayment(
    montoPrestamoCop,
    iUvrReal,
    plazoMeses,
  );

  let saldoUvr = montoPrestamoCop;
  let totalPagadoUvrAcc = 0;
  let cuotaInicialUvrCop = 0;
  let cuotaMitadPlazoUvrCop = 0;
  let cuotaFinalUvrCop = 0;
  let saldoAno5UvrCop = 0;
  let mesCruceCuota: number | null = null;

  for (let mes = 1; mes <= plazoMeses; mes++) {
    const uvrFactor = Math.pow(1 + iInflacion, mes);
    const interesUvr = saldoUvr * iUvrReal;
    const capitalUvr = Math.min(saldoUvr, cuotaEnUvr - interesUvr);
    saldoUvr = Math.max(0, saldoUvr - capitalUvr);

    const cuotaMesCop = (interesUvr + capitalUvr) * uvrFactor;
    const saldoMesCop = saldoUvr * uvrFactor;
    totalPagadoUvrAcc += cuotaMesCop;

    if (mes === 1) cuotaInicialUvrCop = Math.round(cuotaMesCop);
    if (mes === midpointMes) cuotaMitadPlazoUvrCop = Math.round(cuotaMesCop);
    if (mes === plazoMeses) cuotaFinalUvrCop = Math.round(cuotaMesCop);
    if (mes === ano5Mes) saldoAno5UvrCop = Math.round(saldoMesCop);
    if (mesCruceCuota === null && cuotaMesCop > cuotaPesos) {
      mesCruceCuota = mes;
    }
  }

  const cuotaPesosMensualCop = Math.round(cuotaPesos);
  const totalPagadoPesosCop = Math.round(totalPagadoPesosAcc);
  const totalPagadoUvrCop = Math.round(totalPagadoUvrAcc);
  const tasaUvrEfectivaTotalEaPercent = Number(
    (
      ((1 + tasaUvrSpreadEaPercent / 100) *
        (1 + inflacionAnualPercent / 100) -
        1) *
      100
    ).toFixed(2),
  );

  return {
    montoPrestamoCop,
    plazoMeses,
    tasaPesosEaPercent,
    tasaUvrSpreadEaPercent,
    inflacionAnualPercent,
    tasaUvrEfectivaTotalEaPercent,
    cuotaPesosMensualCop,
    interesTotalPesosCop: Math.round(interesTotalPesosAcc),
    totalPagadoPesosCop,
    saldoAno5PesosCop,
    cuotaInicialUvrCop,
    cuotaMitadPlazoUvrCop,
    cuotaFinalUvrCop,
    interesTotalUvrCop: Math.max(0, totalPagadoUvrCop - montoPrestamoCop),
    totalPagadoUvrCop,
    saldoAno5UvrCop,
    diferenciaCuotaInicialCop: cuotaPesosMensualCop - cuotaInicialUvrCop,
    diferenciaTotalPagadoCop: totalPagadoUvrCop - totalPagadoPesosCop,
    mesCruceCuota,
    convienePesosFijos: totalPagadoUvrCop >= totalPagadoPesosCop,
  };
}
