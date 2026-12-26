import { describe, expect, it } from "vitest";
import {
  compareEducationCredits,
  EDUCATION_CREDIT_PRESETS,
} from "../lib/educationCreditHelpers";

describe("Simulador Crédito Educativo ICETEX vs. Crédito Bancario", () => {
  it("calcula el costo total y penalidad de capitalización cuando no se pagan intereses en estudios", () => {
    const preset = EDUCATION_CREDIT_PRESETS[0];
    const result = compareEducationCredits({
      semesterTuitionCop: preset.semesterTuitionCop,
      semestersCount: preset.semestersCount,
      graceMonthsAfterGraduation: preset.graceMonthsAfterGraduation,
      repaymentMonths: preset.repaymentMonths,
      ipcAnnualPercent: preset.ipcAnnualPercent,
      icetexSpreadPercent: preset.icetexSpreadPercent,
      icetexStudyContributionPercent: preset.icetexStudyContributionPercent,
      icetexPayInterestDuringStudy: preset.icetexPayInterestDuringStudy,
      bankEduEaPercent: preset.bankEduEaPercent,
      freeInvestmentEaPercent: preset.freeInvestmentEaPercent,
      extraPrincipalMonthlyCop: 0,
      savingsAccountEaPercent: 9.5,
    });

    expect(result).not.toBeNull();
    expect(result!.totalTuitionCop).toBe(75_000_000);
    expect(result!.icetexEffectiveEaPercent).toBe(7.5);
    expect(result!.icetex.balanceAtGraduationCop).toBeGreaterThan(
      result!.totalTuitionCop,
    );
    expect(result!.icetexCapitalizationPenaltyCop).toBeGreaterThan(0);
    expect(result!.icetex.totalPaidCop).toBeLessThan(
      result!.freeInvestment.totalPaidCop,
    );
  });

  it("reduce intereses totales y meses de pago al aplicar abonos extra a capital", () => {
    const withoutExtra = compareEducationCredits({
      semesterTuitionCop: 6_000_000,
      semestersCount: 8,
      graceMonthsAfterGraduation: 6,
      repaymentMonths: 72,
      ipcAnnualPercent: 5.5,
      icetexSpreadPercent: 2.0,
      icetexStudyContributionPercent: 0,
      icetexPayInterestDuringStudy: false,
      bankEduEaPercent: 18.0,
      freeInvestmentEaPercent: 24.0,
      extraPrincipalMonthlyCop: 0,
    });

    const withExtra = compareEducationCredits({
      semesterTuitionCop: 6_000_000,
      semestersCount: 8,
      graceMonthsAfterGraduation: 6,
      repaymentMonths: 72,
      ipcAnnualPercent: 5.5,
      icetexSpreadPercent: 2.0,
      icetexStudyContributionPercent: 0,
      icetexPayInterestDuringStudy: false,
      bankEduEaPercent: 18.0,
      freeInvestmentEaPercent: 24.0,
      extraPrincipalMonthlyCop: 300_000,
    });

    expect(withoutExtra).not.toBeNull();
    expect(withExtra).not.toBeNull();
    expect(withExtra!.icetex.interestSavedWithExtraCop).toBeGreaterThan(0);
    expect(withExtra!.icetex.monthsSavedWithExtra).toBeGreaterThan(0);
    expect(withExtra!.icetex.totalPaidCop).toBeLessThan(
      withoutExtra!.icetex.totalPaidCop,
    );
  });

  it("retorna null ante valores de matrícula o semestres inválidos", () => {
    expect(
      compareEducationCredits({
        semesterTuitionCop: 0,
        semestersCount: 8,
        graceMonthsAfterGraduation: 6,
        repaymentMonths: 60,
        ipcAnnualPercent: 5.5,
        icetexSpreadPercent: 2,
        icetexStudyContributionPercent: 0,
        icetexPayInterestDuringStudy: false,
        bankEduEaPercent: 17.5,
        freeInvestmentEaPercent: 23.5,
        extraPrincipalMonthlyCop: 0,
      }),
    ).toBeNull();
  });
});
