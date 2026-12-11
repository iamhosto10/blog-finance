import { describe, expect, it } from "vitest";
import {
  calculateHousingClosingPlan,
  comparePesosVsUvr,
  DEBT_PLANNER_PRESETS,
  simulateDebtBuyout,
  simulateDebtSnowballVsAvalanche,
  simulateExtraCapitalPayments,
} from "../lib/creditAndHousingHelpers";

describe("Simulador de compra de cartera (simulateDebtBuyout)", () => {
  it("retorna null cuando el saldo o plazo son inválidos", () => {
    expect(
      simulateDebtBuyout({
        saldoActualCop: 0,
        tasaActualEaPercent: 28,
        tasaNuevaEaPercent: 17,
        plazoMeses: 24,
      }),
    ).toBeNull();

    expect(
      simulateDebtBuyout({
        saldoActualCop: 8_000_000,
        tasaActualEaPercent: 28,
        tasaNuevaEaPercent: 17,
        plazoMeses: 1,
      }),
    ).toBeNull();
  });

  it("calcula el ahorro en cuota, intereses y neto total al bajar tasa y cuota de manejo", () => {
    const result = simulateDebtBuyout({
      saldoActualCop: 8_000_000,
      tasaActualEaPercent: 28.5,
      tasaNuevaEaPercent: 16.9,
      plazoMeses: 24,
      costoMensualActualCop: 29_900,
      costoMensualNuevoCop: 0,
    });

    expect(result).not.toBeNull();
    expect(result!.convieneCompraCartera).toBe(true);
    expect(result!.reduccionTasaPuntos).toBeCloseTo(11.6, 1);
    expect(result!.ahorroMensualCuotaCop).toBeGreaterThan(60_000);
    expect(result!.ahorroInteresesCop).toBeGreaterThan(800_000);
    expect(result!.ahorroNetoTotalCop).toBeGreaterThan(
      result!.ahorroInteresesCop,
    );
    expect(result!.porcentajeAhorroIntereses).toBeGreaterThan(35);
  });

  it("indica que no conviene cuando la nueva oferta tiene mayor costo total", () => {
    const result = simulateDebtBuyout({
      saldoActualCop: 5_000_000,
      tasaActualEaPercent: 15,
      tasaNuevaEaPercent: 14.5,
      plazoMeses: 12,
      costoMensualActualCop: 0,
      costoMensualNuevoCop: 35_000,
    });

    expect(result).not.toBeNull();
    expect(result!.convieneCompraCartera).toBe(false);
    expect(result!.ahorroNetoTotalCop).toBeLessThan(0);
  });
});

describe("Planificador de cuota inicial y vivienda (calculateHousingClosingPlan)", () => {
  it("retorna null si los parámetros obligatorios son inválidos", () => {
    expect(
      calculateHousingClosingPlan({
        valorViviendaCop: 0,
        modalidad: "hipotecario",
        cuotaInicialPorcentaje: 30,
        tasaInteresAnualPercent: 11.5,
        plazoAnios: 20,
      }),
    ).toBeNull();

    expect(
      calculateHousingClosingPlan({
        valorViviendaCop: 200_000_000,
        modalidad: "leasing",
        cuotaInicialPorcentaje: 20,
        tasaInteresAnualPercent: 11,
        plazoAnios: 0,
      }),
    ).toBeNull();
  });

  it("calcula cuota inicial pendiente, gastos de cierre, financiación y meses de meta", () => {
    const plan = calculateHousingClosingPlan({
      valorViviendaCop: 200_000_000,
      modalidad: "vis",
      cuotaInicialPorcentaje: 30,
      subsidioCop: 26_000_000,
      cesantiasYAhorroCop: 14_000_000,
      porcentajeGastosCierre: 2.5,
      tasaInteresAnualPercent: 11.5,
      plazoAnios: 20,
      ahorroMensualCop: 2_000_000,
    });

    expect(plan).not.toBeNull();
    expect(plan!.cuotaInicialTotalCop).toBe(60_000_000);
    expect(plan!.cuotaInicialPendienteCop).toBe(20_000_000);
    expect(plan!.gastosCierreEstimadosCop).toBe(5_000_000);
    expect(plan!.efectivoTotalNecesarioCop).toBe(25_000_000);
    expect(plan!.montoAFinanciarCop).toBe(140_000_000);
    expect(plan!.porcentajeFinanciacion).toBeCloseTo(70, 1);
    expect(plan!.cuotaMensualEstimadaCop).toBeGreaterThan(1_400_000);
    expect(plan!.ingresoHogarRecomendadoCop).toBe(
      Math.round(plan!.cuotaMensualEstimadaCop / 0.3),
    );
    expect(plan!.mesesParaCompletarMeta).toBe(13);
  });

  it("permite que el subsidio y cesantías cubran el 100% de la cuota inicial sin quedar negativo", () => {
    const plan = calculateHousingClosingPlan({
      valorViviendaCop: 160_000_000,
      modalidad: "leasing",
      cuotaInicialPorcentaje: 20,
      subsidioCop: 30_000_000,
      cesantiasYAhorroCop: 15_000_000,
      porcentajeGastosCierre: 2,
      tasaInteresAnualPercent: 10.8,
      plazoAnios: 15,
      ahorroMensualCop: 1_000_000,
    });

    expect(plan).not.toBeNull();
    expect(plan!.cuotaInicialPendienteCop).toBe(0);
    expect(plan!.gastosCierreEstimadosCop).toBe(3_200_000);
    expect(plan!.efectivoTotalNecesarioCop).toBe(3_200_000);
    expect(plan!.mesesParaCompletarMeta).toBe(4);
  });
});

describe("Simulador de abonos extraordinarios a capital (simulateExtraCapitalPayments)", () => {
  it("retorna null ante parámetros inválidos", () => {
    expect(
      simulateExtraCapitalPayments({
        montoCop: 0,
        tasaEaPercent: 19,
        plazoMeses: 36,
        abonoExtraMensualCop: 200_000,
      }),
    ).toBeNull();

    expect(
      simulateExtraCapitalPayments({
        montoCop: 10_000_000,
        tasaEaPercent: 19,
        plazoMeses: 1,
        abonoExtraMensualCop: 200_000,
      }),
    ).toBeNull();
  });

  it("muestra que reducir plazo ahorra más intereses y meses que reducir cuota", () => {
    const res = simulateExtraCapitalPayments({
      montoCop: 25_000_000,
      tasaEaPercent: 19.5,
      plazoMeses: 48,
      abonoExtraMensualCop: 300_000,
    });

    expect(res).not.toBeNull();
    expect(res!.reduceTerm.mesesAhorrados).toBeGreaterThan(10);
    expect(res!.reduceTerm.plazoMeses).toBeLessThan(res!.base.plazoMeses);
    expect(res!.reduceTerm.ahorroInteresesCop).toBeGreaterThan(
      res!.reduceInstallment.ahorroInteresesCop,
    );
    expect(res!.reduceInstallment.cuotaFinalCop).toBeLessThan(
      res!.base.cuotaMensualCop,
    );
  });
});

describe("Comparativa Pesos Cuota Fija vs. UVR (comparePesosVsUvr)", () => {
  it("retorna null si el monto o plazo son inválidos", () => {
    expect(
      comparePesosVsUvr({
        montoFinanciarCop: -100,
        plazoAnios: 20,
        tasaPesosEaPercent: 12,
        tasaUvrSpreadPercent: 6.5,
        inflacionAnualPercent: 5,
      }),
    ).toBeNull();
  });

  it("modela menor cuota inicial en UVR, mes de cruce y mayor costo nominal si sube el IPC", () => {
    const baseCase = comparePesosVsUvr({
      montoFinanciarCop: 180_000_000,
      plazoAnios: 20,
      tasaPesosEaPercent: 12.2,
      tasaUvrSpreadPercent: 6.5,
      inflacionAnualPercent: 5.0,
    });

    expect(baseCase).not.toBeNull();
    expect(baseCase!.cuotaMes1UvrCop).toBeLessThan(baseCase!.cuotaPesosCop);
    expect(baseCase!.cuotaFinalUvrCop).toBeGreaterThan(baseCase!.cuotaPesosCop);
    expect(baseCase!.mesCruceCuota).not.toBeNull();
    expect(baseCase!.mesCruceCuota!).toBeGreaterThan(12);

    const highInflation = comparePesosVsUvr({
      montoFinanciarCop: 180_000_000,
      plazoAnios: 20,
      tasaPesosEaPercent: 12.2,
      tasaUvrSpreadPercent: 6.5,
      inflacionAnualPercent: 7.5,
    });

    expect(highInflation!.convienePesosEnTotal).toBe(true);
    expect(highInflation!.totalPagadoUvrCop).toBeGreaterThan(
      baseCase!.totalPagadoUvrCop,
    );
  });
});

describe("Planificador multi-deuda Avalancha vs. Bola de Nieve (simulateDebtSnowballVsAvalanche)", () => {
  it("retorna null si no hay deudas válidas", () => {
    expect(simulateDebtSnowballVsAvalanche([], 200_000)).toBeNull();
    expect(
      simulateDebtSnowballVsAvalanche(
        [
          {
            id: "d1",
            name: "Vacía",
            balanceCop: 0,
            eaPercent: 25,
            minimumPaymentCop: 100_000,
          },
        ],
        100_000,
      ),
    ).toBeNull();
  });

  it("muestra que Avalancha ahorra intereses frente a Bola de Nieve cuando la deuda grande tiene mayor tasa", () => {
    const result = simulateDebtSnowballVsAvalanche(
      [
        {
          id: "d-high-rate-big",
          name: "Tarjeta cara",
          balanceCop: 6_000_000,
          eaPercent: 29.0,
          minimumPaymentCop: 250_000,
        },
        {
          id: "d-low-rate-small",
          name: "Crédito pequeño barato",
          balanceCop: 1_500_000,
          eaPercent: 12.0,
          minimumPaymentCop: 100_000,
        },
      ],
      300_000,
    );

    expect(result).not.toBeNull();
    expect(result!.debtCount).toBe(2);
    expect(result!.avalanche.totalInterestCop).toBeLessThan(
      result!.snowball.totalInterestCop,
    );
    expect(result!.interestSavedWithAvalancheVsSnowballCop).toBeGreaterThan(0);
    expect(result!.recommendedStrategy).toBe("avalanche");
    expect(result!.snowball.payoffOrder[0].id).toBe("d-low-rate-small");
    expect(result!.avalanche.payoffOrder[0].id).toBe("d-high-rate-big");
    expect(result!.monthsSavedWithExtra).toBeGreaterThan(0);
    expect(result!.interestSavedWithExtraCop).toBeGreaterThan(0);
  });

  it("soporta los presets de hasta 5 deudas y recicla cuotas liberadas", () => {
    const preset = DEBT_PLANNER_PRESETS[0];
    const result = simulateDebtSnowballVsAvalanche(
      preset.debts,
      preset.extraMonthlyBudgetCop,
    );

    expect(result).not.toBeNull();
    expect(result!.debtCount).toBe(3);
    expect(result!.avalanche.payoffOrder).toHaveLength(3);
    expect(result!.snowball.payoffOrder).toHaveLength(3);
    expect(result!.avalanche.totalInterestCop).toBeLessThanOrEqual(
      result!.snowball.totalInterestCop,
    );
  });
});
