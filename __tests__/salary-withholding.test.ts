import { describe, expect, it } from "vitest";
import {
  calculateFspRatePercent,
  calculateSalaryWithholding,
  compareOrdinaryVsIntegral,
  computeArt383TaxUvt,
  INTEGRAL_MIN_SALARY_2026_COP,
} from "../lib/salaryWithholdingHelpers";
import { SMMLV_2026_COP } from "../lib/primaAndCesantiasHelpers";

describe("Calculadora de Retención en la Fuente (Salarios / UVT 2026) y Salario Integral", () => {
  it("calcula el porcentaje del Fondo de Solidaridad Pensional (FSP) según tramos de SMMLV", () => {
    expect(calculateFspRatePercent(SMMLV_2026_COP * 3)).toBe(0);
    expect(calculateFspRatePercent(SMMLV_2026_COP * 4)).toBe(1.0);
    expect(calculateFspRatePercent(SMMLV_2026_COP * 16.2)).toBe(1.2);
    expect(calculateFspRatePercent(SMMLV_2026_COP * 21)).toBe(2.0);
  });

  it("aplica la tabla Art. 383 ET en UVT (0% hasta 95 UVT y tramos marginales superiores)", () => {
    expect(computeArt383TaxUvt(90)).toBe(0);
    expect(computeArt383TaxUvt(95)).toBe(0);
    expect(computeArt383TaxUvt(120)).toBeCloseTo((120 - 95) * 0.19, 4);
    expect(computeArt383TaxUvt(200)).toBeCloseTo((200 - 150) * 0.28 + 10, 4);
  });

  it("liquida salario ordinario de $3.500.000 con auxilio de transporte y retención $0", () => {
    const res = calculateSalaryWithholding({
      monthlyGrossSalaryCop: 3_500_000,
      contractType: "ordinario",
    });

    expect(res).not.toBeNull();
    expect(res!.healthCop).toBe(140_000);
    expect(res!.pensionCop).toBe(140_000);
    expect(res!.fspCop).toBe(0);
    expect(res!.transportAllowanceCop).toBe(249_095);
    expect(res!.withholdingCop).toBe(0);
    expect(res!.netMonthlyTakeHomeCop).toBe(3_500_000 + 249_095 - 280_000);
  });

  it("reduce la retención cuando se agregan deducciones válidas (dependientes, prepagada, hipoteca)", () => {
    const base = calculateSalaryWithholding({
      monthlyGrossSalaryCop: 12_000_000,
      contractType: "ordinario",
    });
    const withDeductions = calculateSalaryWithholding({
      monthlyGrossSalaryCop: 12_000_000,
      contractType: "ordinario",
      hasDependent: true,
      prepaidHealthMonthlyCop: 450_000,
      mortgageInterestMonthlyCop: 1_200_000,
    });

    expect(base).not.toBeNull();
    expect(withDeductions).not.toBeNull();
    expect(base!.fspRatePercent).toBe(1.0);
    expect(base!.withholdingCop).toBeGreaterThan(0);
    expect(withDeductions!.withholdingCop).toBeLessThan(base!.withholdingCop);
    expect(withDeductions!.netMonthlyTakeHomeCop).toBeGreaterThan(
      base!.netMonthlyTakeHomeCop,
    );
  });

  it("liquida salario integral (13 SMMLV) sobre IBC del 70% y lo compara frente a ordinario", () => {
    const integral = calculateSalaryWithholding({
      monthlyGrossSalaryCop: INTEGRAL_MIN_SALARY_2026_COP,
      contractType: "integral",
    });
    expect(integral).not.toBeNull();
    expect(integral!.ibcCop).toBe(Math.round(INTEGRAL_MIN_SALARY_2026_COP * 0.7));
    expect(integral!.annualOrdinaryBenefitsCop).toBe(0);

    const comparison = compareOrdinaryVsIntegral({
      monthlyGrossSalaryCop: 18_000_000,
      contractType: "ordinario",
    });
    expect(comparison).not.toBeNull();
    expect(comparison!.isBelowLegalIntegralFloor).toBe(false);
    expect(comparison!.integralComparedSalaryCop).toBe(Math.round(18_000_000 * 1.3));
    expect(comparison!.socialSecurityMonthlySavingCop).toBeGreaterThan(0);
  });
});
