import { describe, expect, it } from "vitest";
import {
  calculateHousingClosingPlan,
  comparePesosVsUvr,
  simulateDebtBuyout,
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
  it("retorna null con parámetros inválidos", () => {
    expect(
      simulateExtraCapitalPayments({
        montoPrestamoCop: 0,
        tasaEaPercent: 18,
        plazoMeses: 36,
        abonoExtraMensualCop: 200_000,
      }),
    ).toBeNull();

    expect(
      simulateExtraCapitalPayments({
        montoPrestamoCop: 10_000_000,
        tasaEaPercent: 18,
        plazoMeses: 1,
        abonoExtraMensualCop: 200_000,
      }),
    ).toBeNull();
  });

  it("muestra que reducir plazo ahorra más meses e intereses que reducir cuota", () => {
    const result = simulateExtraCapitalPayments({
      montoPrestamoCop: 150_000_000,
      tasaEaPercent: 11.5,
      plazoMeses: 240,
      abonoExtraMensualCop: 500_000,
    });

    expect(result).not.toBeNull();
    expect(result!.reduccionPlazo.mesesReales).toBeLessThan(240);
    expect(result!.reduccionPlazo.mesesAhorrados).toBeGreaterThan(50);
    expect(result!.reduccionPlazo.ahorroInteresesCop).toBeGreaterThan(
      result!.reduccionCuota.ahorroInteresesCop,
    );
    expect(result!.ventajaPlazoSobreCuotaCop).toBeGreaterThan(0);
    expect(result!.reduccionCuota.cuotaMitadPlazoCop).toBeLessThan(
      result!.reduccionCuota.cuotaMes1Cop,
    );
  });

  it("mantiene cero ahorro cuando el abono extra es $0", () => {
    const result = simulateExtraCapitalPayments({
      montoPrestamoCop: 20_000_000,
      tasaEaPercent: 18,
      plazoMeses: 36,
      abonoExtraMensualCop: 0,
    });

    expect(result).not.toBeNull();
    expect(result!.reduccionPlazo.mesesAhorrados).toBe(0);
    expect(result!.reduccionPlazo.ahorroInteresesCop).toBe(0);
    expect(result!.reduccionCuota.ahorroInteresesCop).toBe(0);
  });
});

describe("Comparativa Pesos Cuota Fija vs. UVR (comparePesosVsUvr)", () => {
  it("retorna null si los parámetros son inválidos", () => {
    expect(
      comparePesosVsUvr({
        montoPrestamoCop: 0,
        plazoAnios: 20,
        tasaPesosEaPercent: 11.5,
        tasaUvrSpreadEaPercent: 6.5,
        inflacionAnualPercent: 5,
      }),
    ).toBeNull();
  });

  it("muestra que UVR inicia más baja pero supera a Pesos y termina más costosa con IPC alto", () => {
    const result = comparePesosVsUvr({
      montoPrestamoCop: 150_000_000,
      plazoAnios: 20,
      tasaPesosEaPercent: 11.5,
      tasaUvrSpreadEaPercent: 6.5,
      inflacionAnualPercent: 7.0,
    });

    expect(result).not.toBeNull();
    expect(result!.diferenciaCuotaInicialCop).toBeGreaterThan(0);
    expect(result!.cuotaFinalUvrCop).toBeGreaterThan(
      result!.cuotaPesosMensualCop,
    );
    expect(result!.mesCruceCuota).not.toBeNull();
    expect(result!.convienePesosFijos).toBe(true);
    expect(result!.saldoAno5UvrCop).toBeGreaterThan(result!.saldoAno5PesosCop);
  });

  it("permite que UVR resulte más económica cuando la inflación esperada es muy baja", () => {
    const result = comparePesosVsUvr({
      montoPrestamoCop: 150_000_000,
      plazoAnios: 15,
      tasaPesosEaPercent: 13.0,
      tasaUvrSpreadEaPercent: 6.0,
      inflacionAnualPercent: 2.5,
    });

    expect(result).not.toBeNull();
    expect(result!.tasaUvrEfectivaTotalEaPercent).toBeLessThan(13.0);
    expect(result!.convienePesosFijos).toBe(false);
  });
});
