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
  montoCop: number;
  tasaEaPercent: number;
  plazoMeses: number;
  abonoExtraMensualCop: number;
}

export interface ExtraCapitalScenarioBase {
  cuotaMensualCop: number;
  totalInteresesCop: number;
  totalPagadoCop: number;
  plazoMeses: number;
}

export interface ExtraCapitalReduceTermSummary {
  plazoMeses: number;
  mesesAhorrados: number;
  aniosAhorrados: number;
  cuotaTotalMensualCop: number;
  totalInteresesCop: number;
  ahorroInteresesCop: number;
  porcentajeAhorroIntereses: number;
  totalPagadoCop: number;
}

export interface ExtraCapitalReduceInstallmentSummary {
  plazoMeses: number;
  cuotaInicialConExtraCop: number;
  cuotaMes12Cop: number;
  cuotaFinalCop: number;
  totalInteresesCop: number;
  ahorroInteresesCop: number;
  porcentajeAhorroIntereses: number;
  totalPagadoCop: number;
}

export interface ExtraCapitalPaymentResult {
  montoCop: number;
  tasaEaPercent: number;
  plazoOriginalMeses: number;
  abonoExtraMensualCop: number;
  base: ExtraCapitalScenarioBase;
  reduceTerm: ExtraCapitalReduceTermSummary;
  reduceInstallment: ExtraCapitalReduceInstallmentSummary;
}

export interface ExtraCapitalPreset {
  id: string;
  label: string;
  montoCop: number;
  tasaEaPercent: number;
  plazoMeses: number;
  abonoExtraMensualCop: number;
}

export const EXTRA_PAYMENT_PRESETS: ExtraCapitalPreset[] = [
  {
    id: "tarjeta-8m",
    label: "Tarjeta $8M @ 28% + $150k/mes",
    montoCop: 8_000_000,
    tasaEaPercent: 28,
    plazoMeses: 24,
    abonoExtraMensualCop: 150_000,
  },
  {
    id: "credito-25m",
    label: "Crédito $25M @ 19.5% + $300k/mes",
    montoCop: 25_000_000,
    tasaEaPercent: 19.5,
    plazoMeses: 48,
    abonoExtraMensualCop: 300_000,
  },
  {
    id: "hipoteca-180m",
    label: "Vivienda $180M @ 12% + $450k/mes",
    montoCop: 180_000_000,
    tasaEaPercent: 12,
    plazoMeses: 240,
    abonoExtraMensualCop: 450_000,
  },
];

function computeMonthlyPayment(
  principal: number,
  monthlyRate: number,
  months: number,
): number {
  if (months <= 0 || principal <= 0) return 0;
  if (monthlyRate === 0) return principal / months;
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

/**
 * Simula el impacto de hacer abonos mensuales extraordinarios a capital en Colombia
 * comparando la estrategia de reducir plazo vs. reducir el valor de la cuota.
 */
export function simulateExtraCapitalPayments(
  input: ExtraCapitalPaymentInput,
): ExtraCapitalPaymentResult | null {
  const montoCop =
    Number.isFinite(input.montoCop) && input.montoCop > 0
      ? Math.round(input.montoCop)
      : 0;
  const tasaEaPercent =
    Number.isFinite(input.tasaEaPercent) && input.tasaEaPercent >= 0
      ? Math.min(input.tasaEaPercent, 100)
      : -1;
  const plazoMeses =
    Number.isFinite(input.plazoMeses) && input.plazoMeses >= 2
      ? Math.min(Math.floor(input.plazoMeses), 360)
      : 0;
  const abonoExtraMensualCop =
    Number.isFinite(input.abonoExtraMensualCop) &&
    input.abonoExtraMensualCop >= 0
      ? Math.round(input.abonoExtraMensualCop)
      : -1;

  if (
    montoCop <= 0 ||
    tasaEaPercent < 0 ||
    plazoMeses < 2 ||
    abonoExtraMensualCop < 0
  ) {
    return null;
  }

  const monthlyRate =
    tasaEaPercent === 0 ? 0 : Math.pow(1 + tasaEaPercent / 100, 1 / 12) - 1;
  const baseInstallment = computeMonthlyPayment(
    montoCop,
    monthlyRate,
    plazoMeses,
  );
  const baseTotalPaid = baseInstallment * plazoMeses;
  const baseTotalInterest = Math.max(0, baseTotalPaid - montoCop);

  // Estrategia 1: Reducir plazo (mantener cuota base + abono extra constante)
  let balanceTerm = montoCop;
  let totalInterestTerm = 0;
  let totalPaidTerm = 0;
  let actualMonthsTerm = 0;

  while (balanceTerm > 0.5 && actualMonthsTerm < plazoMeses) {
    actualMonthsTerm += 1;
    const interest = balanceTerm * monthlyRate;
    const desiredPayment = baseInstallment + abonoExtraMensualCop;
    const maxPayoff = balanceTerm + interest;
    const payment = Math.min(desiredPayment, maxPayoff);
    const principalPaid = payment - interest;

    totalInterestTerm += interest;
    totalPaidTerm += payment;
    balanceTerm = Math.max(0, balanceTerm - principalPaid);
  }

  // Estrategia 2: Reducir cuota (reamortizando mensualmente sobre el plazo restante)
  let balanceInstallment = montoCop;
  let totalInterestInstallment = 0;
  let totalPaidInstallment = 0;
  let actualMonthsInstallment = 0;
  let firstInstallmentWithExtra = baseInstallment + abonoExtraMensualCop;
  let month12Installment = 0;
  let lastInstallment = 0;

  for (let m = 1; m <= plazoMeses && balanceInstallment > 0.5; m++) {
    actualMonthsInstallment = m;
    const remainingMonths = plazoMeses - m + 1;
    const interest = balanceInstallment * monthlyRate;
    const scheduledPayment = computeMonthlyPayment(
      balanceInstallment,
      monthlyRate,
      remainingMonths,
    );
    const desiredPayment = scheduledPayment + abonoExtraMensualCop;
    const maxPayoff = balanceInstallment + interest;
    const payment = Math.min(desiredPayment, maxPayoff);
    const principalPaid = payment - interest;

    if (m === 1) {
      firstInstallmentWithExtra = payment;
    }
    if (m === Math.min(12, plazoMeses)) {
      month12Installment = scheduledPayment;
    }
    lastInstallment = scheduledPayment;

    totalInterestInstallment += interest;
    totalPaidInstallment += payment;
    balanceInstallment = Math.max(0, balanceInstallment - principalPaid);
  }

  if (month12Installment === 0) {
    month12Installment = lastInstallment;
  }

  const ahorroInteresesTerm = Math.max(
    0,
    Math.round(baseTotalInterest - totalInterestTerm),
  );
  const ahorroInteresesInstallment = Math.max(
    0,
    Math.round(baseTotalInterest - totalInterestInstallment),
  );
  const mesesAhorrados = Math.max(0, plazoMeses - actualMonthsTerm);

  return {
    montoCop,
    tasaEaPercent,
    plazoOriginalMeses: plazoMeses,
    abonoExtraMensualCop,
    base: {
      cuotaMensualCop: Math.round(baseInstallment),
      totalInteresesCop: Math.round(baseTotalInterest),
      totalPagadoCop: Math.round(baseTotalPaid),
      plazoMeses,
    },
    reduceTerm: {
      plazoMeses: actualMonthsTerm,
      mesesAhorrados,
      aniosAhorrados: Number((mesesAhorrados / 12).toFixed(1)),
      cuotaTotalMensualCop: Math.round(
        Math.min(
          baseInstallment + abonoExtraMensualCop,
          montoCop * (1 + monthlyRate),
        ),
      ),
      totalInteresesCop: Math.round(totalInterestTerm),
      ahorroInteresesCop: ahorroInteresesTerm,
      porcentajeAhorroIntereses:
        baseTotalInterest > 0
          ? Number(((ahorroInteresesTerm / baseTotalInterest) * 100).toFixed(1))
          : 0,
      totalPagadoCop: Math.round(totalPaidTerm),
    },
    reduceInstallment: {
      plazoMeses: actualMonthsInstallment,
      cuotaInicialConExtraCop: Math.round(firstInstallmentWithExtra),
      cuotaMes12Cop: Math.round(month12Installment),
      cuotaFinalCop: Math.round(lastInstallment),
      totalInteresesCop: Math.round(totalInterestInstallment),
      ahorroInteresesCop: ahorroInteresesInstallment,
      porcentajeAhorroIntereses:
        baseTotalInterest > 0
          ? Number(
              ((ahorroInteresesInstallment / baseTotalInterest) * 100).toFixed(
                1,
              ),
            )
          : 0,
      totalPagadoCop: Math.round(totalPaidInstallment),
    },
  };
}

export interface PesosVsUvrInput {
  montoFinanciarCop: number;
  plazoAnios: number;
  tasaPesosEaPercent: number;
  tasaUvrSpreadPercent: number;
  inflacionAnualPercent: number;
}

export interface PesosVsUvrResult {
  montoFinanciarCop: number;
  plazoAnios: number;
  plazoMeses: number;
  tasaPesosEaPercent: number;
  tasaUvrSpreadPercent: number;
  inflacionAnualPercent: number;
  tasaUvrCombinadaEaPercent: number;
  cuotaPesosCop: number;
  totalInteresesPesosCop: number;
  totalPagadoPesosCop: number;
  cuotaMes1UvrCop: number;
  cuotaAnio5UvrCop: number;
  cuotaFinalUvrCop: number;
  totalInteresesUvrCop: number;
  totalPagadoUvrCop: number;
  ahorroInicialMes1UvrCop: number;
  diferenciaTotalPagadoCop: number;
  mesCruceCuota: number | null;
  convienePesosEnTotal: boolean;
}

export const INFLATION_SCENARIOS_CO = [
  { id: "baja", label: "IPC 3.5% (Meta baja)", inflacionAnualPercent: 3.5 },
  { id: "base", label: "IPC 5.0% (Moderado)", inflacionAnualPercent: 5.0 },
  { id: "alta", label: "IPC 7.0% (Presión alta)", inflacionAnualPercent: 7.0 },
];

/**
 * Compara un crédito de vivienda en Pesos Cuota Fija frente a UVR Cuota Fija
 * proyectando el ajuste mensual de la UVR según la inflación anual (IPC).
 */
export function comparePesosVsUvr(
  input: PesosVsUvrInput,
): PesosVsUvrResult | null {
  const montoFinanciarCop =
    Number.isFinite(input.montoFinanciarCop) && input.montoFinanciarCop > 0
      ? Math.round(input.montoFinanciarCop)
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
  const tasaUvrSpreadPercent =
    Number.isFinite(input.tasaUvrSpreadPercent) &&
    input.tasaUvrSpreadPercent >= 0
      ? Math.min(input.tasaUvrSpreadPercent, 30)
      : -1;
  const inflacionAnualPercent =
    Number.isFinite(input.inflacionAnualPercent) &&
    input.inflacionAnualPercent >= 0
      ? Math.min(input.inflacionAnualPercent, 30)
      : -1;

  if (
    montoFinanciarCop <= 0 ||
    plazoAnios <= 0 ||
    tasaPesosEaPercent < 0 ||
    tasaUvrSpreadPercent < 0 ||
    inflacionAnualPercent < 0
  ) {
    return null;
  }

  const plazoMeses = plazoAnios * 12;

  const monthlyPesosRate =
    tasaPesosEaPercent === 0
      ? 0
      : Math.pow(1 + tasaPesosEaPercent / 100, 1 / 12) - 1;
  const cuotaPesosRaw = computeMonthlyPayment(
    montoFinanciarCop,
    monthlyPesosRate,
    plazoMeses,
  );
  const totalPagadoPesos = cuotaPesosRaw * plazoMeses;
  const totalInteresesPesos = Math.max(0, totalPagadoPesos - montoFinanciarCop);

  // En UVR Cuota Fija, la cuota es constante en unidades UVR usando la tasa real.
  const monthlyUvrRealRate =
    tasaUvrSpreadPercent === 0
      ? 0
      : Math.pow(1 + tasaUvrSpreadPercent / 100, 1 / 12) - 1;
  const monthlyInflationFactor = Math.pow(
    1 + inflacionAnualPercent / 100,
    1 / 12,
  );
  const baseUvrInstallment = computeMonthlyPayment(
    montoFinanciarCop,
    monthlyUvrRealRate,
    plazoMeses,
  );

  let totalPagadoUvr = 0;
  let mesCruceCuota: number | null = null;
  const year5Month = Math.min(60, plazoMeses);
  let cuotaAnio5Uvr = baseUvrInstallment;

  for (let m = 1; m <= plazoMeses; m++) {
    const uvrFactor = Math.pow(monthlyInflationFactor, m);
    const cuotaMesCop = baseUvrInstallment * uvrFactor;
    totalPagadoUvr += cuotaMesCop;
    if (m === year5Month) {
      cuotaAnio5Uvr = cuotaMesCop;
    }
    if (mesCruceCuota === null && cuotaMesCop > cuotaPesosRaw) {
      mesCruceCuota = m;
    }
  }

  const cuotaMes1Uvr = baseUvrInstallment * monthlyInflationFactor;
  const cuotaFinalUvr =
    baseUvrInstallment * Math.pow(monthlyInflationFactor, plazoMeses);
  const totalInteresesUvr = Math.max(0, totalPagadoUvr - montoFinanciarCop);
  const tasaUvrCombinadaEaPercent = Number(
    (
      ((1 + tasaUvrSpreadPercent / 100) * (1 + inflacionAnualPercent / 100) -
        1) *
      100
    ).toFixed(2),
  );

  const cuotaPesosCop = Math.round(cuotaPesosRaw);
  const cuotaMes1UvrCop = Math.round(cuotaMes1Uvr);
  const totalPagadoPesosCop = Math.round(totalPagadoPesos);
  const totalPagadoUvrCop = Math.round(totalPagadoUvr);

  return {
    montoFinanciarCop,
    plazoAnios,
    plazoMeses,
    tasaPesosEaPercent,
    tasaUvrSpreadPercent,
    inflacionAnualPercent,
    tasaUvrCombinadaEaPercent,
    cuotaPesosCop,
    totalInteresesPesosCop: Math.round(totalInteresesPesos),
    totalPagadoPesosCop,
    cuotaMes1UvrCop,
    cuotaAnio5UvrCop: Math.round(cuotaAnio5Uvr),
    cuotaFinalUvrCop: Math.round(cuotaFinalUvr),
    totalInteresesUvrCop: Math.round(totalInteresesUvr),
    totalPagadoUvrCop,
    ahorroInicialMes1UvrCop: cuotaPesosCop - cuotaMes1UvrCop,
    diferenciaTotalPagadoCop: totalPagadoUvrCop - totalPagadoPesosCop,
    mesCruceCuota,
    convienePesosEnTotal: totalPagadoPesosCop <= totalPagadoUvrCop,
  };
}
