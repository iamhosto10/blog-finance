import { describe, expect, it } from "vitest";
import {
  ART_114_1_SALARY_THRESHOLD_COP,
  calculateEmployerHiringVsContractor,
  EMPLOYER_HIRING_PRESETS,
} from "../lib/employerHiringCostHelpers";
import {
  AUXILIO_TRANSPORTE_2026_COP,
  SMMLV_2026_COP,
} from "../lib/primaAndCesantiasHelpers";

describe("Calculadora Costo de Contratar un Empleado vs. Prestación de Servicios", () => {
  it("aplica exoneración Art. 114-1 ET, auxilio de transporte y dotación para 1 SMMLV 2026", () => {
    const preset = EMPLOYER_HIRING_PRESETS[0];
    const result = calculateEmployerHiringVsContractor({
      monthlySalaryCop: preset.monthlySalaryCop,
      contractType: preset.contractType,
      arlRiskClass: preset.arlRiskClass,
      applyArt114Exemption: preset.applyArt114Exemption,
      includeTransportAllowance: preset.includeTransportAllowance,
      includeDotacion: preset.includeDotacion,
      contractorMonthlyFeeCop: preset.contractorMonthlyFeeCop,
      savingsAccountEaPercent: 9.5,
    });

    expect(result).not.toBeNull();
    expect(result!.monthlySalaryCop).toBe(SMMLV_2026_COP);
    expect(result!.transportAllowanceCop).toBe(AUXILIO_TRANSPORTE_2026_COP);
    expect(result!.isArt114Eligible).toBe(true);
    expect(result!.isArt114Applied).toBe(true);
    expect(result!.employerHealthCop).toBe(0);
    expect(result!.employerSenaCop).toBe(0);
    expect(result!.employerIcbfCop).toBe(0);
    expect(result!.employerPensionCop).toBe(Math.round(SMMLV_2026_COP * 0.12));
    expect(result!.employerCcfCop).toBe(Math.round(SMMLV_2026_COP * 0.04));
    expect(result!.totalMonthlyLaborCostCop).toBeGreaterThan(2_600_000);
    expect(result!.contractorEquivalentMinFeeCop).toBeGreaterThan(
      SMMLV_2026_COP,
    );
  });

  it("desactiva exoneración Art. 114-1 ET cuando el salario iguala o supera 10 SMMLV", () => {
    const result = calculateEmployerHiringVsContractor({
      monthlySalaryCop: ART_114_1_SALARY_THRESHOLD_COP + 500_000,
      contractType: "ordinario",
      arlRiskClass: 1,
      applyArt114Exemption: true,
      includeTransportAllowance: true,
      includeDotacion: true,
      contractorMonthlyFeeCop: 21_500_000,
    });

    expect(result).not.toBeNull();
    expect(result!.isArt114Eligible).toBe(false);
    expect(result!.isArt114Applied).toBe(false);
    expect(result!.employerHealthCop).toBeGreaterThan(0);
    expect(result!.employerSenaCop).toBeGreaterThan(0);
    expect(result!.employerIcbfCop).toBeGreaterThan(0);
    expect(result!.transportAllowanceCop).toBe(0);
    expect(result!.dotacionMonthlyCop).toBe(0);
  });

  it("calcula salario integral sobre 70% IBC sin prima ni cesantías adicionales", () => {
    const integralPreset = EMPLOYER_HIRING_PRESETS[3];
    const result = calculateEmployerHiringVsContractor({
      monthlySalaryCop: integralPreset.monthlySalaryCop,
      contractType: "integral",
      arlRiskClass: 1,
      applyArt114Exemption: true,
      includeTransportAllowance: false,
      includeDotacion: false,
      contractorMonthlyFeeCop: integralPreset.contractorMonthlyFeeCop,
    });

    expect(result).not.toBeNull();
    expect(result!.ibcCop).toBe(
      Math.round(integralPreset.monthlySalaryCop * 0.7),
    );
    expect(result!.primaMonthlyProvisionCop).toBe(0);
    expect(result!.cesantiasMonthlyProvisionCop).toBe(0);
    expect(result!.vacacionesMonthlyProvisionCop).toBe(
      Math.round(integralPreset.monthlySalaryCop / 24),
    );
  });
});
