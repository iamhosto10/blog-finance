import { describe, expect, it } from "vitest";
import {
  calculateFreelancePila,
  calculateRequiredFreelanceFeeForEmployeeSalary,
  FREELANCE_IBC_FACTOR,
} from "../lib/freelancePilaHelpers";
import { SMMLV_2026_COP } from "../lib/primaAndCesantiasHelpers";

describe("Calculadora de Tarifa Freelance y Seguridad Social Independientes (PILA 40% / 2026)", () => {
  it("aplica el piso mínimo de 1 SMMLV cuando el 40% del contrato es inferior al salario mínimo", () => {
    const res = calculateFreelancePila({
      monthlyGrossCop: 3_000_000,
      arlRiskClass: 1,
      withholdingRegime: "art383",
    });

    expect(res).not.toBeNull();
    expect(res!.rawIbc40Cop).toBe(1_200_000);
    expect(res!.ibcCop).toBe(SMMLV_2026_COP);
    expect(res!.isMinimumIbcFloorApplied).toBe(true);
    expect(res!.healthCop).toBe(Math.round(SMMLV_2026_COP * 0.125));
    expect(res!.pensionCop).toBe(Math.round(SMMLV_2026_COP * 0.16));
    expect(res!.withholdingCop).toBe(0);
  });

  it("liquida PILA sobre IBC del 40%, FSP desde 4 SMMLV y compara Art. 383 ET vs. 11%", () => {
    const mid = calculateFreelancePila({
      monthlyGrossCop: 12_000_000,
      arlRiskClass: 1,
      withholdingRegime: "art383",
      billableHoursPerMonth: 140,
      monthlyBusinessExpensesCop: 300_000,
    });
    expect(mid).not.toBeNull();
    expect(mid!.ibcCop).toBe(Math.round(12_000_000 * FREELANCE_IBC_FACTOR));
    expect(mid!.fspRatePercent).toBe(0);
    expect(mid!.art383WithholdingCop).toBeLessThan(mid!.honorarios11WithholdingCop);

    const res = calculateFreelancePila({
      monthlyGrossCop: 20_000_000,
      arlRiskClass: 1,
      withholdingRegime: "art383",
      billableHoursPerMonth: 140,
      monthlyBusinessExpensesCop: 400_000,
      hasDependent: true,
      prepaidHealthMonthlyCop: 450_000,
    });

    expect(res).not.toBeNull();
    expect(res!.ibcCop).toBe(Math.round(20_000_000 * FREELANCE_IBC_FACTOR));
    expect(res!.isMinimumIbcFloorApplied).toBe(false);
    expect(res!.fspRatePercent).toBe(1.0);
    expect(res!.fspCop).toBe(Math.round(8_000_000 * 0.01));
    expect(res!.honorarios11WithholdingCop).toBe(2_200_000);
    expect(res!.art383WithholdingCop).toBeLessThan(res!.honorarios11WithholdingCop);
    expect(res!.art383VsHonorarios11SavingsCop).toBeGreaterThan(0);
    expect(res!.netMonthlyTakeHomeCop).toBe(
      20_000_000 - res!.totalPilaCop - res!.art383WithholdingCop - 400_000,
    );
  });

  it("incrementa el aporte de ARL al pasar de Riesgo I a Riesgo V", () => {
    const risk1 = calculateFreelancePila({
      monthlyGrossCop: 10_000_000,
      arlRiskClass: 1,
    });
    const risk5 = calculateFreelancePila({
      monthlyGrossCop: 10_000_000,
      arlRiskClass: 5,
    });

    expect(risk1).not.toBeNull();
    expect(risk5).not.toBeNull();
    expect(risk5!.arlCop).toBeGreaterThan(risk1!.arlCop * 10);
    expect(risk5!.netMonthlyTakeHomeCop).toBeLessThan(risk1!.netMonthlyTakeHomeCop);
  });

  it("calcula el honorario mínimo freelance equivalente para igualar un salario ordinario con prestaciones", () => {
    const match = calculateRequiredFreelanceFeeForEmployeeSalary({
      targetOrdinarySalaryCop: 6_000_000,
      arlRiskClass: 1,
      withholdingRegime: "art383",
      billableHoursPerMonth: 140,
      includeVacationReserveDays: 15,
    });

    expect(match).not.toBeNull();
    expect(match!.requiredFreelanceMonthlyGrossCop).toBeGreaterThan(6_000_000);
    expect(match!.multiplierVsOrdinarySalary).toBeGreaterThan(1.2);
    expect(match!.multiplierVsOrdinarySalary).toBeLessThan(1.7);
    expect(match!.requiredFreelanceHourlyGrossCop).toBeGreaterThan(0);
    expect(match!.freelanceBreakdown.netMonthlyTakeHomeCop).toBeGreaterThanOrEqual(
      match!.employeeEquivalentMonthlyNetCop,
    );
  });
});
